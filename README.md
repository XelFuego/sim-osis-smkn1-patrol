# SIM-OSIS SMK Negeri 1 Patrol (v3.0)

Sistem Informasi Manajemen, Administrasi, Blog Kegiatan, dan Portal Aspirasi OSIS SMK Negeri 1 Patrol berbasis Next.js (App Router), Tailwind CSS, dan Supabase.

## Pembaruan Utama v3.0
- **Penyimpanan Persisten Lintas Sesi (`localStorage` + Supabase):** Perubahan data (hapus anggota, hapus proker, hapus surat, hapus sertifikat, hapus vendor, hapus aspirasi/oprec, hapus akun, ganti sandi, maupun artikel baru) kini tersimpan permanen dan tidak kembali ke data awal saat keluar (logout) lalu masuk kembali.
- **Kontrol Hapus Lengkap untuk Admin Website:** Tombol hapus tersedia di Program Kerja, Kesekretariatan (Agenda Surat & Arsip E-Sertifikat Terdaftar), Database Vendor, Kotak Aspirasi & Seleksi Oprec, serta Daftar Akun Terdaftar.
- **Fitur Ganti Sandi & Lupa Sandi:**
  - Setiap pengurus yang login dapat mengganti kata sandinya sendiri melalui tombol **Ganti Sandi** di header dashboard.
  - Pada halaman login tersedia opsi **Lupa sandi?** yang mengarahkan pengurus untuk menghubungi **Admin Website** (lengkap dengan salin format pesan permintaan reset sandi), serta tombol **Reset Sandi** langsung di menu Manajemen Akun bagi Admin Website.
- **Artikel & Berita Kegiatan dengan Foto:** Form **Tulis Artikel / Berita Kegiatan** mendukung unggah foto langsung dari perangkat (dengan kompresi otomatis) maupun tautan URL gambar, lengkap dengan pratinjau sebelum terbit dan tampilan foto sampul di halaman depan.
