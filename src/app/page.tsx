"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Calendar,
  MessageSquarePlus,
  UserPlus,
  Award,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Building2,
  Search,
  Send,
  Database,
  Mail,
  MapPin,
  Newspaper,
  BookOpen,
  X,
  Lock,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  SCHOOL_INFO,
  SEKBID_LIST,
  INITIAL_PERIODS,
  INITIAL_MEMBERS,
  INITIAL_PROKERS,
  INITIAL_ASPIRATIONS,
  INITIAL_OPREC,
  INITIAL_CERTIFICATES,
  INITIAL_BLOG_POSTS,
  Period,
  Member,
  Proker,
  Aspiration,
  OprecApplication,
  Certificate,
  BlogPost,
} from "@/lib/mock-data";
import {
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
  getDeletedIds,
  mergeRemoteWithLocal,
} from "@/lib/storage";

export default function HomePage() {
  const [activePeriod, setActivePeriod] = useState<Period>(INITIAL_PERIODS[0]);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [prokers, setProkers] = useState<Proker[]>(INITIAL_PROKERS);
  const [aspirations, setAspirations] =
    useState<Aspiration[]>(INITIAL_ASPIRATIONS);
  const [certificates, setCertificates] =
    useState<Certificate[]>(INITIAL_CERTIFICATES);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null);

  const [selectedSekbid, setSelectedSekbid] = useState<string>("Semua");
  const [activePortalTab, setActivePortalTab] = useState<
    "aspirasi" | "oprec" | "sertifikat"
  >("aspirasi");

  // Form Aspirasi
  const [aspName, setAspName] = useState("");
  const [aspClass, setAspClass] = useState("");
  const [aspCategory, setAspCategory] = useState("Fasilitas Sekolah");
  const [aspMessage, setAspMessage] = useState("");
  const [aspLoading, setAspLoading] = useState(false);
  const [aspSuccess, setAspSuccess] = useState("");

  // Form Oprec
  const [oprecName, setOprecName] = useState("");
  const [oprecNis, setOprecNis] = useState("");
  const [oprecClass, setOprecClass] = useState("");
  const [oprecWa, setOprecWa] = useState("");
  const [oprecChoice1, setOprecChoice1] = useState(SEKBID_LIST[1]);
  const [oprecChoice2, setOprecChoice2] = useState(SEKBID_LIST[4]);
  const [oprecMotivation, setOprecMotivation] = useState("");
  const [oprecLoading, setOprecLoading] = useState(false);
  const [oprecSuccess, setOprecSuccess] = useState("");

  // Form Cek E-Sertifikat
  const [certQuery, setCertQuery] = useState("CERT-OSIS-2026-001");
  const [foundCert, setFoundCert] = useState<Certificate | null>(null);
  const [certSearched, setCertSearched] = useState(false);
  const [certLoading, setCertLoading] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage first so updates/deletions from dashboard persist
    const deleted = getDeletedIds();

    const localPeriods = loadFromStorage<Period[]>(
      STORAGE_KEYS.periods,
      INITIAL_PERIODS
    );
    const activeLocalPeriod =
      localPeriods.find((p) => p.is_active) || localPeriods[0];
    if (activeLocalPeriod) {
      setActivePeriod(activeLocalPeriod);
    }

    const localMembers = loadFromStorage<Member[]>(
      STORAGE_KEYS.members,
      INITIAL_MEMBERS
    ).filter((m) => !deleted.has(m.id));
    setMembers(localMembers);

    const localProkers = loadFromStorage<Proker[]>(
      STORAGE_KEYS.prokers,
      INITIAL_PROKERS
    ).filter((p) => !deleted.has(p.id));
    setProkers(localProkers);

    const localAsp = loadFromStorage<Aspiration[]>(
      STORAGE_KEYS.aspirations,
      INITIAL_ASPIRATIONS
    ).filter((a) => !deleted.has(a.id));
    setAspirations(localAsp);

    const localCerts = loadFromStorage<Certificate[]>(
      STORAGE_KEYS.certificates,
      INITIAL_CERTIFICATES
    ).filter((c) => !deleted.has(c.id));
    setCertificates(localCerts);

    const localBlogs = loadFromStorage<BlogPost[]>(
      STORAGE_KEYS.blogPosts,
      INITIAL_BLOG_POSTS
    ).filter((b) => !deleted.has(b.id));
    setBlogPosts(localBlogs);

    async function loadPublicData() {
      if (!isSupabaseConfigured || !supabase) return;

      const currentDeleted = getDeletedIds();

      const [resPeriods, resMembers, resProkers, resAsp, resCerts, resBlogs] =
        await Promise.all([
          supabase
            .from("periods")
            .select("*")
            .eq("is_active", true)
            .limit(1),
          supabase.from("members").select("*").eq("status", "Aktif"),
          supabase
            .from("prokers")
            .select("*")
            .order("target_date", { ascending: true }),
          supabase
            .from("aspirations")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(12),
          supabase.from("certificates").select("*"),
          supabase
            .from("blog_posts")
            .select("*")
            .eq("is_published", true)
            .order("published_date", { ascending: false }),
        ]);

      if (resPeriods.data && resPeriods.data.length > 0) {
        const p = resPeriods.data[0] as Period;
        setActivePeriod({
          ...INITIAL_PERIODS[0],
          ...p,
          missions:
            Array.isArray(p.missions) && p.missions.length > 0
              ? p.missions
              : INITIAL_PERIODS[0].missions,
        });
      }
      if (resMembers.data && resMembers.data.length > 0) {
        const merged = mergeRemoteWithLocal(
          resMembers.data as Member[],
          loadFromStorage<Member[]>(STORAGE_KEYS.members, INITIAL_MEMBERS),
          currentDeleted,
          ["m-"]
        );
        setMembers(merged);
        saveToStorage(STORAGE_KEYS.members, merged);
      }
      if (resProkers.data && resProkers.data.length > 0) {
        const merged = mergeRemoteWithLocal(
          resProkers.data as Proker[],
          loadFromStorage<Proker[]>(STORAGE_KEYS.prokers, INITIAL_PROKERS),
          currentDeleted,
          ["p-"]
        );
        setProkers(merged);
        saveToStorage(STORAGE_KEYS.prokers, merged);
      }
      if (resAsp.data && resAsp.data.length > 0) {
        const merged = mergeRemoteWithLocal(
          resAsp.data as Aspiration[],
          loadFromStorage<Aspiration[]>(
            STORAGE_KEYS.aspirations,
            INITIAL_ASPIRATIONS
          ),
          currentDeleted,
          ["a-", "local-"]
        );
        setAspirations(merged);
        saveToStorage(STORAGE_KEYS.aspirations, merged);
      }
      if (resCerts.data && resCerts.data.length > 0) {
        const merged = mergeRemoteWithLocal(
          resCerts.data as Certificate[],
          loadFromStorage<Certificate[]>(
            STORAGE_KEYS.certificates,
            INITIAL_CERTIFICATES
          ),
          currentDeleted,
          ["c-"]
        );
        setCertificates(merged);
        saveToStorage(STORAGE_KEYS.certificates, merged);
      }
      if (resBlogs.data && resBlogs.data.length > 0) {
        const merged = mergeRemoteWithLocal(
          resBlogs.data as BlogPost[],
          loadFromStorage<BlogPost[]>(
            STORAGE_KEYS.blogPosts,
            INITIAL_BLOG_POSTS
          ),
          currentDeleted,
          ["b-"]
        );
        setBlogPosts(merged);
        saveToStorage(STORAGE_KEYS.blogPosts, merged);
      }
    }

    loadPublicData();
  }, []);

  const activeMembers = members.filter(
    (m) =>
      m.status === "Aktif" &&
      (selectedSekbid === "Semua" || m.sekbid === selectedSekbid)
  );

  const handleSendAspiration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aspMessage.trim()) return;
    setAspLoading(true);
    setAspSuccess("");

    const payload = {
      sender_name: aspName.trim() || "Anonim",
      sender_class: aspClass.trim() || "-",
      category: aspCategory,
      message: aspMessage.trim(),
      status: "Baru" as const,
    };

    let createdItem: Aspiration = {
      id: `local-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString().slice(0, 10),
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("aspirations")
        .insert([payload])
        .select()
        .single();

      if (!error && data) {
        createdItem = data as Aspiration;
      }
    }

    setAspirations((prev) => {
      const next = [createdItem, ...prev];
      saveToStorage(STORAGE_KEYS.aspirations, next);
      return next;
    });

    setAspName("");
    setAspClass("");
    setAspMessage("");
    setAspLoading(false);
    setAspSuccess("Aspirasi kamu berhasil terkirim ke pengurus OSIS!");
  };

  const handleSendOprec = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oprecName.trim() || !oprecNis.trim() || !oprecClass.trim()) return;
    setOprecLoading(true);
    setOprecSuccess("");

    const payload = {
      full_name: oprecName.trim(),
      nis: oprecNis.trim(),
      class_name: oprecClass.trim(),
      whatsapp: oprecWa.trim(),
      sekbid_choice_1: oprecChoice1,
      sekbid_choice_2: oprecChoice2,
      motivation: oprecMotivation.trim(),
      status: "Seleksi Berkas" as const,
    };

    let createdOprec: OprecApplication = {
      id: `o-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString().slice(0, 10),
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("oprec_applications")
        .insert([payload])
        .select()
        .single();
      if (!error && data) {
        createdOprec = data as OprecApplication;
      }
    }

    const existingOprec = loadFromStorage<OprecApplication[]>(
      STORAGE_KEYS.oprec,
      INITIAL_OPREC
    );
    saveToStorage(STORAGE_KEYS.oprec, [createdOprec, ...existingOprec]);

    setOprecName("");
    setOprecNis("");
    setOprecClass("");
    setOprecWa("");
    setOprecMotivation("");
    setOprecLoading(false);
    setOprecSuccess(
      "Pendaftaran Oprec OSIS berhasil tercatat! Pantau info jadwal wawancara dari panitia."
    );
  };

  const handleVerifyCert = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = certQuery.trim().toUpperCase();
    if (!code) return;
    setCertLoading(true);
    setCertSearched(true);

    const deleted = getDeletedIds();

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("certificates")
        .select("*")
        .ilike("cert_code", code)
        .maybeSingle();

      if (data && !deleted.has((data as Certificate).id)) {
        setFoundCert(data as Certificate);
        setCertLoading(false);
        return;
      }
    }

    const localMatch = certificates.find(
      (c) => c.cert_code.toUpperCase() === code && !deleted.has(c.id)
    );
    setFoundCert(localMatch || null);
    setCertLoading(false);
  };

  const displayCabinet = activePeriod.cabinet_name || SCHOOL_INFO.cabinetName;
  const displayPeriodName = activePeriod.name || SCHOOL_INFO.activePeriod;
  const displayVision = activePeriod.vision || SCHOOL_INFO.vision;
  const displayMissions =
    activePeriod.missions && activePeriod.missions.length > 0
      ? activePeriod.missions
      : SCHOOL_INFO.missions;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Info Bar */}
      <div className="bg-[#231f20] text-[#f5eed8] text-xs py-2 px-4 border-b border-[#6d333a]/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-center sm:text-left">
            <MapPin className="w-3.5 h-3.5 text-[#ffcb06] shrink-0" />
            <span className="line-clamp-1">{SCHOOL_INFO.address}</span>
          </span>
          <a
            href={`mailto:${SCHOOL_INFO.email}`}
            className="inline-flex items-center gap-1.5 text-[#ffcb06] hover:underline font-medium shrink-0"
          >
            <Mail className="w-3.5 h-3.5" />
            {SCHOOL_INFO.email}
          </a>
        </div>
      </div>

      {/* Top Glass Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/90 border-b border-[#e9dab0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo-osis.png"
              alt="Logo OSIS SMK Negeri 1 Patrol"
              className="w-11 h-11 rounded-full object-contain shadow-sm border border-[#e9dab0] bg-white p-0.5"
            />
            <div>
              <p className="font-bold text-[#231f20] leading-tight text-sm sm:text-base">
                SIM-OSIS SMKN 1 Patrol
              </p>
              <p className="text-xs text-[#7a6328] font-medium">
                {displayCabinet} • {displayPeriodName}
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5e4b1f]">
            <a href="#profil" className="hover:text-[#9c8238] transition">
              Profil & Visi
            </a>
            <a href="#pengurus" className="hover:text-[#9c8238] transition">
              Pengurus
            </a>
            <a href="#proker" className="hover:text-[#9c8238] transition">
              Program Kerja
            </a>
            <a href="#blog" className="hover:text-[#9c8238] transition">
              Blog & Berita
            </a>
            <a href="#layanan" className="hover:text-[#9c8238] transition">
              Layanan Siswa
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] hover:from-[#7a6328] hover:to-[#5e4b1f] text-white text-sm font-semibold shadow-sm transition"
          >
            <Lock className="w-3.5 h-3.5 text-[#ffcb06]" />
            Login Pengurus
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#fbf8ee] via-white to-[#f5eed8]/70 pt-12 pb-20 border-b border-[#e9dab0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f5eed8] border border-[#d9c17f] text-[#7a6328] text-xs font-semibold mb-6">
                <Sparkles className="w-3.5 h-3.5 text-[#ed1753]" />
                Portal Resmi Organisasi Siswa Intra Sekolah •{" "}
                {SCHOOL_INFO.schoolName}
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#231f20] leading-tight">
                Sistem Informasi Manajemen{" "}
                <span className="text-[#9c8238]">OSIS SMK Negeri 1 Patrol</span>
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#5e4b1f] leading-relaxed">
                Pusat transparansi program kerja, kesekretariatan digital,
                keuangan kas organisasi, berita kegiatan, kotak aspirasi siswa,
                pendaftaran pengurus baru, dan validasi e-sertifikat.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#layanan"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] hover:from-[#7a6328] hover:to-[#5e4b1f] text-white font-semibold text-sm shadow-sm transition"
                >
                  <MessageSquarePlus className="w-4 h-4 text-[#ffcb06]" />
                  Kirim Aspirasi / Daftar Oprec
                </a>
                <a
                  href="#blog"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-[#fbf8ee] text-[#473818] border border-[#d9c17f] font-semibold text-sm transition"
                >
                  <Newspaper className="w-4 h-4 text-[#ed1753]" />
                  Baca Berita & Blog OSIS
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              <div className="relative p-6 rounded-3xl bg-white/90 border border-[#e9dab0] shadow-lg flex flex-col items-center text-center max-w-xs w-full">
                <div className="w-36 h-36 rounded-full p-1.5 bg-gradient-to-tr from-[#bda55a] via-[#ffcb06] to-[#6d333a] shadow-md">
                  <img
                    src="/logo-osis.png"
                    alt="Lambang OSIS SMK Negeri 1 Patrol"
                    className="w-full h-full rounded-full object-contain bg-white"
                  />
                </div>
                <span className="mt-4 px-3 py-1 rounded-full bg-[#f5eed8] text-[#7a6328] text-xs font-bold">
                  {displayCabinet}
                </span>
                <p className="mt-2 text-xs text-[#5e4b1f] font-medium">
                  Periode Kepengurusan {displayPeriodName}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
              <p className="text-xs font-medium text-[#7a6328]">Periode Aktif</p>
              <p className="mt-1 text-xl font-bold text-[#231f20]">
                {displayPeriodName}
              </p>
              <p className="text-xs text-[#9c8238] font-semibold mt-0.5">
                {displayCabinet}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
              <p className="text-xs font-medium text-[#7a6328]">Pengurus Aktif</p>
              <p className="mt-1 text-xl font-bold text-[#231f20]">
                {members.filter((m) => m.status === "Aktif").length} Pengurus
              </p>
              <p className="text-xs text-slate-500 mt-0.5">BPH & Sekbid 1–10</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
              <p className="text-xs font-medium text-[#7a6328]">Program Kerja</p>
              <p className="mt-1 text-xl font-bold text-[#231f20]">
                {prokers.length} Agenda
              </p>
              <p className="text-xs text-emerald-700 font-medium mt-0.5">
                Terpantau transparan
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
              <p className="text-xs font-medium text-[#7a6328]">
                Artikel & Berita
              </p>
              <p className="mt-1 text-xl font-bold text-[#231f20]">
                {blogPosts.length} Publikasi
              </p>
              <p className="text-xs text-[#ed1753] font-medium mt-0.5">
                Informasi resmi OSIS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section
        id="profil"
        className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 p-7 rounded-3xl bg-gradient-to-br from-[#8f7832] via-[#7a6328] to-[#473818] text-white shadow-md border border-[#bda55a]/40">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/15 text-[#ffcb06] px-3 py-1 rounded-full mb-4">
              <Building2 className="w-3.5 h-3.5" />
              Visi Kepengurusan
            </div>
            <h2 className="text-2xl font-bold mb-3">{displayCabinet}</h2>
            <p className="text-[#fbf8ee] leading-relaxed text-sm sm:text-base">
              &ldquo;{displayVision}&rdquo;
            </p>
          </div>

          <div className="lg:col-span-7 p-7 rounded-3xl bg-white border border-[#e9dab0] shadow-sm">
            <h3 className="text-lg font-bold text-[#231f20] mb-4">
              Misi Utama OSIS {SCHOOL_INFO.schoolName}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {displayMissions.map((mission, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#fbf8ee] border border-[#e9dab0] flex gap-3"
                >
                  <span className="w-7 h-7 rounded-xl bg-[#9c8238] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-[#473818] leading-relaxed">
                    {mission}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Struktur Pengurus */}
      <section
        id="pengurus"
        className="py-14 bg-white border-y border-[#e9dab0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#231f20] flex items-center gap-2">
                <Users className="w-6 h-6 text-[#9c8238]" />
                Struktur Pengurus Aktif
              </h2>
              <p className="text-sm text-[#5e4b1f] mt-1">
                Susunan BPH dan Koordinator Seksi Bidang periode{" "}
                {displayPeriodName}.
              </p>
            </div>
            <select
              value={selectedSekbid}
              onChange={(e) => setSelectedSekbid(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-[#d9c17f] bg-[#fbf8ee] text-sm font-medium text-[#473818] focus:outline-none focus:ring-2 focus:ring-[#bda55a]"
            >
              <option value="Semua">Semua Bidang (BPH & Sekbid)</option>
              {SEKBID_LIST.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeMembers.map((member) => (
              <div
                key={member.id}
                className="p-5 rounded-2xl border border-[#e9dab0] bg-[#fbf8ee]/70 hover:bg-white hover:shadow-sm transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#f5eed8] border border-[#d9c17f] text-[#7a6328] text-xs font-semibold">
                      {member.role}
                    </span>
                    <h3 className="mt-2 font-bold text-[#231f20] text-base">
                      {member.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kelas {member.class_name}
                    </p>
                  </div>
                </div>
                <p className="mt-3 pt-3 border-t border-[#e9dab0] text-xs text-[#5e4b1f]">
                  {member.sekbid}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Program Kerja Publik */}
      <section
        id="proker"
        className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#231f20] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#9c8238]" />
            Agenda & Program Kerja OSIS
          </h2>
          <p className="text-sm text-[#5e4b1f] mt-1">
            Daftar kegiatan siswa yang telah terlaksana, sedang berjalan, dan
            direncanakan.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {prokers.map((proker) => (
            <div
              key={proker.id}
              className="p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-medium text-slate-500">
                    Target: {proker.target_date}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      proker.status === "Selesai"
                        ? "bg-emerald-100 text-emerald-800"
                        : proker.status === "Berjalan"
                        ? "bg-[#ffcb06]/30 text-[#5e4b1f]"
                        : "bg-[#f5eed8] text-[#7a6328]"
                    }`}
                  >
                    {proker.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#231f20]">
                  {proker.title}
                </h3>
                <p className="text-xs font-semibold text-[#9c8238] mt-1">
                  {proker.sekbid}
                </p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  {proker.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blog & Berita Kegiatan OSIS */}
      <section
        id="blog"
        className="py-16 bg-white border-y border-[#e9dab0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#231f20] flex items-center gap-2">
                <Newspaper className="w-6 h-6 text-[#ed1753]" />
                Blog & Berita Kegiatan OSIS
              </h2>
              <p className="text-sm text-[#5e4b1f] mt-1">
                Liputan kegiatan, pengumuman resmi, dan artikel karya pengurus
                OSIS {SCHOOL_INFO.schoolName}.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {blogPosts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl bg-[#fbf8ee]/60 border border-[#e9dab0] overflow-hidden flex flex-col justify-between hover:bg-white hover:shadow-md transition group"
              >
                <div>
                  {post.image_url && (
                    <div className="w-full h-48 overflow-hidden bg-[#f5eed8] border-b border-[#e9dab0]">
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  )}
                  <div className="p-6 pb-2">
                    <div className="flex items-center justify-between gap-2 text-xs mb-3">
                      <span className="px-2.5 py-1 rounded-lg bg-[#6d333a] text-white font-semibold">
                        {post.category}
                      </span>
                      <span className="text-slate-500">
                        {post.published_date}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#231f20] leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 mt-4 border-t border-[#e9dab0] flex items-center justify-between">
                  <div className="text-xs">
                    <p className="font-semibold text-[#473818]">
                      {post.author_name}
                    </p>
                    <p className="text-slate-500">{post.author_role}</p>
                  </div>
                  <button
                    onClick={() => setReadingPost(post)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#9c8238] hover:text-[#6d333a]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Baca
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Modal Baca Artikel Blog */}
      {readingPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 border border-[#d9c17f] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="px-3 py-1 rounded-full bg-[#6d333a] text-white text-xs font-semibold">
                  {readingPost.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#231f20] mt-3">
                  {readingPost.title}
                </h2>
                <p className="text-xs text-[#7a6328] mt-1">
                  Ditulis oleh <strong>{readingPost.author_name}</strong> (
                  {readingPost.author_role}) • {readingPost.published_date}
                </p>
              </div>
              <button
                onClick={() => setReadingPost(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {readingPost.image_url && (
              <div className="mt-5 rounded-2xl overflow-hidden border border-[#e9dab0] bg-[#fbf8ee]">
                <img
                  src={readingPost.image_url}
                  alt={readingPost.title}
                  className="w-full max-h-80 object-cover"
                />
              </div>
            )}

            <div className="mt-6 space-y-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line border-t border-[#e9dab0] pt-5">
              {readingPost.content}
            </div>
          </div>
        </div>
      )}

      {/* Layanan Siswa: Aspirasi, Oprec, E-Sertifikat */}
      <section id="layanan" className="py-16 bg-[#231f20] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#ffcb06]">
              Layanan Digital Siswa & Publik
            </h2>
            <p className="text-[#f5eed8]/80 text-sm mt-2">
              Sampaikan aspirasi untuk sekolah, daftar menjadi bagian dari
              pengurus OSIS, atau cek keaslian e-sertifikat kegiatan.
            </p>
          </div>

          {/* Switcher Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <button
              onClick={() => setActivePortalTab("aspirasi")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activePortalTab === "aspirasi"
                  ? "bg-[#bda55a] text-[#231f20]"
                  : "bg-white/10 text-[#f5eed8] hover:bg-white/20"
              }`}
            >
              <MessageSquarePlus className="w-4 h-4" />
              Kotak Aspirasi
            </button>
            <button
              onClick={() => setActivePortalTab("oprec")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activePortalTab === "oprec"
                  ? "bg-[#bda55a] text-[#231f20]"
                  : "bg-white/10 text-[#f5eed8] hover:bg-white/20"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Pendaftaran Oprec OSIS
            </button>
            <button
              onClick={() => setActivePortalTab("sertifikat")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activePortalTab === "sertifikat"
                  ? "bg-[#bda55a] text-[#231f20]"
                  : "bg-white/10 text-[#f5eed8] hover:bg-white/20"
              }`}
            >
              <Award className="w-4 h-4" />
              Cek E-Sertifikat
            </button>
          </div>

          {/* Tab 1: Aspirasi */}
          {activePortalTab === "aspirasi" && (
            <div className="grid lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleSendAspiration}
                className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-white/5 border border-[#bda55a]/30 space-y-4"
              >
                <h3 className="text-lg font-bold text-[#ffcb06]">
                  Kirim Aspirasi / Saran
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#f5eed8]/80 mb-1">
                      Nama (Kosongkan jika Anonim)
                    </label>
                    <input
                      type="text"
                      value={aspName}
                      onChange={(e) => setAspName(e.target.value)}
                      placeholder="Contoh: Anonim"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white focus:outline-none focus:border-[#ffcb06]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#f5eed8]/80 mb-1">
                      Kelas
                    </label>
                    <input
                      type="text"
                      value={aspClass}
                      onChange={(e) => setAspClass(e.target.value)}
                      placeholder="Contoh: XI TJKT 1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white focus:outline-none focus:border-[#ffcb06]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Kategori Aspirasi
                  </label>
                  <select
                    value={aspCategory}
                    onChange={(e) => setAspCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white focus:outline-none focus:border-[#ffcb06]"
                  >
                    <option>Fasilitas Sekolah</option>
                    <option>Event & Lomba</option>
                    <option>Ekstrakurikuler</option>
                    <option>Kebersihan & Lingkungan</option>
                    <option>Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Isi Aspirasi *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={aspMessage}
                    onChange={(e) => setAspMessage(e.target.value)}
                    placeholder="Tuliskan saran, masukan, atau ide kegiatan untuk sekolah..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white focus:outline-none focus:border-[#ffcb06]"
                  />
                </div>
                {aspSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {aspSuccess}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={aspLoading}
                  className="w-full py-3 rounded-xl bg-[#bda55a] hover:bg-[#c8ad62] text-[#231f20] font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {aspLoading ? "Mengirim..." : "Kirim Aspirasi Sekarang"}
                </button>
              </form>

              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-lg font-bold text-[#ffcb06]">
                  Aspirasi Terbaru
                </h3>
                {aspirations.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                      <span>
                        {item.sender_name} ({item.sender_class || "-"}) •{" "}
                        <strong className="text-[#ffcb06]">
                          {item.category}
                        </strong>
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#6d333a] text-white">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-100">{item.message}</p>
                    {item.reply && (
                      <div className="mt-3 p-3 rounded-xl bg-black/40 border-l-2 border-[#ffcb06] text-xs text-slate-200">
                        <strong className="text-[#ffcb06]">
                          Respon OSIS:{" "}
                        </strong>
                        {item.reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Oprec OSIS */}
          {activePortalTab === "oprec" && (
            <form
              onSubmit={handleSendOprec}
              className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-white/5 border border-[#bda55a]/30 space-y-4"
            >
              <h3 className="text-lg font-bold text-[#ffcb06]">
                Formulir Open Recruitment Pengurus OSIS
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecName}
                    onChange={(e) => setOprecName(e.target.value)}
                    placeholder="Nama sesuai absen"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    NIS *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecNis}
                    onChange={(e) => setOprecNis(e.target.value)}
                    placeholder="Nomor Induk Siswa"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Kelas & Jurusan *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecClass}
                    onChange={(e) => setOprecClass(e.target.value)}
                    placeholder="Contoh: X TJKT 1"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Nomor WhatsApp Aktif *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecWa}
                    onChange={(e) => setOprecWa(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Pilihan Sekbid Utama *
                  </label>
                  <select
                    value={oprecChoice1}
                    onChange={(e) => setOprecChoice1(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                  >
                    {SEKBID_LIST.slice(1).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#f5eed8]/80 mb-1">
                    Pilihan Sekbid Cadangan
                  </label>
                  <select
                    value={oprecChoice2}
                    onChange={(e) => setOprecChoice2(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                  >
                    {SEKBID_LIST.slice(1).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#f5eed8]/80 mb-1">
                  Motivasi Bergabung OSIS *
                </label>
                <textarea
                  required
                  rows={3}
                  value={oprecMotivation}
                  onChange={(e) => setOprecMotivation(e.target.value)}
                  placeholder="Ceritakan alasan dan kontribusi yang ingin kamu berikan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white"
                />
              </div>

              {oprecSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {oprecSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={oprecLoading}
                className="w-full py-3 rounded-xl bg-[#bda55a] hover:bg-[#c8ad62] text-[#231f20] font-bold text-sm transition disabled:opacity-50"
              >
                {oprecLoading ? "Mengirim Berkas..." : "Kirim Pendaftaran Oprec"}
              </button>
            </form>
          )}

          {/* Tab 3: Verifikasi E-Sertifikat */}
          {activePortalTab === "sertifikat" && (
            <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white/5 border border-[#bda55a]/30">
              <h3 className="text-lg font-bold text-[#ffcb06] mb-2">
                Validasi Keaslian E-Sertifikat OSIS
              </h3>
              <p className="text-xs text-slate-300 mb-5">
                Masukkan nomor kode yang tertera pada pojok sertifikat panitia
                atau peserta kegiatan (contoh: CERT-OSIS-2026-001).
              </p>

              <form onSubmit={handleVerifyCert} className="flex gap-2">
                <input
                  type="text"
                  value={certQuery}
                  onChange={(e) => setCertQuery(e.target.value)}
                  placeholder="CERT-OSIS-2026-001"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-[#bda55a]/40 text-sm text-white uppercase"
                />
                <button
                  type="submit"
                  disabled={certLoading}
                  className="px-5 py-2.5 rounded-xl bg-[#bda55a] hover:bg-[#c8ad62] text-[#231f20] font-bold text-sm inline-flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  Cek
                </button>
              </form>

              {certSearched && (
                <div className="mt-6">
                  {foundCert ? (
                    <div className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-center gap-4">
                      <img
                        src="/logo-osis.png"
                        alt="Logo OSIS"
                        className="w-14 h-14 rounded-full bg-white p-1 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                          <ShieldCheck className="w-5 h-5" />
                          Sertifikat Terdaftar & Sah
                        </div>
                        <p className="text-base font-bold text-white">
                          {foundCert.recipient_name}
                        </p>
                        <p className="text-xs text-slate-300">
                          Peran: <strong>{foundCert.recipient_role}</strong>
                        </p>
                        <p className="text-xs text-slate-300">
                          Kegiatan: <strong>{foundCert.event_name}</strong>
                        </p>
                        <p className="text-xs text-slate-400">
                          Kode: {foundCert.cert_code} • Terbit:{" "}
                          {foundCert.issued_date}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Kode sertifikat tidak ditemukan dalam arsip database OSIS.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-[#e9dab0] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-slate-600">
          <div className="flex items-start sm:items-center gap-4">
            <img
              src="/logo-osis.png"
              alt="Logo OSIS SMK Negeri 1 Patrol"
              className="w-12 h-12 rounded-full border border-[#e9dab0] p-0.5 bg-white shrink-0"
            />
            <div className="space-y-1">
              <p className="font-bold text-[#231f20] text-sm">
                {SCHOOL_INFO.orgName}
              </p>
              <p className="text-slate-600">{SCHOOL_INFO.address}</p>
              <p>
                Email Resmi:{" "}
                <a
                  href={`mailto:${SCHOOL_INFO.email}`}
                  className="font-semibold text-[#9c8238] hover:underline"
                >
                  {SCHOOL_INFO.email}
                </a>
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-semibold shrink-0 ${
              isSupabaseConfigured
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            {isSupabaseConfigured ? "Database Terhubung" : "Mode Demo Aktif"}
          </div>
        </div>
      </footer>
    </div>
  );
}
