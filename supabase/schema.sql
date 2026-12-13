-- ============================================================================
-- SIM-OSIS SMK NEGERI 1 PATROL - SCHEMA DATABASE v2.2
-- Gabungan Fitur v2.1 + Dukungan Upload & Tampilan Foto Berita Kegiatan
-- ============================================================================

-- 1. Tabel Periode Kepengurusan
CREATE TABLE IF NOT EXISTS periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Pengurus OSIS
CREATE TABLE IF NOT EXISTS pengurus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE CASCADE,
  nama_lengkap TEXT NOT NULL,
  kelas TEXT NOT NULL,
  jabatan TEXT NOT NULL,
  sekbid TEXT,
  role TEXT NOT NULL DEFAULT 'pengurus' CHECK (role IN ('ketua', 'sekretaris', 'pembina', 'admin', 'pengurus')),
  email TEXT UNIQUE,
  foto_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Program Kerja
CREATE TABLE IF NOT EXISTS proker (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE CASCADE,
  nama_kegiatan TEXT NOT NULL,
  sekbid TEXT NOT NULL,
  tanggal_pelaksanaan DATE,
  status TEXT DEFAULT 'Direncanakan' CHECK (status IN ('Direncanakan', 'Berjalan', 'Selesai')),
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Arsip Surat & Proposal
CREATE TABLE IF NOT EXISTS surat_arsip (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_surat TEXT NOT NULL,
  perihal TEXT NOT NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('Surat Masuk', 'Surat Keluar', 'Proposal', 'LPJ')),
  tanggal_surat DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'Draft',
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Blog / Berita Kegiatan OSIS (v2.1 + v2.2 Foto Kegiatan)
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 'Liputan Kegiatan',
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  image_caption TEXT,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT 'Sekretaris OSIS',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jika tabel blog_posts sudah ada dari v2.1, jalankan perintah ini agar kolom foto ditambahkan aman:
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS image_caption TEXT;

-- Index untuk mempercepat query portal berita
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts (is_published, published_date DESC);

-- 6. Row Level Security (RLS)
ALTER TABLE periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE pengurus ENABLE ROW LEVEL SECURITY;
ALTER TABLE proker ENABLE ROW LEVEL SECURITY;
ALTER TABLE surat_arsip ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Kebijakan Baca Publik untuk Portal
DROP POLICY IF EXISTS "Publik bisa baca periode" ON periods;
CREATE POLICY "Publik bisa baca periode" ON periods FOR SELECT USING (true);

DROP POLICY IF EXISTS "Publik bisa baca pengurus" ON pengurus;
CREATE POLICY "Publik bisa baca pengurus" ON pengurus FOR SELECT USING (true);

DROP POLICY IF EXISTS "Publik bisa baca proker" ON proker;
CREATE POLICY "Publik bisa baca proker" ON proker FOR SELECT USING (true);

DROP POLICY IF EXISTS "Publik bisa baca berita terbit" ON blog_posts;
CREATE POLICY "Publik bisa baca berita terbit" ON blog_posts FOR SELECT USING (true);

-- Kebijakan Kelola Berita (Insert / Update / Delete)
DROP POLICY IF EXISTS "Pengurus bisa tambah berita" ON blog_posts;
CREATE POLICY "Pengurus bisa tambah berita" ON blog_posts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Pengurus bisa ubah berita" ON blog_posts;
CREATE POLICY "Pengurus bisa ubah berita" ON blog_posts FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Pengurus bisa hapus berita" ON blog_posts;
CREATE POLICY "Pengurus bisa hapus berita" ON blog_posts FOR DELETE USING (true);

-- 7. Supabase Storage Bucket untuk Foto Berita Kegiatan
INSERT INTO storage.buckets (id, name, public)
VALUES ('berita-images', 'berita-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Publik bisa lihat foto berita" ON storage.objects;
CREATE POLICY "Publik bisa lihat foto berita"
ON storage.objects FOR SELECT
USING (bucket_id = 'berita-images');

DROP POLICY IF EXISTS "Pengurus bisa upload foto berita" ON storage.objects;
CREATE POLICY "Pengurus bisa upload foto berita"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'berita-images');

DROP POLICY IF EXISTS "Pengurus bisa hapus foto berita" ON storage.objects;
CREATE POLICY "Pengurus bisa hapus foto berita"
ON storage.objects FOR DELETE
USING (bucket_id = 'berita-images');

-- 8. Data Awal (Seed) Periode & Contoh Berita Kegiatan
INSERT INTO periods (name, is_active)
SELECT 'Periode 2025/2026', true
WHERE NOT EXISTS (SELECT 1 FROM periods WHERE name = 'Periode 2025/2026');

INSERT INTO blog_posts (
  title,
  slug,
  category,
  excerpt,
  content,
  image_url,
  image_caption,
  author_name,
  author_role,
  is_published,
  published_date
)
SELECT
  'Pelantikan Pengurus OSIS SMK Negeri 1 Patrol Periode 2025/2026',
  'pelantikan-pengurus-osis-smkn-1-patrol-2025-2026',
  'Liputan Kegiatan',
  'Upacara serah terima jabatan dan pelantikan pengurus OSIS baru berlangsung khidmat di lapangan utama SMK Negeri 1 Patrol.',
  'SMK Negeri 1 Patrol resmi melantik jajaran pengurus OSIS periode 2025/2026 dalam upacara bendera yang dipimpin langsung oleh Kepala Sekolah beserta Waka Kesiswaan.

Dalam sambutannya, pembina OSIS berpesan agar seluruh pengurus mampu menjadi teladan kedisiplinan, menggerakkan program kerja kreatif di setiap sekbid, serta menjaga sinergi antara siswa dan pihak sekolah.

Acara ditutup dengan pembacaan ikrar pengurus OSIS dan sesi foto bersama seluruh jajaran inti serta koordinator sekbid.',
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
  'Dokumentasi pengurus OSIS SMK Negeri 1 Patrol usai prosesi pelantikan di lapangan sekolah.',
  'Muhammad Rifky Ubaidillah',
  'Sekretaris OSIS',
  true,
  CURRENT_DATE
WHERE NOT EXISTS (
  SELECT 1 FROM blog_posts WHERE slug = 'pelantikan-pengurus-osis-smkn-1-patrol-2025-2026'
);
