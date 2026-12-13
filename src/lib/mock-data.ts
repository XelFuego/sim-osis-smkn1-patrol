export type StaffRole =
  | "admin_web"
  | "pembina"
  | "ketua"
  | "sekretaris"
  | "bendahara"
  | "anggota";

export interface StaffAccount {
  id: string;
  username: string;
  password?: string;
  full_name: string;
  role: StaffRole;
  position_title: string;
  is_active: boolean;
  created_by?: string;
  created_at?: string;
}

export interface Period {
  id: string;
  name: string;
  cabinet_name: string;
  tagline?: string;
  vision?: string;
  missions?: string[];
  is_active: boolean;
}

export interface Member {
  id: string;
  period_id: string;
  name: string;
  nis: string;
  class_name: string;
  role: string;
  sekbid: string;
  phone: string;
  status: string;
}

export interface Proker {
  id: string;
  period_id: string;
  title: string;
  sekbid: string;
  description: string;
  target_date: string;
  budget_plan: number;
  status: "Perencanaan" | "Berjalan" | "Selesai";
  proposal_status: "Draft" | "Menunggu ACC" | "Disetujui";
  lpj_status: "Belum" | "Proses" | "Selesai";
  pembina_note?: string;
}

export interface Letter {
  id: string;
  period_id: string;
  letter_number: string;
  type: "Surat Keluar" | "Surat Masuk";
  subject: string;
  recipient_or_sender: string;
  letter_date: string;
  status: string;
}

export interface Transaction {
  id: string;
  period_id: string;
  date: string;
  type: "income" | "expense";
  proker: string;
  description: string;
  amount: number;
  has_receipt: boolean;
}

export interface Aspiration {
  id: string;
  sender_name: string;
  sender_class: string;
  category: string;
  message: string;
  status: "Baru" | "Ditanggapi" | "Selesai";
  reply?: string;
  created_at: string;
}

export interface OprecApplication {
  id: string;
  full_name: string;
  nis: string;
  class_name: string;
  whatsapp: string;
  sekbid_choice_1: string;
  sekbid_choice_2: string;
  motivation: string;
  status: "Seleksi Berkas" | "Wawancara" | "Diterima" | "Cadangan";
  created_at: string;
}

export interface Certificate {
  id: string;
  cert_code: string;
  recipient_name: string;
  recipient_role: string;
  event_name: string;
  issued_date: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  contact: string;
  notes: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image_url?: string;
  author_name: string;
  author_role: string;
  is_published: boolean;
  published_date: string;
}

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin_web: "Admin Website",
  pembina: "Pembina OSIS",
  ketua: "Ketua / Wakil Ketua OSIS",
  sekretaris: "Sekretaris OSIS",
  bendahara: "Bendahara OSIS",
  anggota: "Anggota Pengurus",
};

export const ROLE_DESCRIPTIONS: Record<StaffRole, string> = {
  admin_web:
    "Mengelola akun masuk pengurus & pembina, pengaturan sistem, serta dukungan teknis seluruh modul.",
  pembina:
    "Memantau seluruh aktivitas OSIS, memberikan catatan evaluasi, serta menyetujui (ACC) Proposal & LPJ.",
  ketua:
    "Mengelola Profil Kabinet, Visi & Misi, Anggota & Struktur Kepengurusan, Program Kerja, Aspirasi, Oprec, dan Blog.",
  sekretaris:
    "Mengelola Profil Kabinet, Visi & Misi, Anggota & Struktur, Program Kerja, Surat Menyurat, E-Sertifikat, dan Blog.",
  bendahara:
    "Mengelola Keuangan Kas OSIS (Pemasukan, Pengeluaran, Nota, Export CSV) dan Database Vendor Rekanan.",
  anggota:
    "Melihat jadwal program kerja, struktur pengurus, arsip internal, dan artikel blog (Mode Baca / Read-Only).",
};

export const SCHOOL_INFO = {
  schoolName: "SMK Negeri 1 Patrol",
  orgName: "OSIS SMK Negeri 1 Patrol",
  email: "osissmkn1patrol.official@gmail.com",
  address:
    "Jl. Raya Patrol No.33, Bugel, Kec. Patrol, Kabupaten Indramayu, Jawa Barat 45257",
  activePeriod: "2026/2027",
  cabinetName: "Kabinet Cakra Abhipraya",
  tagline: "Kolaboratif, Adaptif, dan Berintegritas untuk SMK Negeri 1 Patrol",
  vision:
    "Mewujudkan OSIS SMK Negeri 1 Patrol sebagai wadah aspirasi siswa yang kreatif, disiplin, berakhlak mulia, serta unggul dalam prestasi akademik maupun non-akademik.",
  missions: [
    "Menumbuhkan keimanan, ketakwaan, dan karakter pelajar Pancasila di lingkungan sekolah.",
    "Mengoptimalkan program kerja berbasis minat, bakat, dan kompetensi keahlian siswa.",
    "Membangun tata kelola administrasi dan keuangan organisasi yang transparan dan digital.",
    "Menjadi jembatan komunikasi yang responsif antara siswa, guru, dan pihak sekolah.",
  ],
};

export const SEKBID_LIST = [
  "BPH (Badan Pengurus Harian)",
  "Sekbid 1 - Keimanan & Ketakwaan Terhadap Tuhan YME",
  "Sekbid 2 - Budi Pekerti Luhur & Akhlak Mulia",
  "Sekbid 3 - Kepribadian Unggul, Wawasan Kebangsaan & Bela Negara",
  "Sekbid 4 - Prestasi Akademik, Seni & Olahraga",
  "Sekbid 5 - Demokrasi, HAM, Pendidikan Politik & Lingkungan Hidup",
  "Sekbid 6 - Kreativitas, Keterampilan & Kewirausahaan",
  "Sekbid 7 - Kualitas Jasmani, Kesehatan & Gizi",
  "Sekbid 8 - Sastra & Budaya",
  "Sekbid 9 - Teknologi Informasi & Komunikasi (TIK)",
  "Sekbid 10 - Komunikasi dalam Bahasa Inggris",
];

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: "acc-admin",
    username: "admin.osis",
    password: "123",
    full_name: "Administrator Web OSIS",
    role: "admin_web",
    position_title: "Admin Website & IT Support",
    is_active: true,
    created_by: "System",
  },
  {
    id: "acc-pembina",
    username: "pembina.osis",
    password: "123",
    full_name: "Hj. Tini Rustini, S.Sos., M.Pd.",
    role: "pembina",
    position_title: "Waka Kesiswaan / Pembina OSIS",
    is_active: true,
    created_by: "Admin Website",
  },
  {
    id: "acc-ketua",
    username: "ketua.osis",
    password: "123",
    full_name: "Ahmad Fauzan Pratama",
    role: "ketua",
    position_title: "Ketua Umum OSIS",
    is_active: true,
    created_by: "Admin Website",
  },
  {
    id: "acc-sekretaris",
    username: "sekretaris.osis",
    password: "123",
    full_name: "Siti Nurhaliza",
    role: "sekretaris",
    position_title: "Sekretaris Umum OSIS",
    is_active: true,
    created_by: "Admin Website",
  },
  {
    id: "acc-bendahara",
    username: "bendahara.osis",
    password: "123",
    full_name: "Dina Oktaviani",
    role: "bendahara",
    position_title: "Bendahara Umum OSIS",
    is_active: true,
    created_by: "Admin Website",
  },
  {
    id: "acc-anggota",
    username: "anggota.osis",
    password: "123",
    full_name: "Rizky Ramadhan",
    role: "anggota",
    position_title: "Koordinator Sekbid 9",
    is_active: true,
    created_by: "Admin Website",
  },
];

export const INITIAL_PERIODS: Period[] = [
  {
    id: "period-2026",
    name: "2026/2027",
    cabinet_name: "Kabinet Cakra Abhipraya",
    tagline: SCHOOL_INFO.tagline,
    vision: SCHOOL_INFO.vision,
    missions: SCHOOL_INFO.missions,
    is_active: true,
  },
  {
    id: "period-2025",
    name: "2025/2026",
    cabinet_name: "Kabinet Adhikari (Arsip Sertijab)",
    tagline: "Bersinergi Membangun Prestasi Siswa SMK Negeri 1 Patrol",
    vision:
      "Menjadikan OSIS SMK Negeri 1 Patrol sebagai pelopor kedisiplinan, kreativitas, dan solidaritas antarjurusan.",
    missions: [
      "Meningkatkan kedisiplinan dan budaya positif siswa di sekolah.",
      "Menyelenggarakan kegiatan olahraga, seni, dan keagamaan secara rutin.",
    ],
    is_active: false,
  },
];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: "m-1",
    period_id: "period-2026",
    name: "Ahmad Fauzan Pratama",
    nis: "242510012",
    class_name: "XI TKJ 1",
    role: "Ketua OSIS",
    sekbid: "BPH (Badan Pengurus Harian)",
    phone: "0812-3456-7801",
    status: "Aktif",
  },
  {
    id: "m-2",
    period_id: "period-2026",
    name: "Nabila Putri Rahmawati",
    nis: "242510045",
    class_name: "XI AKL 2",
    role: "Wakil Ketua OSIS",
    sekbid: "BPH (Badan Pengurus Harian)",
    phone: "0812-3456-7802",
    status: "Aktif",
  },
  {
    id: "m-3",
    period_id: "period-2026",
    name: "Siti Nurhaliza",
    nis: "242510078",
    class_name: "XI MPLB 1",
    role: "Sekretaris Umum",
    sekbid: "BPH (Badan Pengurus Harian)",
    phone: "0812-3456-7803",
    status: "Aktif",
  },
  {
    id: "m-4",
    period_id: "period-2026",
    name: "Dina Oktaviani",
    nis: "242510112",
    class_name: "XI AKL 1",
    role: "Bendahara Umum",
    sekbid: "BPH (Badan Pengurus Harian)",
    phone: "0812-3456-7804",
    status: "Aktif",
  },
  {
    id: "m-5",
    period_id: "period-2026",
    name: "Rizky Ramadhan",
    nis: "242510134",
    class_name: "XI TJKT 2",
    role: "Koordinator Sekbid 9",
    sekbid: "Sekbid 9 - Teknologi Informasi & Komunikasi (TIK)",
    phone: "0812-3456-7805",
    status: "Aktif",
  },
  {
    id: "m-6",
    period_id: "period-2026",
    name: "Galih Saputra",
    nis: "242510156",
    class_name: "XI TKR 1",
    role: "Koordinator Sekbid 4",
    sekbid: "Sekbid 4 - Prestasi Akademik, Seni & Olahraga",
    phone: "0812-3456-7806",
    status: "Aktif",
  },
  {
    id: "m-7",
    period_id: "period-2025",
    name: "Salman Alfaris",
    nis: "232410001",
    class_name: "XII (Demisioner)",
    role: "Ketua OSIS 2025/2026",
    sekbid: "BPH (Badan Pengurus Harian)",
    phone: "-",
    status: "Demisioner",
  },
  {
    id: "m-8",
    period_id: "period-2025",
    name: "Muhammad Rifky Ubaidillah",
    nis: "232410002",
    class_name: "XII TJKT (Demisioner)",
    role: "Sekretaris OSIS 2025/2026",
    sekbid: "BPH (Badan Pengurus Harian)",
    phone: "-",
    status: "Demisioner",
  },
];

export const INITIAL_PROKERS: Proker[] = [
  {
    id: "p-1",
    period_id: "period-2026",
    title: "Masa Pengenalan Lingkungan Sekolah (MPLS) 2026",
    sekbid: "BPH (Badan Pengurus Harian)",
    description:
      "Pengenalan budaya sekolah, tata tertib, jurusan, dan ekstrakurikuler bagi peserta didik baru kelas X.",
    target_date: "2026-07-15",
    budget_plan: 3500000,
    status: "Selesai",
    proposal_status: "Disetujui",
    lpj_status: "Selesai",
    pembina_note: "Pelaksanaan tertib dan administrasi LPJ lengkap.",
  },
  {
    id: "p-2",
    period_id: "period-2026",
    title: "Pekan Olahraga Antar Kelas (PORAK) Semester Ganjil",
    sekbid: "Sekbid 4 - Prestasi Akademik, Seni & Olahraga",
    description:
      "Turnamen futsal, voli, badminton, dan e-sport antar kelas setelah penilaian akhir semester.",
    target_date: "2026-12-18",
    budget_plan: 2750000,
    status: "Berjalan",
    proposal_status: "Disetujui",
    lpj_status: "Proses",
    pembina_note: "Pastikan tim P3K berjaga di setiap lapangan pertandingan.",
  },
  {
    id: "p-3",
    period_id: "period-2026",
    title: "Lomba Konten Kreatif & Digital Poster SMK",
    sekbid: "Sekbid 9 - Teknologi Informasi & Komunikasi (TIK)",
    description:
      "Kompetisi desain poster digital dan video pendek bertema inovasi vokasi dan anti-perundungan.",
    target_date: "2027-01-25",
    budget_plan: 1200000,
    status: "Perencanaan",
    proposal_status: "Menunggu ACC",
    lpj_status: "Belum",
  },
  {
    id: "p-4",
    period_id: "period-2026",
    title: "Bakti Sosial & Santunan Ramadhan Berbagi",
    sekbid: "Sekbid 1 - Keimanan & Ketakwaan Terhadap Tuhan YME",
    description:
      "Penggalangan donasi paket sembako dan takjil bagi warga sekitar kecamatan Patrol.",
    target_date: "2027-03-12",
    budget_plan: 4000000,
    status: "Perencanaan",
    proposal_status: "Draft",
    lpj_status: "Belum",
  },
];

export const INITIAL_LETTERS: Letter[] = [
  {
    id: "l-1",
    period_id: "period-2026",
    letter_number: "001/OSIS-SMKN1PTR/VII/2026",
    type: "Surat Keluar",
    subject: "Permohonan Izin Kegiatan & Peminjaman Aula MPLS 2026",
    recipient_or_sender: "Kepala SMK Negeri 1 Patrol",
    letter_date: "2026-07-05",
    status: "Disetujui",
  },
  {
    id: "l-2",
    period_id: "period-2026",
    letter_number: "014/OSIS-SMKN1PTR/XII/2026",
    type: "Surat Keluar",
    subject: "Undangan Technical Meeting PORAK Antar Kelas",
    recipient_or_sender: "Seluruh Ketua Kelas X, XI, XII",
    letter_date: "2026-12-10",
    status: "Terkirim",
  },
  {
    id: "l-3",
    period_id: "period-2026",
    letter_number: "421.5/218/SMKN1-PTR/2026",
    type: "Surat Masuk",
    subject: "Disposisi Pelaksanaan Upacara Peringatan Hari Guru",
    recipient_or_sender: "Waka Kesiswaan SMK Negeri 1 Patrol",
    letter_date: "2026-11-20",
    status: "Diarsipkan",
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "t-1",
    period_id: "period-2026",
    date: "2026-07-10",
    type: "income",
    proker: "MPLS 2026",
    description: "Pencairan Dana Kesiswaan Kegiatan MPLS",
    amount: 3500000,
    has_receipt: true,
  },
  {
    id: "t-2",
    period_id: "period-2026",
    date: "2026-07-14",
    type: "expense",
    proker: "MPLS 2026",
    description: "Cetak Banner Utama, Co-Card Panitia & Sertifikat",
    amount: 950000,
    has_receipt: true,
  },
  {
    id: "t-3",
    period_id: "period-2026",
    date: "2026-12-08",
    type: "income",
    proker: "PORAK Ganjil",
    description: "Iuran Kas & Kontribusi Pendaftaran Kelas",
    amount: 1850000,
    has_receipt: true,
  },
  {
    id: "t-4",
    period_id: "period-2026",
    date: "2026-12-11",
    type: "expense",
    proker: "PORAK Ganjil",
    description: "Pembelian Bola Futsal, Voli, Net & P3K Lapangan",
    amount: 780000,
    has_receipt: true,
  },
];

export const INITIAL_ASPIRATIONS: Aspiration[] = [
  {
    id: "a-1",
    sender_name: "Anonim",
    sender_class: "XI TJKT 1",
    category: "Fasilitas Sekolah",
    message:
      "Mohon ditambah titik colokan listrik dan perbaikan Wi-Fi di area gazebo belakang untuk diskusi kelompok.",
    status: "Ditanggapi",
    reply:
      "Terima kasih masukannya! Aspirasi ini sudah kami rekap dan diteruskan ke bagian Sarpras sekolah minggu ini.",
    created_at: "2026-12-09",
  },
  {
    id: "a-2",
    sender_name: "Raka Pratama",
    sender_class: "X TKR 2",
    category: "Event & Lomba",
    message:
      "Saat PORAK nanti tolong adakan juga cabang lomba Mobile Legends atau e-sport biar makin ramai.",
    status: "Selesai",
    reply:
      "Siap! Cabang E-Sport resmi masuk dalam daftar perlombaan PORAK semester ini. Silakan daftar ke koordinator kelas.",
    created_at: "2026-12-11",
  },
];

export const INITIAL_OPREC: OprecApplication[] = [
  {
    id: "o-1",
    full_name: "Zahra Aulia Putri",
    nis: "252610089",
    class_name: "X AKL 1",
    whatsapp: "0857-2211-9901",
    sekbid_choice_1: "Sekbid 6 - Kreativitas, Keterampilan & Kewirausahaan",
    sekbid_choice_2: "Sekbid 8 - Sastra & Budaya",
    motivation:
      "Ingin melatih kemampuan kepemimpinan, public speaking, dan ikut memajukan kegiatan siswa di SMK Negeri 1 Patrol.",
    status: "Wawancara",
    created_at: "2026-12-12",
  },
];

export const INITIAL_CERTIFICATES: Certificate[] = [
  {
    id: "c-1",
    cert_code: "CERT-OSIS-2026-001",
    recipient_name: "Muhammad Rifky Ubaidillah",
    recipient_role: "Sekretaris Umum OSIS",
    event_name: "Masa Pengenalan Lingkungan Sekolah (MPLS) 2026",
    issued_date: "2026-07-18",
  },
  {
    id: "c-2",
    cert_code: "CERT-OSIS-2026-002",
    recipient_name: "Ahmad Fauzan Pratama",
    recipient_role: "Ketua Pelaksana",
    event_name: "Masa Pengenalan Lingkungan Sekolah (MPLS) 2026",
    issued_date: "2026-07-18",
  },
];

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: "v-1",
    name: "Patrol Digital Printing & Banner",
    category: "Percetakan & Spanduk",
    contact: "0813-9000-1122",
    notes: "Langganan cetak spanduk, MMT panggung, dan sertifikat kilat.",
  },
  {
    id: "v-2",
    name: "Nada Jaya Sound System Patrol",
    category: "Sewa Audio & Lighting",
    contact: "0812-8877-3344",
    notes: "Paket sound lapangan upacara & panggung pensi sekolah.",
  },
  {
    id: "v-3",
    name: "Catering Bu Hj. Aminah",
    category: "Konsumsi Rapat & Tamu",
    contact: "0852-4455-6677",
    notes: "Snack box & nasi kotak untuk tamu undangan dan panitia.",
  },
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: "b-1",
    title:
      "Peluncuran Portal Digital SIM-OSIS SMK Negeri 1 Patrol untuk Transparansi Organisasi",
    slug: "peluncuran-portal-digital-sim-osis-smkn1-patrol",
    category: "Pengumuman Resmi",
    excerpt:
      "OSIS SMK Negeri 1 Patrol resmi menghadirkan sistem informasi manajemen terpadu untuk memudahkan aspirasi siswa, pendaftaran oprec, dan validasi e-sertifikat.",
    content:
      "Sebagai langkah nyata menuju digitalisasi tata kelola organisasi siswa, OSIS SMK Negeri 1 Patrol resmi meluncurkan Portal SIM-OSIS.\n\nMelalui portal ini, seluruh siswa SMK Negeri 1 Patrol dapat memantau susunan pengurus aktif, melihat agenda program kerja setiap seksi bidang, menyampaikan aspirasi secara terbuka maupun anonim, serta memeriksa keaslian e-sertifikat kegiatan secara mandiri.\n\nBagi pengurus, sistem ini memisahkan kewenangan administrasi kesekretariatan, pengelolaan kas bendahara, dan evaluasi pembina agar setiap program kerja berjalan akuntabel.",
    author_name: "Siti Nurhaliza",
    author_role: "Sekretaris Umum OSIS",
    is_published: true,
    published_date: "2026-12-12",
  },
  {
    id: "b-2",
    title:
      "Kemeriahan Pembukaan PORAK Semester Ganjil 2026: Sportivitas Antar Jurusan",
    slug: "pembukaan-porak-semester-ganjil-2026",
    category: "Berita Kegiatan",
    excerpt:
      "Ratusan siswa dari seluruh kompetensi keahlian memadati lapangan utama SMK Negeri 1 Patrol dalam pembukaan Pekan Olahraga Antar Kelas.",
    content:
      "Pekan Olahraga Antar Kelas (PORAK) Semester Ganjil resmi dibuka di lapangan upacara SMK Negeri 1 Patrol dengan penuh antusiasme.\n\nKegiatan ini mempertandingkan cabang olahraga futsal, bola voli, bulu tangkis, hingga kompetisi e-sport yang paling ditunggu oleh para siswa. Seluruh pertandingan diawasi langsung oleh panitia Sekbid 4 bersama guru olahraga untuk menjunjung tinggi nilai sportivitas dan solidaritas antarkelas.",
    author_name: "Ahmad Fauzan Pratama",
    author_role: "Ketua Umum OSIS",
    is_published: true,
    published_date: "2026-12-11",
  },
  {
    id: "b-3",
    title:
      "Open Recruitment Pengurus OSIS Baru Dibuka: Saatnya Berkarya untuk Sekolah",
    slug: "open-recruitment-pengurus-osis-baru",
    category: "Info Oprec",
    excerpt:
      "Kesempatan terbuka bagi siswa kelas X dan XI SMK Negeri 1 Patrol yang ingin mengasah kepemimpinan dan berkontribusi nyata.",
    content:
      "OSIS SMK Negeri 1 Patrol membuka kesempatan bagi putra-putri terbaik sekolah untuk bergabung menjadi bagian dari kepengurusan periode mendatang.\n\nCalon pengurus dapat memilih dua minat Seksi Bidang sesuai bakat masing-masing langsung melalui tab Layanan Siswa di portal ini. Setelah seleksi berkas, peserta akan mengikuti tahap wawancara bersama BPH dan Pembina OSIS.",
    author_name: "Sekretariat OSIS",
    author_role: "BPH OSIS SMKN 1 Patrol",
    is_published: true,
    published_date: "2026-12-10",
  },
];
