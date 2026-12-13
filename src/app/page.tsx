"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronRight,
  ImageIcon,
  LayoutDashboard,
  Newspaper,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { BlogPost, PengurusItem, ProkerItem } from "@/types/database";
import { getSupabaseClient } from "@/lib/supabase";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_PENGURUS,
  DEFAULT_PROKER,
} from "@/lib/defaultData";
import OsisLogo from "@/components/OsisLogo";

const LOCAL_BLOG_KEY = "sim_osis_blog_posts_v22";

export default function HomePage() {
  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [prokerList] = useState<ProkerItem[]>(DEFAULT_PROKER);
  const [pengurusList] = useState<PengurusItem[]>(DEFAULT_PENGURUS);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    async function loadPosts() {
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
            .eq("is_published", true)
            .order("published_date", { ascending: false });

          if (!error && data && data.length > 0 && isMounted) {
            setPosts(data as BlogPost[]);
            localStorage.setItem(LOCAL_BLOG_KEY, JSON.stringify(data));
          }
        }
      } catch (err) {
        console.error("Gagal memuat berita:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPosts();
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category)));
    return ["Semua", ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchCat =
        selectedCategory === "Semua" || post.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [posts, selectedCategory, searchQuery]);

  const formatTanggal = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar Liquid Glass + Logo OSIS (/logo-osis.png) */}
      <header className="sticky top-0 z-40 liquid-glass border-b border-blue-100/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <OsisLogo className="w-10 h-10" />
            <div>
              <span className="font-bold text-slate-900 tracking-tight block leading-tight">
                SIM-OSIS SMKN 1 Patrol
              </span>
              <span className="text-xs text-blue-600 font-medium">
                Portal Digital & Dokumentasi Kegiatan
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#berita" className="hover:text-blue-600 transition">
              Berita Kegiatan
            </a>
            <a href="#proker" className="hover:text-blue-600 transition">
              Program Kerja
            </a>
            <a href="#pengurus" className="hover:text-blue-600 transition">
              Struktur Inti
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/25 transition"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard Pengurus</span>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="liquid-glass rounded-3xl p-8 sm:p-12 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sistem Informasi Manajemen OSIS • Versi 2.2</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Wadah Aspirasi, Kreativitas, dan{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                    Liputan Kegiatan Siswa
                  </span>
                </h1>
                <p className="mt-4 text-slate-600 text-base sm:text-lg leading-relaxed">
                  Ikuti perkembangan program kerja, dokumentasi foto kegiatan, dan
                  pengumuman resmi OSIS SMK Negeri 1 Patrol secara transparan dan
                  real-time.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href="#berita"
                    className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition inline-flex items-center gap-2"
                  >
                    <Newspaper className="w-4 h-4" />
                    <span>Jelajahi Berita Kegiatan</span>
                  </a>
                  <Link
                    href="/dashboard"
                    className="px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 text-slate-800 border border-slate-200 font-semibold text-sm transition inline-flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Tulis Artikel / Upload Foto</span>
                  </Link>
                </div>
              </div>

              {/* Emblem Logo Besar di Hero Section */}
              <div className="hidden lg:flex flex-col items-center justify-center p-6 rounded-3xl bg-white/60 border border-white shadow-inner">
                <OsisLogo className="w-32 h-32 p-2.5" />
                <span className="mt-3 text-xs font-bold text-slate-700 tracking-wide uppercase">
                  OSIS SMKN 1 Patrol
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Berita & Dokumentasi Foto Kegiatan */}
      <section id="berita" className="py-10 px-4 sm:px-6 flex-1">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Dokumentasi & Jurnal
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Berita & Liputan Kegiatan OSIS
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul atau penulis..."
                  className="pl-9 pr-4 py-2 rounded-xl bg-white/80 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-60"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                      selectedCategory === cat
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-white/80 text-slate-600 hover:bg-blue-50 border border-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="liquid-glass rounded-3xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-video bg-slate-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-6 bg-slate-200 rounded w-4/5" />
                    <div className="h-16 bg-slate-200 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="liquid-glass rounded-3xl p-12 text-center">
              <Newspaper className="w-12 h-12 text-blue-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">
                Belum ada berita yang cocok
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Coba ubah kata kunci pencarian atau pilih kategori lain.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => setActivePost(post)}
                  className="group cursor-pointer liquid-glass rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700">
                    {post.image_url ? (
                      <img
                        src={post.image_url}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-white/90 p-4 text-center">
                        <ImageIcon className="w-9 h-9 mb-1.5 opacity-80" />
                        <span className="text-xs font-medium tracking-wide uppercase">
                          Dokumentasi OSIS SMKN 1 Patrol
                        </span>
                      </div>
                    )}
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-blue-700 backdrop-blur-md shadow-sm">
                      {post.category}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      <span>{formatTanggal(post.published_date)}</span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-slate-600 line-clamp-3 leading-relaxed flex-1">
                      {post.excerpt}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                          {post.author_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="leading-tight">
                          <p className="text-xs font-semibold text-slate-800">
                            {post.author_name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {post.author_role}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition">
                        Baca <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section Program Kerja & Pengurus Inti */}
      <section id="proker" className="py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Agenda & Program Kerja Unggulan
            </h2>
            <div className="space-y-3">
              {prokerList.map((item) => (
                <div
                  key={item.id}
                  className="liquid-glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-xs font-semibold text-blue-600">
                      {item.sekbid}
                    </span>
                    <h3 className="font-bold text-slate-900 mt-0.5">
                      {item.nama_kegiatan}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {item.deskripsi}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold self-start sm:self-center whitespace-nowrap ${
                      item.status === "Selesai"
                        ? "bg-emerald-100 text-emerald-700"
                        : item.status === "Berjalan"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div id="pengurus">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Jajaran Inti & Pembina</span>
            </h2>
            <div className="liquid-glass rounded-2xl p-5 space-y-4">
              {pengurusList.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 pb-3 last:pb-0 border-b last:border-b-0 border-slate-200/70"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-700 flex items-center justify-center font-bold text-sm">
                    {p.nama_lengkap.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {p.nama_lengkap}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.jabatan} • {p.kelas}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Detail Artikel + Foto Penuh */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setActivePost(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {activePost.image_url && (
              <div className="relative bg-slate-950">
                <img
                  src={activePost.image_url}
                  alt={activePost.title}
                  className="w-full max-h-[420px] object-contain mx-auto"
                />
                {activePost.image_caption && (
                  <p className="px-6 py-2.5 bg-slate-900/90 text-slate-200 text-xs italic border-t border-white/10">
                    📷 {activePost.image_caption}
                  </p>
                )}
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                  {activePost.category}
                </span>
                <button
                  onClick={() => setActivePost(null)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                  aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900 leading-snug">
                {activePost.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 pb-5 border-b border-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  <strong>{activePost.author_name}</strong> ({activePost.author_role})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  {formatTanggal(activePost.published_date)}
                </span>
              </div>

              <div className="mt-5 space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {activePost.content}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="py-6 px-4 text-center text-xs text-slate-500 border-t border-slate-200/70 bg-white/50">
        © {new Date().getFullYear()} OSIS SMK Negeri 1 Patrol • Dikembangkan untuk
        Transparansi & Dokumentasi Kegiatan Siswa
      </footer>
    </div>
  );
}
