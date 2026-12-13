-- Skema Database SIM-OSIS SMK Negeri 1 Patrol v2.0
-- Aman dijalankan ulang (Idempotent) tanpa menghapus data lama

CREATE TABLE IF NOT EXISTS periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cabinet_name TEXT NOT NULL,
  tagline TEXT,
  vision TEXT,
  missions JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE periods ADD COLUMN IF NOT EXISTS tagline TEXT;
ALTER TABLE periods ADD COLUMN IF NOT EXISTS vision TEXT;
ALTER TABLE periods ADD COLUMN IF NOT EXISTS missions JSONB DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS staff_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  position_title TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_by TEXT DEFAULT 'System',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  nis TEXT,
  class_name TEXT NOT NULL,
  role TEXT NOT NULL,
  sekbid TEXT DEFAULT 'BPH',
  email TEXT,
  phone TEXT,
  status TEXT DEFAULT 'Aktif',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prokers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  sekbid TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  budget_plan NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Perencanaan',
  proposal_status TEXT DEFAULT 'Draft',
  lpj_status TEXT DEFAULT 'Belum',
  pembina_note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE prokers ADD COLUMN IF NOT EXISTS pembina_note TEXT;

CREATE TABLE IF NOT EXISTS letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  letter_number TEXT NOT NULL,
  type TEXT NOT NULL,
  subject TEXT NOT NULL,
  recipient_or_sender TEXT NOT NULL,
  letter_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'Terkirim',
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL,
  proker TEXT NOT NULL DEFAULT 'Kas Rutin OSIS',
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  has_receipt BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aspirations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  sender_name TEXT DEFAULT 'Anonim',
  sender_class TEXT,
  category TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'Baru',
  reply TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS oprec_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  nis TEXT NOT NULL,
  class_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  sekbid_choice_1 TEXT NOT NULL,
  sekbid_choice_2 TEXT,
  motivation TEXT NOT NULL,
  status TEXT DEFAULT 'Seleksi Berkas',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  cert_code TEXT UNIQUE NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_role TEXT NOT NULL,
  event_name TEXT NOT NULL,
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 'Berita Kegiatan',
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  is_published BOOLEAN DEFAULT true,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Seed Akun Awal (Silakan ubah password setelah login lewat menu Manajemen Akun)
INSERT INTO staff_accounts (username, password, full_name, role, position_title, is_active, created_by)
VALUES
  ('admin.osis', 'admin123', 'Administrator Web OSIS', 'admin_web', 'Admin Website & IT Support', true, 'System'),
  ('pembina.osis', 'pembina123', 'Pembina OSIS SMKN 1 Patrol', 'pembina', 'Waka Kesiswaan / Pembina OSIS', true, 'Admin Website'),
  ('ketua.osis', 'ketua123', 'Ketua Umum OSIS', 'ketua', 'Ketua OSIS', true, 'Admin Website'),
  ('sekretaris.osis', 'sekretaris123', 'Sekretaris Umum OSIS', 'sekretaris', 'Sekretaris Umum OSIS', true, 'Admin Website'),
  ('bendahara.osis', 'bendahara123', 'Bendahara Umum OSIS', 'bendahara', 'Bendahara Umum OSIS', true, 'Admin Website'),
  ('anggota.osis', 'anggota123', 'Anggota Pengurus OSIS', 'anggota', 'Anggota Sekbid', true, 'Admin Website')
ON CONFLICT (username) DO NOTHING;

-- Seed Periode Aktif Awal
INSERT INTO periods (name, cabinet_name, tagline, vision, missions, is_active)
SELECT
  '2026/2027',
  'Kabinet Cakra Abhipraya',
  'Kolaboratif, Adaptif, dan Berintegritas untuk SMK Negeri 1 Patrol',
  'Mewujudkan OSIS SMK Negeri 1 Patrol sebagai wadah aspirasi siswa yang kreatif, disiplin, berakhlak mulia, serta unggul dalam prestasi akademik maupun non-akademik.',
  '["Menumbuhkan keimanan, ketakwaan, dan karakter pelajar Pancasila di lingkungan sekolah.","Mengoptimalkan program kerja berbasis minat, bakat, dan kompetensi keahlian siswa.","Membangun tata kelola administrasi dan keuangan organisasi yang transparan dan digital.","Menjadi jembatan komunikasi yang responsif antara siswa, guru, dan pihak sekolah."]'::jsonb,
  true
WHERE NOT EXISTS (SELECT 1 FROM periods WHERE is_active = true);

-- Seed Artikel Blog Awal
INSERT INTO blog_posts (title, slug, category, excerpt, content, author_name, author_role, is_published, published_date)
VALUES
  (
    'Peluncuran Portal Digital SIM-OSIS SMK Negeri 1 Patrol untuk Transparansi Organisasi',
    'peluncuran-portal-digital-sim-osis-smkn1-patrol',
    'Pengumuman Resmi',
    'OSIS SMK Negeri 1 Patrol resmi menghadirkan sistem informasi manajemen terpadu untuk memudahkan aspirasi siswa, pendaftaran oprec, dan validasi e-sertifikat.',
    'Sebagai langkah nyata menuju digitalisasi tata kelola organisasi siswa, OSIS SMK Negeri 1 Patrol resmi meluncurkan Portal SIM-OSIS. Melalui portal ini, seluruh siswa dapat memantau susunan pengurus aktif, melihat agenda program kerja setiap seksi bidang, menyampaikan aspirasi secara terbuka maupun anonim, serta memeriksa keaslian e-sertifikat kegiatan secara mandiri.',
    'Sekretaris Umum OSIS',
    'BPH OSIS SMKN 1 Patrol',
    true,
    '2026-12-12'
  ),
  (
    'Kemeriahan Pembukaan PORAK Semester Ganjil 2026: Sportivitas Antar Jurusan',
    'pembukaan-porak-semester-ganjil-2026',
    'Berita Kegiatan',
    'Ratusan siswa dari seluruh kompetensi keahlian memadati lapangan utama SMK Negeri 1 Patrol dalam pembukaan Pekan Olahraga Antar Kelas.',
    'Pekan Olahraga Antar Kelas (PORAK) Semester Ganjil resmi dibuka di lapangan upacara SMK Negeri 1 Patrol dengan penuh antusiasme. Kegiatan ini mempertandingkan cabang olahraga futsal, bola voli, bulu tangkis, hingga kompetisi e-sport yang paling ditunggu oleh para siswa.',
    'Ketua Umum OSIS',
    'BPH OSIS SMKN 1 Patrol',
    true,
    '2026-12-11'
  )
ON CONFLICT (slug) DO NOTHING;

-- Pastikan akses CRUD (SELECT, INSERT, UPDATE, DELETE) aktif untuk aplikasi
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'periods', 'staff_accounts', 'members', 'prokers', 'letters',
    'transactions', 'aspirations', 'oprec_applications', 'certificates',
    'vendors', 'blog_posts'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all access" ON %I;', tbl);
    EXECUTE format('CREATE POLICY "Allow all access" ON %I FOR ALL USING (true) WITH CHECK (true);', tbl);
  END LOOP;
END $$;
