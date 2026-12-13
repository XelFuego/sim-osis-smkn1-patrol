# SIM-OSIS SMK Negeri 1 Patrol (v2.0)

Sistem Informasi Manajemen, Administrasi, Blog Kegiatan, dan Portal Aspirasi OSIS SMK Negeri 1 Patrol berbasis Next.js (App Router), Tailwind CSS, dan Supabase.

## Fitur Utama v2.0
- **Identitas & Tema Resmi Logo OSIS:** Palet warna emas khaki (`#BDA55A`), kuning emas (`#FFCB06`), merah crimson (`#ED1753`), dan cokelat maroon (`#6D333A`) lengkap dengan logo resmi OSIS SMK Negeri 1 Patrol.
- **Autentikasi & Pemisahan Hak Akses (RBAC):**
  - `admin_web`: Pembuatan & pengelolaan akun pengurus/pembina secara manual, pengaturan sistem.
  - `pembina`: Monitoring penuh, ACC Proposal & LPJ, catatan pembina, publikasi blog.
  - `ketua`: Kelola Profil Kabinet (Nama Kabinet, Periode, Visi & Misi), Anggota & Struktur Kepengurusan, Program Kerja, ACC Proposal, Aspirasi, Oprec, dan Blog.
  - `sekretaris`: Kelola Profil Kabinet & Visi Misi, Anggota & Struktur Kepengurusan, Program Kerja, Kesekretariatan & Generator Nomor Surat, E-Sertifikat, Aspirasi, Oprec, dan Blog.
  - `bendahara`: Kelola Keuangan Kas OSIS (Pemasukan/Pengeluaran/Nota/Export CSV) dan Database Vendor Rekanan.
  - `anggota`: Akses internal read-only (tidak dapat mengubah saldo kas, struktur, surat, maupun profil kabinet).
- **Blog & Berita Kegiatan OSIS:** Publikasi artikel dan dokumentasi kegiatan sekolah.
