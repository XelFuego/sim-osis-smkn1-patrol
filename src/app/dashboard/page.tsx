"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Wallet,
  MessageSquare,
  Users,
  ArrowLeft,
  Plus,
  Download,
  CheckCircle2,
  Database,
  Shield,
  Award,
  Phone,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  SCHOOL_INFO,
  SEKBID_LIST,
  INITIAL_PERIODS,
  INITIAL_MEMBERS,
  INITIAL_PROKERS,
  INITIAL_LETTERS,
  INITIAL_TRANSACTIONS,
  INITIAL_ASPIRATIONS,
  INITIAL_OPREC,
  INITIAL_CERTIFICATES,
  INITIAL_VENDORS,
  Period,
  Member,
  Proker,
  Letter,
  Transaction,
  Aspiration,
  OprecApplication,
  Certificate,
  Vendor,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "proker" | "surat" | "keuangan" | "layanan" | "pengurus"
  >("overview");
  const [currentRole, setCurrentRole] = useState<string>("Sekretaris Umum");
  const [periods] = useState<Period[]>(INITIAL_PERIODS);
  const [selectedPeriodId, setSelectedPeriodId] =
    useState<string>("period-2026");

  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [prokers, setProkers] = useState<Proker[]>(INITIAL_PROKERS);
  const [letters, setLetters] = useState<Letter[]>(INITIAL_LETTERS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [aspirations, setAspirations] =
    useState<Aspiration[]>(INITIAL_ASPIRATIONS);
  const [oprecList, setOprecList] =
    useState<OprecApplication[]>(INITIAL_OPREC);
  const [certificates, setCertificates] =
    useState<Certificate[]>(INITIAL_CERTIFICATES);
  const [vendors] = useState<Vendor[]>(INITIAL_VENDORS);

  // Form states
  const [newProkerTitle, setNewProkerTitle] = useState("");
  const [newProkerSekbid, setNewProkerSekbid] = useState(SEKBID_LIST[1]);
  const [newProkerDate, setNewProkerDate] = useState("2027-02-10");
  const [newProkerBudget, setNewProkerBudget] = useState("1500000");

  const [newLetterSubject, setNewLetterSubject] = useState("");
  const [newLetterTarget, setNewLetterTarget] = useState("");
  const [newLetterType, setNewLetterType] = useState<
    "Surat Keluar" | "Surat Masuk"
  >("Surat Keluar");

  const [newTxType, setNewTxType] = useState<"income" | "expense">("expense");
  const [newTxProker, setNewTxProker] = useState("PORAK Ganjil");
  const [newTxDesc, setNewTxDesc] = useState("");
  const [newTxAmount, setNewTxAmount] = useState("");
  const [newTxReceipt, setNewTxReceipt] = useState(true);

  const [newCertCode, setNewCertCode] = useState("CERT-OSIS-2026-003");
  const [newCertName, setNewCertName] = useState("");
  const [newCertRole, setNewCertRole] = useState("Panitia Kegiatan");
  const [newCertEvent, setNewCertEvent] = useState("PORAK Semester Ganjil 2026");

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    async function syncFromSupabase() {
      if (!isSupabaseConfigured || !supabase) return;

      const [resAsp, resOprec, resCerts] = await Promise.all([
        supabase
          .from("aspirations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("oprec_applications")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("certificates")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (resAsp.data && resAsp.data.length > 0) {
        setAspirations(resAsp.data as Aspiration[]);
      }
      if (resOprec.data && resOprec.data.length > 0) {
        setOprecList(resOprec.data as OprecApplication[]);
      }
      if (resCerts.data && resCerts.data.length > 0) {
        setCertificates(resCerts.data as Certificate[]);
      }
    }

    syncFromSupabase();
  }, []);

  const filteredMembers = members.filter(
    (m) => m.period_id === selectedPeriodId
  );
  const filteredProkers = prokers.filter(
    (p) => p.period_id === selectedPeriodId
  );
  const filteredLetters = letters.filter(
    (l) => l.period_id === selectedPeriodId
  );
  const filteredTx = transactions.filter(
    (t) => t.period_id === selectedPeriodId
  );

  const totalIncome = filteredTx
    .filter((t) => t.type === "income")
    .reduce((acc, cur) => acc + Number(cur.amount), 0);
  const totalExpense = filteredTx
    .filter((t) => t.type === "expense")
    .reduce((acc, cur) => acc + Number(cur.amount), 0);
  const balance = totalIncome - totalExpense;

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);

  const handleAddProker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProkerTitle.trim()) return;
    const item: Proker = {
      id: `p-${Date.now()}`,
      period_id: selectedPeriodId,
      title: newProkerTitle.trim(),
      sekbid: newProkerSekbid,
      description: "Program kerja usulan pengurus periode aktif.",
      target_date: newProkerDate,
      budget_plan: Number(newProkerBudget) || 0,
      status: "Perencanaan",
      proposal_status: "Menunggu ACC",
      lpj_status: "Belum",
    };
    setProkers((prev) => [item, ...prev]);
    setNewProkerTitle("");
  };

  const handleApproveProposal = (id: string) => {
    setProkers((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, proposal_status: "Disetujui" } : p
      )
    );
  };

  const handleAddLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLetterSubject.trim() || !newLetterTarget.trim()) return;
    const nextNum = String(filteredLetters.length + 1).padStart(3, "0");
    const autoNumber = `${nextNum}/OSIS-SMKN1PTR/XII/2026`;
    const item: Letter = {
      id: `l-${Date.now()}`,
      period_id: selectedPeriodId,
      letter_number: autoNumber,
      type: newLetterType,
      subject: newLetterSubject.trim(),
      recipient_or_sender: newLetterTarget.trim(),
      letter_date: new Date().toISOString().slice(0, 10),
      status: newLetterType === "Surat Keluar" ? "Terkirim" : "Diarsipkan",
    };
    setLetters((prev) => [item, ...prev]);
    setNewLetterSubject("");
    setNewLetterTarget("");
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxDesc.trim() || !newTxAmount) return;
    const item: Transaction = {
      id: `t-${Date.now()}`,
      period_id: selectedPeriodId,
      date: new Date().toISOString().slice(0, 10),
      type: newTxType,
      proker: newTxProker,
      description: newTxDesc.trim(),
      amount: Number(newTxAmount) || 0,
      has_receipt: newTxReceipt,
    };
    setTransactions((prev) => [item, ...prev]);
    setNewTxDesc("");
    setNewTxAmount("");
  };

  const handleExportCSV = () => {
    const header = "Tanggal,Jenis,Proker,Keterangan,Nominal,Nota\n";
    const rows = filteredTx
      .map(
        (t) =>
          `${t.date},${t.type === "income" ? "Pemasukan" : "Pengeluaran"},"${t.proker}","${t.description}",${t.amount},${t.has_receipt ? "Ada" : "Belum"}`
      )
      .join("\n");
    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Keuangan_OSIS_SMKN1Patrol_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
  };

  const handleReplyAspiration = async (id: string) => {
    const text = replyDrafts[id];
    if (!text || !text.trim()) return;

    setAspirations((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: "Ditanggapi", reply: text.trim() }
          : a
      )
    );

    if (isSupabaseConfigured && supabase && !id.startsWith("a-")) {
      await supabase
        .from("aspirations")
        .update({ status: "Ditanggapi", reply: text.trim() })
        .eq("id", id);
    }
  };

  const handleCreateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCertCode.trim() || !newCertName.trim()) return;

    const payload = {
      cert_code: newCertCode.trim().toUpperCase(),
      recipient_name: newCertName.trim(),
      recipient_role: newCertRole.trim(),
      event_name: newCertEvent.trim(),
      issued_date: new Date().toISOString().slice(0, 10),
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("certificates")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setCertificates((prev) => [data as Certificate, ...prev]);
      } else {
        setCertificates((prev) => [
          { id: `c-${Date.now()}`, ...payload },
          ...prev,
        ]);
      }
    } else {
      setCertificates((prev) => [
        { id: `c-${Date.now()}`, ...payload },
        ...prev,
      ]);
    }

    setNewCertName("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition"
              title="Kembali ke Beranda"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-slate-900 text-sm sm:text-base">
                Dashboard Pengurus • {SCHOOL_INFO.orgName}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Manajemen Kesekretariatan, Proker, Kas, dan Arsip Sertijab
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <select
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
            >
              {periods.map((per) => (
                <option key={per.id} value={per.id}>
                  Periode {per.name}
                </option>
              ))}
            </select>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                className="bg-transparent focus:outline-none"
              >
                <option>Ketua OSIS</option>
                <option>Sekretaris Umum</option>
                <option>Bendahara Umum</option>
                <option>Pembina OSIS</option>
              </select>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto border-t border-slate-100">
          {[
            { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
            { id: "proker", label: "Program Kerja", icon: FolderKanban },
            { id: "surat", label: "Kesekretariatan", icon: FileText },
            { id: "keuangan", label: "Keuangan Kas", icon: Wallet },
            { id: "layanan", label: "Aspirasi & Oprec", icon: MessageSquare },
            { id: "pengurus", label: "Pengurus & Vendor", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  active
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Saldo Kas OSIS
                </p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                  {formatRupiah(balance)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Masuk {formatRupiah(totalIncome)}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Program Kerja
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {filteredProkers.length} Proker
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  {
                    filteredProkers.filter(
                      (p) => p.proposal_status === "Disetujui"
                    ).length
                  }{" "}
                  Proposal Disetujui
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Arsip Surat
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {filteredLetters.length} Dokumen
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Penomoran otomatis aktif
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Aspirasi & Oprec
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {aspirations.length + oprecList.length} Data
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {aspirations.length} Aspirasi • {oprecList.length} Pendaftar
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-slate-900">
                  Status Integrasi Backend Supabase
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Login aktif sebagai <strong>{currentRole}</strong>. Seluruh
                  data aspirasi, oprec, dan sertifikat terhubung langsung ke
                  cloud database.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold ${
                  isSupabaseConfigured
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                <Database className="w-4 h-4" />
                {isSupabaseConfigured
                  ? "Database Terhubung"
                  : "Mode Demo Lokal"}
              </span>
            </div>
          </div>
        )}

        {/* TAB 2: PROKER */}
        {activeTab === "proker" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddProker}
              className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="font-bold text-slate-900">Tambah Program Kerja</h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nama Kegiatan *
                </label>
                <input
                  required
                  type="text"
                  value={newProkerTitle}
                  onChange={(e) => setNewProkerTitle(e.target.value)}
                  placeholder="Contoh: Peringatan Isra Mi'raj"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Penanggung Jawab Sekbid
                </label>
                <select
                  value={newProkerSekbid}
                  onChange={(e) => setNewProkerSekbid(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  {SEKBID_LIST.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Target Tanggal
                  </label>
                  <input
                    type="date"
                    value={newProkerDate}
                    onChange={(e) => setNewProkerDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    RAB (Rp)
                  </label>
                  <input
                    type="number"
                    value={newProkerBudget}
                    onChange={(e) => setNewProkerBudget(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Simpan Program Kerja
              </button>
            </form>

            <div className="lg:col-span-8 space-y-4">
              {filteredProkers.map((p) => (
                <div
                  key={p.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold">
                        {p.status}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          p.proposal_status === "Disetujui"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        Proposal: {p.proposal_status}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{p.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {p.sekbid} • Target: {p.target_date} • RAB:{" "}
                      {formatRupiah(p.budget_plan)}
                    </p>
                  </div>

                  {p.proposal_status !== "Disetujui" && (
                    <button
                      onClick={() => handleApproveProposal(p.id)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                    >
                      ACC Proposal
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SURAT */}
        {activeTab === "surat" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddLetter}
              className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h2 className="font-bold text-slate-900">
                Agenda & Nomor Surat Otomatis
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Jenis Surat
                </label>
                <select
                  value={newLetterType}
                  onChange={(e) =>
                    setNewLetterType(
                      e.target.value as "Surat Keluar" | "Surat Masuk"
                    )
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="Surat Keluar">Surat Keluar</option>
                  <option value="Surat Masuk">Surat Masuk</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Perihal Surat *
                </label>
                <input
                  required
                  type="text"
                  value={newLetterSubject}
                  onChange={(e) => setNewLetterSubject(e.target.value)}
                  placeholder="Contoh: Permohonan Dispensasi Panitia"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tujuan / Pengirim *
                </label>
                <input
                  required
                  type="text"
                  value={newLetterTarget}
                  onChange={(e) => setNewLetterTarget(e.target.value)}
                  placeholder="Contoh: Waka Kesiswaan / Guru Mapel"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Terbitkan & Simpan Arsip
              </button>
            </form>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Nomor Surat</th>
                      <th className="px-4 py-3">Perihal</th>
                      <th className="px-4 py-3">Tujuan/Pengirim</th>
                      <th className="px-4 py-3">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLetters.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                          {l.letter_number}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {l.subject}
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {l.recipient_or_sender}
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">
                          {l.letter_date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: KEUANGAN */}
        {activeTab === "keuangan" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-4">
                <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  Pemasukan:{" "}
                  <strong className="text-emerald-700">
                    {formatRupiah(totalIncome)}
                  </strong>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                  Pengeluaran:{" "}
                  <strong className="text-rose-700">
                    {formatRupiah(totalExpense)}
                  </strong>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                  Saldo Akhir:{" "}
                  <strong className="text-blue-700">
                    {formatRupiah(balance)}
                  </strong>
                </div>
              </div>

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                Export Laporan CSV
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddTransaction}
                className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 h-fit"
              >
                <h2 className="font-bold text-slate-900">Catat Transaksi Kas</h2>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Jenis Transaksi
                  </label>
                  <select
                    value={newTxType}
                    onChange={(e) =>
                      setNewTxType(e.target.value as "income" | "expense")
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="expense">Pengeluaran (-)</option>
                    <option value="income">Pemasukan (+)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Pos Kegiatan / Proker
                  </label>
                  <input
                    type="text"
                    value={newTxProker}
                    onChange={(e) => setNewTxProker(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Keterangan *
                  </label>
                  <input
                    required
                    type="text"
                    value={newTxDesc}
                    onChange={(e) => setNewTxDesc(e.target.value)}
                    placeholder="Contoh: Cetak Proposal & Jilid"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nominal (Rp) *
                  </label>
                  <input
                    required
                    type="number"
                    value={newTxAmount}
                    onChange={(e) => setNewTxAmount(e.target.value)}
                    placeholder="50000"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={newTxReceipt}
                    onChange={(e) => setNewTxReceipt(e.target.checked)}
                  />
                  Nota / Kwitansi fisik sudah diarsipkan
                </label>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  Simpan Transaksi
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Proker</th>
                        <th className="px-4 py-3">Keterangan</th>
                        <th className="px-4 py-3">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTx.map((t) => (
                        <tr key={t.id}>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {t.date}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                            {t.proker}
                          </td>
                          <td className="px-4 py-3 text-slate-800">
                            {t.description}
                          </td>
                          <td
                            className={`px-4 py-3 font-bold text-xs ${
                              t.type === "income"
                                ? "text-emerald-600"
                                : "text-rose-600"
                            }`}
                          >
                            {t.type === "income" ? "+" : "-"}{" "}
                            {formatRupiah(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ASPIRASI, OPREC & E-SERTIFIKAT */}
        {activeTab === "layanan" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-bold text-slate-900">
                Kotak Aspirasi Masuk ({aspirations.length})
              </h2>
              {aspirations.map((a) => (
                <div
                  key={a.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      {a.sender_name} ({a.sender_class || "-"}) • {a.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                      {a.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{a.message}</p>
                  {a.reply ? (
                    <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs">
                      <strong>Tanggapan OSIS:</strong> {a.reply}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[a.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts({
                            ...replyDrafts,
                            [a.id]: e.target.value,
                          })
                        }
                        placeholder="Tulis balasan resmi pengurus..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        onClick={() => handleReplyAspiration(a.id)}
                        className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                      >
                        Balas
                      </button>
                    </div>
                  )}
                </div>
              ))}

              <h2 className="font-bold text-slate-900 pt-4">
                Pendaftar Oprec OSIS ({oprecList.length})
              </h2>
              {oprecList.map((o) => (
                <div
                  key={o.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm">
                      {o.full_name} ({o.class_name})
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                      {o.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    NIS: {o.nis} • WA: {o.whatsapp}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Pilihan 1: {o.sekbid_choice_1}
                  </p>
                  <p className="text-xs text-slate-600 mt-2 italic">
                    &ldquo;{o.motivation}&rdquo;
                  </p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <form
                onSubmit={handleCreateCertificate}
                className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3"
              >
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  Terbitkan Kode E-Sertifikat
                </h2>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    Kode Sertifikat *
                  </label>
                  <input
                    required
                    type="text"
                    value={newCertCode}
                    onChange={(e) => setNewCertCode(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    Nama Penerima *
                  </label>
                  <input
                    required
                    type="text"
                    value={newCertName}
                    onChange={(e) => setNewCertName(e.target.value)}
                    placeholder="Nama lengkap siswa"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    Peran / Jabatan
                  </label>
                  <input
                    type="text"
                    value={newCertRole}
                    onChange={(e) => setNewCertRole(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    Nama Kegiatan
                  </label>
                  <input
                    type="text"
                    value={newCertEvent}
                    onChange={(e) => setNewCertEvent(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  Daftarkan E-Sertifikat
                </button>
              </form>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">
                  Sertifikat Terdaftar ({certificates.length})
                </h3>
                {certificates.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-800">
                        {c.recipient_name}
                      </p>
                      <p className="text-slate-500">{c.cert_code}</p>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PENGURUS & VENDOR */}
        {activeTab === "pengurus" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 font-bold text-slate-900 text-sm">
                Data Pengurus Periode Terpilih ({filteredMembers.length})
              </div>
              <div className="divide-y divide-slate-100">
                {filteredMembers.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">
                        {m.name}
                      </p>
                      <p className="text-slate-500">
                        {m.role} • {m.class_name}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700">
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-bold text-slate-900 text-sm">
                Database Vendor & Rekanan Kegiatan
              </h2>
              {vendors.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm"
                >
                  <span className="text-xs font-semibold text-blue-600">
                    {v.category}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm mt-0.5">
                    {v.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{v.notes}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <Phone className="w-3.5 h-3.5" />
                    {v.contact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
