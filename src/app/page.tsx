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
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  SCHOOL_INFO,
  SEKBID_LIST,
  INITIAL_MEMBERS,
  INITIAL_PROKERS,
  INITIAL_ASPIRATIONS,
  INITIAL_CERTIFICATES,
  Member,
  Proker,
  Aspiration,
  Certificate,
} from "@/lib/mock-data";

export default function HomePage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [prokers, setProkers] = useState<Proker[]>(INITIAL_PROKERS);
  const [aspirations, setAspirations] =
    useState<Aspiration[]>(INITIAL_ASPIRATIONS);
  const [certificates, setCertificates] =
    useState<Certificate[]>(INITIAL_CERTIFICATES);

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
    async function loadPublicData() {
      if (!isSupabaseConfigured || !supabase) return;

      const [resMembers, resProkers, resAsp, resCerts] = await Promise.all([
        supabase.from("members").select("*").eq("status", "Aktif"),
        supabase.from("prokers").select("*").order("target_date", { ascending: true }),
        supabase
          .from("aspirations")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(6),
        supabase.from("certificates").select("*"),
      ]);

      if (resMembers.data && resMembers.data.length > 0) {
        setMembers(resMembers.data as Member[]);
      }
      if (resProkers.data && resProkers.data.length > 0) {
        setProkers(resProkers.data as Proker[]);
      }
      if (resAsp.data && resAsp.data.length > 0) {
        setAspirations(resAsp.data as Aspiration[]);
      }
      if (resCerts.data && resCerts.data.length > 0) {
        setCertificates(resCerts.data as Certificate[]);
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

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("aspirations")
        .insert([payload])
        .select()
        .single();

      if (!error && data) {
        setAspirations((prev) => [data as Aspiration, ...prev]);
      } else {
        setAspirations((prev) => [
          {
            id: `local-${Date.now()}`,
            ...payload,
            created_at: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
      }
    } else {
      setAspirations((prev) => [
        {
          id: `local-${Date.now()}`,
          ...payload,
          created_at: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
    }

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
      status: "Seleksi Berkas",
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from("oprec_applications").insert([payload]);
    }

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

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("certificates")
        .select("*")
        .ilike("cert_code", code)
        .maybeSingle();

      if (data) {
        setFoundCert(data as Certificate);
        setCertLoading(false);
        return;
      }
    }

    const localMatch = certificates.find(
      (c) => c.cert_code.toUpperCase() === code
    );
    setFoundCert(localMatch || null);
    setCertLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Glass Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-bold shadow-sm">
              OS
            </div>
            <div>
              <p className="font-bold text-slate-900 leading-tight text-sm sm:text-base">
                SIM-OSIS SMKN 1 Patrol
              </p>
              <p className="text-xs text-slate-500">
                {SCHOOL_INFO.cabinetName} • {SCHOOL_INFO.activePeriod}
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#profil" className="hover:text-blue-600 transition">
              Profil & Visi
            </a>
            <a href="#pengurus" className="hover:text-blue-600 transition">
              Pengurus
            </a>
            <a href="#proker" className="hover:text-blue-600 transition">
              Program Kerja
            </a>
            <a href="#layanan" className="hover:text-blue-600 transition">
              Layanan Siswa
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
          >
            Dashboard Pengurus
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/90 via-white to-slate-50 pt-14 pb-20 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 text-blue-700 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Portal Resmi Organisasi Siswa Intra Sekolah •{" "}
              {SCHOOL_INFO.schoolName}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Sistem Informasi Manajemen{" "}
              <span className="text-blue-600">OSIS SMK Negeri 1 Patrol</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              Pusat transparansi program kerja, kesekretariatan digital,
              keuangan kas organisasi, kotak aspirasi siswa, pendaftaran pengurus
              baru, dan validasi e-sertifikat kegiatan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#layanan"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition"
              >
                <MessageSquarePlus className="w-4 h-4" />
                Kirim Aspirasi / Daftar Oprec
              </a>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 font-semibold text-sm transition"
              >
                Masuk Ruang Kerja Pengurus
              </Link>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Periode Aktif</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {SCHOOL_INFO.activePeriod}
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                {SCHOOL_INFO.cabinetName}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Pengurus Aktif</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {members.filter((m) => m.status === "Aktif").length} Pengurus
              </p>
              <p className="text-xs text-slate-500 mt-0.5">BPH & Sekbid 1–10</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Program Kerja</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {prokers.length} Agenda
              </p>
              <p className="text-xs text-emerald-600 mt-0.5">
                Terpantau transparan
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Aspirasi Masuk
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {aspirations.length} Pesan
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Terbuka untuk seluruh siswa
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section id="profil" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 p-7 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-4">
              <Building2 className="w-3.5 h-3.5" />
              Visi Kepengurusan
            </div>
            <h2 className="text-2xl font-bold mb-3">{SCHOOL_INFO.cabinetName}</h2>
            <p className="text-blue-50 leading-relaxed text-sm sm:text-base">
              &ldquo;{SCHOOL_INFO.vision}&rdquo;
            </p>
          </div>

          <div className="lg:col-span-7 p-7 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              Misi Utama OSIS {SCHOOL_INFO.schoolName}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {SCHOOL_INFO.missions.map((mission, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex gap-3"
                >
                  <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">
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
        className="py-14 bg-white border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                Struktur Pengurus Aktif
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Susunan BPH dan Koordinator Seksi Bidang periode{" "}
                {SCHOOL_INFO.activePeriod}.
              </p>
            </div>
            <select
              value={selectedSekbid}
              onChange={(e) => setSelectedSekbid(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:shadow-sm transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                      {member.role}
                    </span>
                    <h3 className="mt-2 font-bold text-slate-900 text-base">
                      {member.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kelas {member.class_name}
                    </p>
                  </div>
                </div>
                <p className="mt-3 pt-3 border-t border-slate-200/70 text-xs text-slate-600">
                  {member.sekbid}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Program Kerja Publik */}
      <section id="proker" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            Agenda & Program Kerja OSIS
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Daftar kegiatan siswa yang telah terlaksana, sedang berjalan, dan
            direncanakan.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {prokers.map((proker) => (
            <div
              key={proker.id}
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-medium text-slate-500">
                    Target: {proker.target_date}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      proker.status === "Selesai"
                        ? "bg-emerald-100 text-emerald-700"
                        : proker.status === "Berjalan"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {proker.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {proker.title}
                </h3>
                <p className="text-xs font-medium text-blue-600 mt-1">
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

      {/* Layanan Siswa: Aspirasi, Oprec, E-Sertifikat */}
      <section
        id="layanan"
        className="py-16 bg-slate-900 text-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Layanan Digital Siswa & Publik
            </h2>
            <p className="text-slate-300 text-sm mt-2">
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
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <MessageSquarePlus className="w-4 h-4" />
              Kotak Aspirasi
            </button>
            <button
              onClick={() => setActivePortalTab("oprec")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activePortalTab === "oprec"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Pendaftaran Oprec OSIS
            </button>
            <button
              onClick={() => setActivePortalTab("sertifikat")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                activePortalTab === "sertifikat"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
                className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-slate-800/90 border border-slate-700 space-y-4"
              >
                <h3 className="text-lg font-bold">Kirim Aspirasi / Saran</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Nama (Kosongkan jika Anonim)
                    </label>
                    <input
                      type="text"
                      value={aspName}
                      onChange={(e) => setAspName(e.target.value)}
                      placeholder="Contoh: Anonim"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Kelas
                    </label>
                    <input
                      type="text"
                      value={aspClass}
                      onChange={(e) => setAspClass(e.target.value)}
                      placeholder="Contoh: XI TJKT 1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Kategori Aspirasi
                  </label>
                  <select
                    value={aspCategory}
                    onChange={(e) => setAspCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option>Fasilitas Sekolah</option>
                    <option>Event & Lomba</option>
                    <option>Ekstrakurikuler</option>
                    <option>Kebersihan & Lingkungan</option>
                    <option>Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Isi Aspirasi *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={aspMessage}
                    onChange={(e) => setAspMessage(e.target.value)}
                    placeholder="Tuliskan saran, masukan, atau ide kegiatan untuk sekolah..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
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
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {aspLoading ? "Mengirim..." : "Kirim Aspirasi Sekarang"}
                </button>
              </form>

              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-lg font-bold">Aspirasi Terbaru</h3>
                {aspirations.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-slate-800/70 border border-slate-700/80"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span>
                        {item.sender_name} ({item.sender_class || "-"}) •{" "}
                        <strong className="text-blue-400">
                          {item.category}
                        </strong>
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-700 text-slate-200">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">{item.message}</p>
                    {item.reply && (
                      <div className="mt-3 p-3 rounded-xl bg-slate-900/90 border-l-2 border-blue-500 text-xs text-slate-300">
                        <strong className="text-blue-400">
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
              className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-800/90 border border-slate-700 space-y-4"
            >
              <h3 className="text-lg font-bold">
                Formulir Open Recruitment Pengurus OSIS
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecName}
                    onChange={(e) => setOprecName(e.target.value)}
                    placeholder="Nama sesuai absen"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    NIS *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecNis}
                    onChange={(e) => setOprecNis(e.target.value)}
                    placeholder="Nomor Induk Siswa"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Kelas & Jurusan *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecClass}
                    onChange={(e) => setOprecClass(e.target.value)}
                    placeholder="Contoh: X TJKT 1"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Nomor WhatsApp Aktif *
                  </label>
                  <input
                    required
                    type="text"
                    value={oprecWa}
                    onChange={(e) => setOprecWa(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Pilihan Sekbid Utama *
                  </label>
                  <select
                    value={oprecChoice1}
                    onChange={(e) => setOprecChoice1(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                  >
                    {SEKBID_LIST.slice(1).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Pilihan Sekbid Cadangan
                  </label>
                  <select
                    value={oprecChoice2}
                    onChange={(e) => setOprecChoice2(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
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
                <label className="block text-xs text-slate-300 mb-1">
                  Motivasi Bergabung OSIS *
                </label>
                <textarea
                  required
                  rows={3}
                  value={oprecMotivation}
                  onChange={(e) => setOprecMotivation(e.target.value)}
                  placeholder="Ceritakan alasan dan kontribusi yang ingin kamu berikan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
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
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold text-sm transition disabled:opacity-50"
              >
                {oprecLoading ? "Mengirim Berkas..." : "Kirim Pendaftaran Oprec"}
              </button>
            </form>
          )}

          {/* Tab 3: Verifikasi E-Sertifikat */}
          {activePortalTab === "sertifikat" && (
            <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-800/90 border border-slate-700">
              <h3 className="text-lg font-bold mb-2">
                Validasi Keaslian E-Sertifikat OSIS
              </h3>
              <p className="text-xs text-slate-400 mb-5">
                Masukkan nomor kode yang tertera pada pojok sertifikat panitia
                atau peserta kegiatan (contoh: CERT-OSIS-2026-001).
              </p>

              <form onSubmit={handleVerifyCert} className="flex gap-2">
                <input
                  type="text"
                  value={certQuery}
                  onChange={(e) => setCertQuery(e.target.value)}
                  placeholder="CERT-OSIS-2026-001"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white uppercase"
                />
                <button
                  type="submit"
                  disabled={certLoading}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold text-sm inline-flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  Cek
                </button>
              </form>

              {certSearched && (
                <div className="mt-6">
                  {foundCert ? (
                    <div className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 space-y-2">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                        <ShieldCheck className="w-5 h-5" />
                        Sertifikat Terdaftar & Sah
                      </div>
                      <p className="text-base font-bold text-white pt-1">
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
      <footer className="mt-auto bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <p className="font-semibold text-slate-700">
              {SCHOOL_INFO.orgName} • {SCHOOL_INFO.address}
            </p>
            <p className="mt-0.5">
              Sistem Informasi Manajemen Organisasi Siswa Intra Sekolah
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-semibold ${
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
