export type UserRole = "ketua" | "sekretaris" | "pembina" | "admin" | "pengurus";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image_url?: string | null;
  image_caption?: string | null;
  author_name: string;
  author_role: string;
  is_published: boolean;
  published_date: string;
  created_at?: string;
}

export interface ProkerItem {
  id: string;
  nama_kegiatan: string;
  sekbid: string;
  tanggal_pelaksanaan: string;
  status: "Direncanakan" | "Berjalan" | "Selesai";
  deskripsi: string;
}

export interface PengurusItem {
  id: string;
  nama_lengkap: string;
  kelas: string;
  jabatan: string;
  sekbid: string;
  role: UserRole;
}
