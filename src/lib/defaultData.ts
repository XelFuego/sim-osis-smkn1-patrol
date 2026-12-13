import { BlogPost, PengurusItem, ProkerItem } from "@/types/database";

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: "seed-1",
    title: "Pelantikan Pengurus OSIS SMK Negeri 1 Patrol Periode 2025/2026",
    slug: "pelantikan-pengurus-osis-smkn-1-patrol-2025-2026",
    category: "Liputan Kegiatan",
    excerpt:
      "Upacara serah terima jabatan dan pelantikan pengurus OSIS baru berlangsung khidmat di lapangan utama SMK Negeri 1 Patrol.",
    content:
      "SMK Negeri 1 Patrol resmi melantik jajaran pengurus OSIS periode 2025/2026 dalam upacara bendera yang dipimpin langsung oleh Kepala Sekolah beserta Waka Kesiswaan.\n\nDalam sambutannya, pembina OSIS berpesan agar seluruh pengurus mampu menjadi teladan kedisiplinan, menggerakkan program kerja kreatif di setiap sekbid, serta menjaga sinergi antara siswa dan pihak sekolah.\n\nAcara ditutup dengan pembacaan ikrar pengurus OSIS dan sesi foto bersama seluruh jajaran inti serta koordinator sekbid.",
    image_url:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80",
    image_caption:
      "Dokumentasi pengurus OSIS SMK Negeri 1 Patrol usai prosesi pelantikan di lapangan utama.",
    author_name: "Muhammad Rifky Ubaidillah",
    author_role: "Sekretaris OSIS",
    is_published: true,
    published_date: "2025-09-15",
  },
  {
    id: "seed-2",
    title: "Bakti Sosial & Santunan Peduli Sesama Bersama Warga Sekitar Patrol",
    slug: "bakti-sosial-santunan-peduli-sesama",
    category: "Program Kerja",
    excerpt:
      "OSIS SMKN 1 Patrol menyalurkan paket sembako hasil donasi seluruh warga sekolah kepada masyarakat sekitar.",
    content:
      "Melalui program kerja Sekbid Pembinaan Budi Pekerti Luhur dan Akhlak Mulia, OSIS SMK Negeri 1 Patrol sukses menyelenggarakan kegiatan Bakti Sosial tahunan.\n\nPenggalangan dana dan paket sembako melibatkan seluruh kelas X, XI, dan XII dengan antusiasme tinggi. Penyaluran dilakukan langsung oleh perwakilan pengurus OSIS didampingi pembina kesiswaan.",
    image_url:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
    image_caption:
      "Panitia Bakti Sosial OSIS menyiapkan paket bantuan sebelum didistribusikan.",
    author_name: "Salman Alfaris",
    author_role: "Ketua OSIS",
    is_published: true,
    published_date: "2025-11-20",
  },
];

export const DEFAULT_PROKER: ProkerItem[] = [
  {
    id: "pk-1",
    nama_kegiatan: "Masa Pengenalan Lingkungan Sekolah (MPLS)",
    sekbid: "Sekbid Wawasan Kebangsaan & Bela Negara",
    tanggal_pelaksanaan: "2025-07-14",
    status: "Selesai",
    deskripsi: "Pengenalan lingkungan sekolah, tata tertib, dan budaya industri bagi peserta didik baru.",
  },
  {
    id: "pk-2",
    nama_kegiatan: "Pekan Olahraga Antar Kelas (PORAK)",
    sekbid: "Sekbid Kualitas Jasmani, Kesehatan & Gizi",
    tanggal_pelaksanaan: "2025-12-16",
    status: "Berjalan",
    deskripsi: "Turnamen olahraga dan e-sport antar jurusan pasca penilaian akhir semester.",
  },
  {
    id: "pk-3",
    nama_kegiatan: "Milad SMK Negeri 1 Patrol & Pentas Seni",
    sekbid: "Sekbid Sastra dan Budaya",
    tanggal_pelaksanaan: "2026-02-18",
    status: "Direncanakan",
    deskripsi: "Perayaan hari jadi sekolah dengan pameran karya jurusan dan pertunjukan seni siswa.",
  },
];

export const DEFAULT_PENGURUS: PengurusItem[] = [
  {
    id: "pg-1",
    nama_lengkap: "Salman Alfaris",
    kelas: "XI",
    jabatan: "Ketua OSIS",
    sekbid: "Pengurus Inti",
    role: "ketua",
  },
  {
    id: "pg-2",
    nama_lengkap: "Muhammad Rifky Ubaidillah",
    kelas: "XI TJKT",
    jabatan: "Sekretaris OSIS",
    sekbid: "Pengurus Inti",
    role: "sekretaris",
  },
  {
    id: "pg-3",
    nama_lengkap: "Hj. Tini Rustini, S.Sos., M.Pd.",
    kelas: "Guru / Pembina",
    jabatan: "Waka Kesiswaan & Pembina OSIS",
    sekbid: "Pembina",
    role: "pembina",
  },
];
