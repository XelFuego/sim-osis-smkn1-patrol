"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  ImagePlus,
  Loader2,
  Newspaper,
  Send,
  Shield,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { BlogPost, UserRole } from "@/types/database";
import {
  compressImageFile,
  getSupabaseClient,
  isSupabaseConfigured,
  uploadBeritaPhoto,
} from "@/lib/supabase";
import { DEFAULT_BLOG_POSTS } from "@/lib/defaultData";
import OsisLogo from "@/components/OsisLogo";

const LOCAL_BLOG_KEY = "sim_osis_blog_posts_v22";

const ALLOWED_BLOG_ROLES: UserRole[] = [
  "ketua",
  "sekretaris",
  "pembina",
  "admin",
];

function createSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return `${base || "berita-kegiatan"}-${Date.now().toString().slice(-5)}`;
}

export default function DashboardPage() {
  const [currentRole, setCurrentRole] = useState<UserRole>("sekretaris");
  const [authorName, setAuthorName] = useState<string>(
    "Muhammad Rifky Ubaidillah"
  );
  const [authorRoleLabel, setAuthorRoleLabel] =
    useState<string>("Sekretaris OSIS");

  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [isLoadingPosts, setIsLoadingPosts] = useState<boolean>(true);

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string>("Liputan Kegiatan");
  const [publishedDate, setPublishedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [excerpt, setExcerpt] = useState<string>("");
  const [content, setContent] = useState<string>("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [imageCaption, setImageCaption] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const canManageBlog = ALLOWED_BLOG_ROLES.includes(currentRole);

  useEffect(() => {
    let isMounted = true;

    async function fetchPosts() {
      try {
        const savedLocal = localStorage.getItem(LOCAL_BLOG_KEY);
        if (savedLocal) {
          const parsed: BlogPost[] = JSON.parse(savedLocal);
          if (Array.isArray(parsed) && parsed.length > 0 && isMounted) {
            setPosts(parsed);
          }
        }

        const supabase = getSupabaseClient();
        if (supabase) {
          const { data, error } = await supabase
            .from("blog_posts")
            .select("*")
            .order("published_date", { ascending: false });

          if (!error && data && isMounted) {
            setPosts(data as BlogPost[]);
            localStorage.setItem(LOCAL_BLOG_KEY, JSON.stringify(data));
          }
        }
      } catch (err) {
        console.error("Gagal memuat daftar artikel:", err);
      } finally {
        if (isMounted) setIsLoadingPosts(false);
      }
    }

    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRoleChange = (newRole: UserRole) => {
    setCurrentRole(newRole);
    const labelMap: Record<UserRole, string> = {
      ketua: "Ketua OSIS",
      sekretaris: "Sekretaris OSIS",
      pembina: "Pembina OSIS",
      admin: "Admin Web OSIS",
      pengurus: "Anggota Pengurus",
    };
    setAuthorRoleLabel(labelMap[newRole]);
  };

  const handleFileSelection = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatusMessage({
        type: "error",
        text: "File harus berupa gambar (JPG, PNG, atau WebP).",
      });
      return;
    }

    try {
      setSelectedFile(file);
      const { dataUrl } = await compressImageFile(file, 1200, 0.82);
      setPhotoPreview(dataUrl);
      setStatusMessage(null);
    } catch {
      setStatusMessage({
        type: "error",
        text: "Gagal memproses pratinjau foto. Coba pilih foto lain.",
      });
    }
  };

  const clearPhoto = () => {
    setSelectedFile(null);
    setPhotoPreview("");
    setImageCaption("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageBlog) {
      setStatusMessage({
        type: "error",
        text: "Role kamu tidak memiliki izin menerbitkan berita.",
      });
      return;
    }

    if (!title.trim() || !content.trim()) {
      setStatusMessage({
        type: "error",
        text: "Judul dan isi berita wajib diisi.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      let uploadedImageUrl: string | null = null;
      if (selectedFile) {
        uploadedImageUrl = await uploadBeritaPhoto(selectedFile);
      } else if (photoPreview) {
        uploadedImageUrl = photoPreview;
      }

      const autoExcerpt =
        excerpt.trim() ||
        (content.trim().length > 145
          ? `${content.trim().slice(0, 145)}...`
          : content.trim());

      const newPostPayload: Omit<BlogPost, "id"> = {
        title: title.trim(),
        slug: createSlug(title),
        category,
        excerpt: autoExcerpt,
        content: content.trim(),
        image_url: uploadedImageUrl,
        image_caption: uploadedImageUrl ? imageCaption.trim() || null : null,
        author_name: authorName.trim() || "Pengurus OSIS",
        author_role: authorRoleLabel,
        is_published: true,
        published_date: publishedDate,
      };

      const supabase = getSupabaseClient();
      let insertedPost: BlogPost = {
        id: `local-${Date.now()}`,
        ...newPostPayload,
      };

      if (supabase) {
        const { data, error } = await supabase
          .from("blog_posts")
          .insert([newPostPayload])
          .select()
          .single();

        if (error) {
          throw new Error(error.message);
        }
        if (data) {
          insertedPost = data as BlogPost;
        }
      }

      const updatedPosts = [insertedPost, ...posts];
      setPosts(updatedPosts);
      localStorage.setItem(LOCAL_BLOG_KEY, JSON.stringify(updatedPosts));

      setTitle("");
      setExcerpt("");
      setContent("");
      clearPhoto();

      setStatusMessage({
        type: "success",
        text: uploadedImageUrl
          ? "Berita kegiatan beserta foto berhasil diterbitkan ke halaman depan portal!"
          : "Berita kegiatan berhasil diterbitkan ke halaman depan portal!",
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.";
      setStatusMessage({
        type: "error",
        text: `Gagal menerbitkan berita: ${msg}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!canManageBlog) return;
    const confirmed = window.confirm(
      "Yakin ingin menghapus berita kegiatan ini dari portal?"
    );
    if (!confirmed) return;

    try {
      const supabase = getSupabaseClient();
      if (supabase && !postId.startsWith("local-") && !postId.startsWith("seed-")) {
        const { error } = await supabase
          .from("blog_posts")
          .delete()
          .eq("id", postId);
        if (error) throw new Error(error.message);
      }

      const filtered = posts.filter((p) => p.id !== postId);
      setPosts(filtered);
      localStorage.setItem(LOCAL_BLOG_KEY, JSON.stringify(filtered));
      setStatusMessage({
        type: "success",
        text: "Artikel berita berhasil dihapus.",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus artikel.";
      setStatusMessage({ type: "error", text: msg });
    }
  };

  return (
    <div className="min-h-screen pb-16">
      {/* Header Dashboard + Logo OSIS */}
      <header className="sticky top-0 z-30 liquid-glass border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 transition"
              title="Kembali ke Portal"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <OsisLogo className="w-9 h-9" />
            <div>
              <h1 className="font-bold text-slate-900 text-sm sm:text-base">
                Dashboard Pengurus SIM-OSIS
              </h1>
              <p className="text-xs text-slate-500">
                Manajemen Konten & Publikasi Berita Kegiatan (v2.2)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                isSupabaseConfigured
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {isSupabaseConfigured
                ? "● Supabase Terhubung"
                : "● Mode Lokal (Siap Supabase)"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <div className="liquid-glass rounded-2xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Hak Akses Pengurus Aktif
              </p>
              <p className="text-sm font-bold text-slate-900">
                {authorName} — {authorRoleLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">
              Uji Role:
            </label>
            <select
              value={currentRole}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="sekretaris">Sekretaris (Akses Penuh)</option>
              <option value="ketua">Ketua OSIS (Akses Penuh)</option>
              <option value="pembina">Pembina OSIS (Akses Penuh)</option>
              <option value="admin">Admin Web (Akses Penuh)</option>
              <option value="pengurus">Pengurus Biasa (Hanya Lihat)</option>
            </select>
          </div>
        </div>

        {statusMessage && (
          <div
            className={`mb-6 p-4 rounded-2xl text-sm font-medium flex items-center justify-between ${
              statusMessage.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {statusMessage.text}
            </span>
            <button
              onClick={() => setStatusMessage(null)}
              className="p-1 hover:opacity-70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <div className="liquid-glass rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5 mb-6">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <Newspaper className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Tulis Artikel / Berita Kegiatan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Unggah dokumentasi foto dan liputan kegiatan agar langsung
                    tampil di portal depan.
                  </p>
                </div>
              </div>

              {!canManageBlog ? (
                <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                  Role <strong>Pengurus Biasa</strong> hanya dapat membaca
                  daftar artikel. Ubah role ke <strong>Ketua</strong>,{" "}
                  <strong>Sekretaris</strong>, <strong>Pembina</strong>, atau{" "}
                  <strong>Admin</strong> untuk menulis dan mengunggah foto
                  berita.
                </div>
              ) : (
                <form onSubmit={handlePublishArticle} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Judul Berita / Kegiatan *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Kegiatan Classmeeting & Lomba Kreativitas Siswa 2026"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Kategori
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Liputan Kegiatan">Liputan Kegiatan</option>
                        <option value="Program Kerja">Program Kerja</option>
                        <option value="Pengumuman Resmi">Pengumuman Resmi</option>
                        <option value="Prestasi Siswa">Prestasi Siswa</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tanggal Kegiatan
                      </label>
                      <input
                        type="date"
                        value={publishedDate}
                        onChange={(e) => setPublishedDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Foto Dokumentasi Kegiatan (Otomatis Dikompres)
                    </label>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileSelection(e.target.files?.[0])}
                      className="hidden"
                    />

                    {!photoPreview ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          handleFileSelection(e.dataTransfer.files?.[0]);
                        }}
                        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
                          isDragging
                            ? "border-blue-600 bg-blue-50/80"
                            : "border-blue-300/80 bg-white/60 hover:bg-blue-50/50"
                        }`}
                      >
                        <UploadCloud className="w-9 h-9 text-blue-600 mx-auto mb-2" />
                        <p className="text-sm font-semibold text-slate-800">
                          Klik untuk pilih foto atau seret gambar ke sini
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Mendukung JPG, PNG, WebP • Rasio 16:9 direkomendasikan
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl overflow-hidden border border-blue-200 bg-white shadow-sm">
                        <div className="relative aspect-video bg-slate-900">
                          <img
                            src={photoPreview}
                            alt="Preview Foto Kegiatan"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 right-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-semibold backdrop-blur-md transition inline-flex items-center gap-1.5"
                            >
                              <ImagePlus className="w-3.5 h-3.5" />
                              Ganti Foto
                            </button>
                            <button
                              type="button"
                              onClick={clearPhoto}
                              className="px-3 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold backdrop-blur-md transition inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>

                        <div className="p-3 bg-blue-50/50 border-t border-blue-100">
                          <input
                            type="text"
                            value={imageCaption}
                            onChange={(e) => setImageCaption(e.target.value)}
                            placeholder="Tulis keterangan / caption foto (opsional)..."
                            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Ringkasan Singkat (Opsional)
                    </label>
                    <input
                      type="text"
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      placeholder="Ringkasan 1-2 kalimat untuk kartu pratinjau (otomatis diambil dari isi jika kosong)"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Isi Berita / Narasi Kegiatan *
                    </label>
                    <textarea
                      required
                      rows={6}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Tuliskan kronologi kegiatan, tujuan, peserta yang terlibat, serta hasil kegiatan..."
                      className="w-full px-4 py-3 rounded-xl bg-white/90 border border-slate-200 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nama Penulis / Pewarta
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memproses & Menerbitkan...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Publikasikan Berita & Foto ke Portal</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="liquid-glass rounded-3xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Artikel Terbit ({posts.length})
                  </h2>
                </div>
                <Link
                  href="/"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Lihat Portal →
                </Link>
              </div>

              {isLoadingPosts ? (
                <p className="text-sm text-slate-500">Memuat daftar artikel...</p>
              ) : posts.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada artikel yang diterbitkan.
                </p>
              ) : (
                <div className="space-y-3.5 max-h-[680px] overflow-y-auto pr-1">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="p-3.5 rounded-2xl bg-white/85 border border-slate-200/80 flex gap-3.5 items-start"
                    >
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-blue-100 shrink-0 flex items-center justify-center">
                        {post.image_url ? (
                          <img
                            src={post.image_url}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Newspaper className="w-6 h-6 text-blue-500" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-blue-600">
                            {post.category}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {post.published_date}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mt-0.5 leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Oleh {post.author_name} •{" "}
                          {post.image_url ? "📷 Dengan Foto" : "Teks Saja"}
                        </p>
                      </div>

                      {canManageBlog && (
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition shrink-0"
                          title="Hapus Artikel"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
