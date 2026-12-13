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
  Lock,
  LogOut,
  UserCog,
  Newspaper,
  Building2,
  Trash2,
  Copy,
  Eye,
  KeyRound,
  AlertTriangle,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  SCHOOL_INFO,
  SEKBID_LIST,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  INITIAL_STAFF_ACCOUNTS,
  INITIAL_PERIODS,
  INITIAL_MEMBERS,
  INITIAL_PROKERS,
  INITIAL_LETTERS,
  INITIAL_TRANSACTIONS,
  INITIAL_ASPIRATIONS,
  INITIAL_OPREC,
  INITIAL_CERTIFICATES,
  INITIAL_VENDORS,
  INITIAL_BLOG_POSTS,
  StaffRole,
  StaffAccount,
  Period,
  Member,
  Proker,
  Letter,
  Transaction,
  Aspiration,
  OprecApplication,
  Certificate,
  Vendor,
  BlogPost,
} from "@/lib/mock-data";

const SESSION_STORAGE_KEY = "sim_osis_staff_session_v2";

export default function DashboardPage() {
  // Auth Session State
  const [currentUser, setCurrentUser] = useState<StaffAccount | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation & Period State
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "profil"
    | "pengurus"
    | "proker"
    | "surat"
    | "keuangan"
    | "blog"
    | "layanan"
    | "akun"
  >("overview");

  const [periods, setPeriods] = useState<Period[]>(INITIAL_PERIODS);
  const [selectedPeriodId, setSelectedPeriodId] =
    useState<string>("period-2026");

  // Data States
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(
    INITIAL_STAFF_ACCOUNTS
  );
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
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);

  const [toastMsg, setToastMsg] = useState("");

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  // Cabinet & Vision/Mission Form (Ketua & Sekretaris)
  const activePeriodObj =
    periods.find((p) => p.id === selectedPeriodId) || periods[0];
  const [editPeriodName, setEditPeriodName] = useState(activePeriodObj.name);
  const [editCabinetName, setEditCabinetName] = useState(
    activePeriodObj.cabinet_name
  );
  const [editTagline, setEditTagline] = useState(
    activePeriodObj.tagline || SCHOOL_INFO.tagline
  );
  const [editVision, setEditVision] = useState(
    activePeriodObj.vision || SCHOOL_INFO.vision
  );
  const [editMissionsText, setEditMissionsText] = useState(
    (activePeriodObj.missions || SCHOOL_INFO.missions).join("\n")
  );

  useEffect(() => {
    if (activePeriodObj) {
      setEditPeriodName(activePeriodObj.name);
      setEditCabinetName(activePeriodObj.cabinet_name);
      setEditTagline(activePeriodObj.tagline || SCHOOL_INFO.tagline);
      setEditVision(activePeriodObj.vision || SCHOOL_INFO.vision);
      setEditMissionsText(
        (activePeriodObj.missions || SCHOOL_INFO.missions).join("\n")
      );
    }
  }, [selectedPeriodId, periods]);

  // Member Form (Ketua & Sekretaris)
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberNis, setNewMemberNis] = useState("");
  const [newMemberClass, setNewMemberClass] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("");
  const [newMemberSekbid, setNewMemberSekbid] = useState(SEKBID_LIST[0]);
  const [newMemberPhone, setNewMemberPhone] = useState("");

  // Vendor Form (Bendahara)
  const [newVendorName, setNewVendorName] = useState("");
  const [newVendorCategory, setNewVendorCategory] = useState(
    "Percetakan & Spanduk"
  );
  const [newVendorContact, setNewVendorContact] = useState("");
  const [newVendorNotes, setNewVendorNotes] = useState("");

  // Proker Form (Ketua & Sekretaris)
  const [newProkerTitle, setNewProkerTitle] = useState("");
  const [newProkerSekbid, setNewProkerSekbid] = useState(SEKBID_LIST[1]);
  const [newProkerDesc, setNewProkerDesc] = useState("");
  const [newProkerDate, setNewProkerDate] = useState("2027-02-10");
  const [newProkerBudget, setNewProkerBudget] = useState("1500000");
  const [pembinaNotes, setPembinaNotes] = useState<Record<string, string>>({});

  // Letter Form (Sekretaris)
  const [newLetterSubject, setNewLetterSubject] = useState("");
  const [newLetterTarget, setNewLetterTarget] = useState("");
  const [newLetterType, setNewLetterType] = useState<
    "Surat Keluar" | "Surat Masuk"
  >("Surat Keluar");

  // Finance Form (Bendahara)
  const [newTxType, setNewTxType] = useState<"income" | "expense">("expense");
  const [newTxProker, setNewTxProker] = useState("PORAK Ganjil");
  const [newTxDesc, setNewTxDesc] = useState("");
  const [newTxAmount, setNewTxAmount] = useState("");
  const [newTxReceipt, setNewTxReceipt] = useState(true);

  // Blog Form (Ketua, Sekretaris, Pembina, Admin)
  const [newBlogTitle, setNewBlogTitle] = useState("");
  const [newBlogCategory, setNewBlogCategory] = useState("Berita Kegiatan");
  const [newBlogExcerpt, setNewBlogExcerpt] = useState("");
  const [newBlogContent, setNewBlogContent] = useState("");

  // Certificate Form (Sekretaris)
  const [newCertCode, setNewCertCode] = useState("CERT-OSIS-2026-003");
  const [newCertName, setNewCertName] = useState("");
  const [newCertRole, setNewCertRole] = useState("Panitia Kegiatan");
  const [newCertEvent, setNewCertEvent] = useState("PORAK Semester Ganjil 2026");

  // Staff Account Form (Admin Web)
  const [newAccFullName, setNewAccFullName] = useState("");
  const [newAccPosition, setNewAccPosition] = useState("");
  const [newAccRole, setNewAccRole] = useState<StaffRole>("ketua");
  const [newAccUsername, setNewAccUsername] = useState("");
  const [newAccPassword, setNewAccPassword] = useState("");

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Restore saved session & sync database
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StaffAccount;
        if (parsed && parsed.username && parsed.role) {
          setCurrentUser(parsed);
        }
      }
    } catch {
      // ignore invalid storage
    }
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    async function syncAllFromSupabase() {
      if (!isSupabaseConfigured || !supabase) return;

      const [
        resAccounts,
        resPeriods,
        resMembers,
        resProkers,
        resLetters,
        resTx,
        resAsp,
        resOprec,
        resCerts,
        resVendors,
        resBlogs,
      ] = await Promise.all([
        supabase
          .from("staff_accounts")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("periods")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("members")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("prokers")
          .select("*")
          .order("target_date", { ascending: true }),
        supabase
          .from("letters")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("transactions")
          .select("*")
          .order("date", { ascending: false }),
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
        supabase
          .from("vendors")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("blog_posts")
          .select("*")
          .order("published_date", { ascending: false }),
      ]);

      if (resAccounts.data && resAccounts.data.length > 0) {
        setStaffAccounts(resAccounts.data as StaffAccount[]);
      }
      if (resPeriods.data && resPeriods.data.length > 0) {
        const mapped = (resPeriods.data as Period[]).map((p, idx) => ({
          ...p,
          missions:
            Array.isArray(p.missions) && p.missions.length > 0
              ? p.missions
              : INITIAL_PERIODS[idx]?.missions || SCHOOL_INFO.missions,
        }));
        setPeriods(mapped);
        const active = mapped.find((p) => p.is_active) || mapped[0];
        if (active) setSelectedPeriodId(active.id);
      }
      if (resMembers.data && resMembers.data.length > 0) {
        setMembers(resMembers.data as Member[]);
      }
      if (resProkers.data && resProkers.data.length > 0) {
        setProkers(resProkers.data as Proker[]);
      }
      if (resLetters.data && resLetters.data.length > 0) {
        setLetters(resLetters.data as Letter[]);
      }
      if (resTx.data && resTx.data.length > 0) {
        setTransactions(resTx.data as Transaction[]);
      }
      if (resAsp.data && resAsp.data.length > 0) {
        setAspirations(resAsp.data as Aspiration[]);
      }
      if (resOprec.data && resOprec.data.length > 0) {
        setOprecList(resOprec.data as OprecApplication[]);
      }
      if (resCerts.data && resCerts.data.length > 0) {
        setCertificates(resCerts.data as Certificate[]);
      }
      if (resVendors.data && resVendors.data.length > 0) {
        setVendors(resVendors.data as Vendor[]);
      }
      if (resBlogs.data && resBlogs.data.length > 0) {
        setBlogPosts(resBlogs.data as BlogPost[]);
      }
    }

    syncAllFromSupabase();
  }, []);

  // Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    const uname = loginUsername.trim().toLowerCase();
    const pwd = loginPassword.trim();

    if (!uname || !pwd) {
      setLoginError("Masukkan username dan password akun pengurus.");
      setLoginLoading(false);
      return;
    }

    // Check Supabase first if configured
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("staff_accounts")
        .select("*")
        .ilike("username", uname)
        .maybeSingle();

      if (data) {
        const acc = data as StaffAccount;
        if (!acc.is_active) {
          setLoginError(
            "Akun ini telah dinonaktifkan oleh Admin Website. Hubungi Admin OSIS."
          );
          setLoginLoading(false);
          return;
        }
        if (acc.password === pwd) {
          const safeSession = { ...acc };
          delete safeSession.password;
          setCurrentUser(safeSession);
          localStorage.setItem(
            SESSION_STORAGE_KEY,
            JSON.stringify(safeSession)
          );
          setLoginLoading(false);
          return;
        } else {
          setLoginError("Password salah. Periksa kembali dari Admin Website.");
          setLoginLoading(false);
          return;
        }
      }
    }

    // Fallback check against local/initial staff accounts
    const localAcc = staffAccounts.find(
      (a) => a.username.toLowerCase() === uname
    );
    if (!localAcc) {
      setLoginError(
        "Username tidak terdaftar. Minta Admin Website membuatkan akun terlebih dahulu."
      );
      setLoginLoading(false);
      return;
    }
    if (!localAcc.is_active) {
      setLoginError("Akun ini berstatus nonaktif.");
      setLoginLoading(false);
      return;
    }
    if (localAcc.password !== pwd) {
      setLoginError("Password tidak sesuai.");
      setLoginLoading(false);
      return;
    }

    const safeSession = { ...localAcc };
    delete safeSession.password;
    setCurrentUser(safeSession);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeSession));
    setLoginLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    setActiveTab("overview");
  };

  // RBAC Permission Helpers
  const role: StaffRole = currentUser?.role || "anggota";
  const isAdminWeb = role === "admin_web";
  const isPembina = role === "pembina";
  const isKetua = role === "ketua";
  const isSekretaris = role === "sekretaris";
  const isBendahara = role === "bendahara";

  // Strict per-BPH editing permissions
  const canEditCabinetAndStructure = isKetua || isSekretaris || isAdminWeb;
  const canEditProker = isKetua || isSekretaris || isAdminWeb;
  const canApproveProker = isPembina || isKetua || isAdminWeb;
  const canEditSecretariat = isSekretaris || isAdminWeb;
  const canEditFinance = isBendahara || isAdminWeb;
  const canEditVendors = isBendahara || isSekretaris || isKetua || isAdminWeb;
  const canEditBlog = isKetua || isSekretaris || isPembina || isAdminWeb;
  const canManageServices =
    isKetua || isSekretaris || isPembina || isAdminWeb;
  const canManageAccounts = isAdminWeb;

  // Filtered items by selected period (also handles UUID or string IDs gracefully)
  const filteredMembers = members.filter(
    (m) => !m.period_id || m.period_id === selectedPeriodId
  );
  const filteredProkers = prokers.filter(
    (p) => !p.period_id || p.period_id === selectedPeriodId
  );
  const filteredLetters = letters.filter(
    (l) => !l.period_id || l.period_id === selectedPeriodId
  );
  const filteredTx = transactions.filter(
    (t) => !t.period_id || t.period_id === selectedPeriodId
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

  // Handlers
  const handleSaveCabinetProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditCabinetAndStructure) return;

    const missionsArr = editMissionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const updated: Period = {
      ...activePeriodObj,
      name: editPeriodName.trim() || activePeriodObj.name,
      cabinet_name: editCabinetName.trim() || activePeriodObj.cabinet_name,
      tagline: editTagline.trim(),
      vision: editVision.trim(),
      missions: missionsArr,
    };

    setPeriods((prev) =>
      prev.map((p) => (p.id === activePeriodObj.id ? updated : p))
    );

    if (
      isSupabaseConfigured &&
      supabase &&
      !activePeriodObj.id.startsWith("period-")
    ) {
      await supabase
        .from("periods")
        .update({
          name: updated.name,
          cabinet_name: updated.cabinet_name,
          tagline: updated.tagline,
          vision: updated.vision,
          missions: updated.missions,
        })
        .eq("id", activePeriodObj.id);
    }

    notify("Profil Kabinet, Visi & Misi berhasil diperbarui!");
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditCabinetAndStructure || !newMemberName.trim() || !newMemberRole.trim())
      return;

    const payload = {
      period_id: selectedPeriodId.startsWith("period-")
        ? null
        : selectedPeriodId,
      name: newMemberName.trim(),
      nis: newMemberNis.trim() || "-",
      class_name: newMemberClass.trim() || "-",
      role: newMemberRole.trim(),
      sekbid: newMemberSekbid,
      phone: newMemberPhone.trim() || "-",
      status: "Aktif",
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("members")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setMembers((prev) => [...prev, data as Member]);
      } else {
        setMembers((prev) => [
          ...prev,
          { id: `m-${Date.now()}`, ...payload, period_id: selectedPeriodId },
        ]);
      }
    } else {
      setMembers((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, ...payload, period_id: selectedPeriodId },
      ]);
    }

    setNewMemberName("");
    setNewMemberNis("");
    setNewMemberClass("");
    setNewMemberRole("");
    setNewMemberPhone("");
    notify("Pengurus baru berhasil ditambahkan ke struktur!");
  };

  const handleDeleteMember = async (id: string) => {
    if (!canEditCabinetAndStructure) return;
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (isSupabaseConfigured && supabase && !id.startsWith("m-")) {
      await supabase.from("members").delete().eq("id", id);
    }
    notify("Data pengurus dihapus.");
  };

  const handleAddProker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditProker || !newProkerTitle.trim()) return;

    const payload = {
      period_id: selectedPeriodId.startsWith("period-")
        ? null
        : selectedPeriodId,
      title: newProkerTitle.trim(),
      sekbid: newProkerSekbid,
      description:
        newProkerDesc.trim() || "Program kerja resmi pengurus periode aktif.",
      target_date: newProkerDate,
      budget_plan: Number(newProkerBudget) || 0,
      status: "Perencanaan" as const,
      proposal_status: "Menunggu ACC" as const,
      lpj_status: "Belum" as const,
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("prokers")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setProkers((prev) => [data as Proker, ...prev]);
      } else {
        setProkers((prev) => [
          { id: `p-${Date.now()}`, ...payload, period_id: selectedPeriodId },
          ...prev,
        ]);
      }
    } else {
      setProkers((prev) => [
        { id: `p-${Date.now()}`, ...payload, period_id: selectedPeriodId },
        ...prev,
      ]);
    }

    setNewProkerTitle("");
    setNewProkerDesc("");
    notify("Program kerja berhasil ditambahkan!");
  };

  const handleUpdateProkerStatus = async (
    id: string,
    updates: Partial<Proker>
  ) => {
    if (!canEditProker && !canApproveProker) return;
    setProkers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    if (isSupabaseConfigured && supabase && !id.startsWith("p-")) {
      await supabase.from("prokers").update(updates).eq("id", id);
    }
    notify("Status program kerja diperbarui.");
  };

  const handleAddLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditSecretariat || !newLetterSubject.trim() || !newLetterTarget.trim())
      return;

    const nextNum = String(filteredLetters.length + 1).padStart(3, "0");
    const autoNumber = `${nextNum}/OSIS-SMKN1PTR/XII/2026`;
    const payload = {
      period_id: selectedPeriodId.startsWith("period-")
        ? null
        : selectedPeriodId,
      letter_number: autoNumber,
      type: newLetterType,
      subject: newLetterSubject.trim(),
      recipient_or_sender: newLetterTarget.trim(),
      letter_date: new Date().toISOString().slice(0, 10),
      status: newLetterType === "Surat Keluar" ? "Terkirim" : "Diarsipkan",
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("letters")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setLetters((prev) => [data as Letter, ...prev]);
      } else {
        setLetters((prev) => [
          { id: `l-${Date.now()}`, ...payload, period_id: selectedPeriodId },
          ...prev,
        ]);
      }
    } else {
      setLetters((prev) => [
        { id: `l-${Date.now()}`, ...payload, period_id: selectedPeriodId },
        ...prev,
      ]);
    }

    setNewLetterSubject("");
    setNewLetterTarget("");
    notify(`Surat tercatat dengan nomor ${autoNumber}`);
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditFinance || !newTxDesc.trim() || !newTxAmount) return;

    const payload = {
      period_id: selectedPeriodId.startsWith("period-")
        ? null
        : selectedPeriodId,
      date: new Date().toISOString().slice(0, 10),
      type: newTxType,
      proker: newTxProker.trim() || "Kas Rutin OSIS",
      description: newTxDesc.trim(),
      amount: Number(newTxAmount) || 0,
      has_receipt: newTxReceipt,
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("transactions")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setTransactions((prev) => [data as Transaction, ...prev]);
      } else {
        setTransactions((prev) => [
          { id: `t-${Date.now()}`, ...payload, period_id: selectedPeriodId },
          ...prev,
        ]);
      }
    } else {
      setTransactions((prev) => [
        { id: `t-${Date.now()}`, ...payload, period_id: selectedPeriodId },
        ...prev,
      ]);
    }

    setNewTxDesc("");
    setNewTxAmount("");
    notify("Transaksi kas OSIS berhasil dicatat!");
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!canEditFinance) return;
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (isSupabaseConfigured && supabase && !id.startsWith("t-")) {
      await supabase.from("transactions").delete().eq("id", id);
    }
    notify("Transaksi dihapus dari pembukuan.");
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

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditVendors || !newVendorName.trim() || !newVendorContact.trim())
      return;

    const payload = {
      name: newVendorName.trim(),
      category: newVendorCategory,
      contact: newVendorContact.trim(),
      notes: newVendorNotes.trim(),
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("vendors")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setVendors((prev) => [data as Vendor, ...prev]);
      } else {
        setVendors((prev) => [{ id: `v-${Date.now()}`, ...payload }, ...prev]);
      }
    } else {
      setVendors((prev) => [{ id: `v-${Date.now()}`, ...payload }, ...prev]);
    }

    setNewVendorName("");
    setNewVendorContact("");
    setNewVendorNotes("");
    notify("Vendor rekanan ditambahkan.");
  };

  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditBlog || !newBlogTitle.trim() || !newBlogContent.trim()) return;

    const slug =
      newBlogTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);

    const payload = {
      title: newBlogTitle.trim(),
      slug,
      category: newBlogCategory,
      excerpt:
        newBlogExcerpt.trim() || newBlogContent.trim().slice(0, 140) + "...",
      content: newBlogContent.trim(),
      author_name: currentUser?.full_name || "Pengurus OSIS",
      author_role: currentUser?.position_title || ROLE_LABELS[role],
      is_published: true,
      published_date: new Date().toISOString().slice(0, 10),
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("blog_posts")
        .insert([payload])
        .select()
        .single();
      if (data) {
        setBlogPosts((prev) => [data as BlogPost, ...prev]);
      } else {
        setBlogPosts((prev) => [
          { id: `b-${Date.now()}`, ...payload },
          ...prev,
        ]);
      }
    } else {
      setBlogPosts((prev) => [{ id: `b-${Date.now()}`, ...payload }, ...prev]);
    }

    setNewBlogTitle("");
    setNewBlogExcerpt("");
    setNewBlogContent("");
    notify("Artikel blog berhasil diterbitkan ke halaman depan!");
  };

  const handleDeleteBlog = async (id: string) => {
    if (!canEditBlog) return;
    setBlogPosts((prev) => prev.filter((b) => b.id !== id));
    if (isSupabaseConfigured && supabase && !id.startsWith("b-")) {
      await supabase.from("blog_posts").delete().eq("id", id);
    }
    notify("Artikel blog dihapus.");
  };

  const handleReplyAspiration = async (id: string) => {
    if (!canManageServices) return;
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
    notify("Tanggapan aspirasi terkirim.");
  };

  const handleUpdateOprecStatus = async (
    id: string,
    status: OprecApplication["status"]
  ) => {
    if (!canManageServices) return;
    setOprecList((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    if (isSupabaseConfigured && supabase && !id.startsWith("o-")) {
      await supabase.from("oprec_applications").update({ status }).eq("id", id);
    }
    notify(`Status pendaftar diubah menjadi ${status}.`);
  };

  const handleCreateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditSecretariat || !newCertCode.trim() || !newCertName.trim())
      return;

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
    notify(`E-Sertifikat ${payload.cert_code} berhasil diterbitkan!`);
  };

  // Admin Web: Create Staff Account Manually
  const handleCreateStaffAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !canManageAccounts ||
      !newAccFullName.trim() ||
      !newAccUsername.trim() ||
      !newAccPassword.trim()
    )
      return;

    const payload = {
      username: newAccUsername.trim().toLowerCase().replace(/\s+/g, "."),
      password: newAccPassword.trim(),
      full_name: newAccFullName.trim(),
      role: newAccRole,
      position_title: newAccPosition.trim() || ROLE_LABELS[newAccRole],
      is_active: true,
      created_by: currentUser?.full_name || "Admin Website",
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("staff_accounts")
        .insert([payload])
        .select()
        .single();
      if (error) {
        notify("Gagal membuat akun: Username mungkin sudah dipakai.");
        return;
      }
      if (data) {
        setStaffAccounts((prev) => [...prev, data as StaffAccount]);
      }
    } else {
      setStaffAccounts((prev) => [
        ...prev,
        { id: `acc-${Date.now()}`, ...payload },
      ]);
    }

    setNewAccFullName("");
    setNewAccPosition("");
    setNewAccUsername("");
    setNewAccPassword("");
    notify("Akun pengurus baru berhasil dibuat! Klik Salin Akses untuk dibagikan.");
  };

  const handleToggleAccountActive = async (acc: StaffAccount) => {
    if (!canManageAccounts) return;
    if (acc.username === currentUser?.username) {
      notify("Tidak dapat menonaktifkan akun yang sedang dipakai login.");
      return;
    }
    const nextStatus = !acc.is_active;
    setStaffAccounts((prev) =>
      prev.map((a) => (a.id === acc.id ? { ...a, is_active: nextStatus } : a))
    );
    if (isSupabaseConfigured && supabase && !acc.id.startsWith("acc-")) {
      await supabase
        .from("staff_accounts")
        .update({ is_active: nextStatus })
        .eq("id", acc.id);
    }
    notify(
      nextStatus
        ? `Akses masuk ${acc.full_name} diaktifkan.`
        : `Akses masuk ${acc.full_name} dinonaktifkan.`
    );
  };

  const handleCopyCredentials = (acc: StaffAccount) => {
    const loginUrl =
      typeof window !== "undefined" ? window.location.href : "/dashboard";
    const text = `Akses Login SIM-OSIS SMK Negeri 1 Patrol\nNama: ${acc.full_name}\nJabatan: ${acc.position_title} (${ROLE_LABELS[acc.role]})\nLink Login: ${loginUrl}\nUsername: ${acc.username}\nPassword: ${acc.password || "(sesuai yang diberikan admin)"}`;
    navigator.clipboard.writeText(text);
    notify(`Info login ${acc.full_name} disalin ke clipboard!`);
  };

  // Loading Screen while checking session
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f4]">
        <p className="text-sm font-semibold text-[#7a6328]">
          Memeriksa sesi masuk...
        </p>
      </div>
    );
  }

  // LOGIN GATEWAY (Jika belum login, tidak bisa akses Dashboard)
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fbf8ee] via-white to-[#f5eed8] flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#d9c17f] shadow-xl p-7 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <img
              src="/logo-osis.png"
              alt="Logo OSIS SMK Negeri 1 Patrol"
              className="w-20 h-20 rounded-full border-2 border-[#bda55a] p-1 bg-white shadow-sm"
            />
            <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5eed8] text-[#7a6328] text-xs font-bold">
              <Lock className="w-3.5 h-3.5 text-[#ed1753]" />
              Area Terbatas Pengurus & Pembina
            </span>
            <h1 className="mt-3 text-xl font-extrabold text-[#231f20]">
              Login SIM-OSIS SMKN 1 Patrol
            </h1>
            <p className="mt-1 text-xs text-[#5e4b1f] leading-relaxed">
              Masuk menggunakan akun resmi yang telah dibuatkan secara manual
              oleh <strong>Admin Website</strong> sesuai jabatan masing-masing.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#473818] mb-1">
                Username Akun
              </label>
              <input
                required
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Contoh: ketua.osis / sekretaris.osis"
                className="w-full px-4 py-2.5 rounded-xl border border-[#d9c17f] bg-[#fbf8ee]/60 text-sm text-[#231f20] focus:outline-none focus:ring-2 focus:ring-[#bda55a]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#473818] mb-1">
                Password
              </label>
              <input
                required
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan password akun"
                className="w-full px-4 py-2.5 rounded-xl border border-[#d9c17f] bg-[#fbf8ee]/60 text-sm text-[#231f20] focus:outline-none focus:ring-2 focus:ring-[#bda55a]"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] hover:from-[#7a6328] hover:to-[#5e4b1f] text-white font-bold text-sm shadow-sm transition disabled:opacity-50"
            >
              {loginLoading ? "Memverifikasi Akun..." : "Masuk ke Dashboard"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#e9dab0] flex items-center justify-between text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#7a6328] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Portal Siswa
            </Link>
            <span className="text-slate-400">RBAC Protected</span>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED DASHBOARD
  const navTabs = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    { id: "profil", label: "Profil & Visi Misi", icon: Building2 },
    { id: "pengurus", label: "Struktur Pengurus", icon: Users },
    { id: "proker", label: "Program Kerja", icon: FolderKanban },
    { id: "surat", label: "Kesekretariatan", icon: FileText },
    { id: "keuangan", label: "Keuangan Kas", icon: Wallet },
    { id: "blog", label: "Blog & Berita", icon: Newspaper },
    { id: "layanan", label: "Aspirasi & Oprec", icon: MessageSquare },
    ...(canManageAccounts
      ? [{ id: "akun", label: "Manajemen Akun", icon: UserCog }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#fbf9f4] flex flex-col">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#231f20] text-[#ffcb06] border border-[#bda55a] shadow-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toastMsg}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#e9dab0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl hover:bg-[#fbf8ee] text-[#7a6328] transition"
              title="Lihat Halaman Depan"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <img
              src="/logo-osis.png"
              alt="Logo OSIS"
              className="w-9 h-9 rounded-full border border-[#e9dab0] bg-white p-0.5 hidden sm:block"
            />
            <div>
              <h1 className="font-bold text-[#231f20] text-sm sm:text-base">
                Ruang Kerja Pengurus • {SCHOOL_INFO.orgName}
              </h1>
              <p className="text-xs text-[#7a6328] hidden sm:block">
                Login sebagai <strong>{currentUser.full_name}</strong> (
                {ROLE_LABELS[role]})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <select
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#d9c17f] bg-[#fbf8ee] text-xs font-semibold text-[#473818]"
            >
              {periods.map((per) => (
                <option key={per.id} value={per.id}>
                  Periode {per.name}
                </option>
              ))}
            </select>

            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5eed8] border border-[#d9c17f] text-[#5e4b1f] text-xs font-bold">
              <Shield className="w-3.5 h-3.5 text-[#ed1753]" />
              {ROLE_LABELS[role]}
            </span>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto border-t border-[#f5eed8]">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  active
                    ? "border-[#9c8238] text-[#7a6328] bg-[#fbf8ee]/60"
                    : "border-transparent text-slate-500 hover:text-[#231f20]"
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
            <div className="p-6 rounded-3xl bg-gradient-to-r from-[#8f7832] via-[#7a6328] to-[#473818] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="px-3 py-1 rounded-full bg-white/15 text-[#ffcb06] text-xs font-bold">
                  Hak Akses: {ROLE_LABELS[role]}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold mt-2">
                  Selamat datang, {currentUser.full_name}
                </h2>
                <p className="text-xs sm:text-sm text-[#fbf8ee]/90 mt-1">
                  {ROLE_DESCRIPTIONS[role]}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 ${
                  isSupabaseConfigured
                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-400/40"
                    : "bg-amber-950/60 text-amber-200 border border-amber-400/40"
                }`}
              >
                <Database className="w-4 h-4" />
                {isSupabaseConfigured
                  ? "Database Cloud Aktif"
                  : "Mode Demo Lokal"}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
                <p className="text-xs font-medium text-[#7a6328]">
                  Saldo Kas OSIS
                </p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                  {formatRupiah(balance)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {canEditFinance
                    ? "Akses Edit: Bendahara"
                    : "Mode Lihat (Read-Only)"}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
                <p className="text-xs font-medium text-[#7a6328]">
                  Program Kerja
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#231f20]">
                  {filteredProkers.length} Proker
                </p>
                <p className="text-xs text-[#9c8238] font-semibold mt-1">
                  {
                    filteredProkers.filter(
                      (p) => p.proposal_status === "Disetujui"
                    ).length
                  }{" "}
                  Proposal Disetujui
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
                <p className="text-xs font-medium text-[#7a6328]">
                  Struktur Pengurus
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#231f20]">
                  {filteredMembers.length} Anggota
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {activePeriodObj.cabinet_name}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm">
                <p className="text-xs font-medium text-[#7a6328]">
                  Blog & Aspirasi
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#231f20]">
                  {blogPosts.length} Artikel • {aspirations.length} Aspirasi
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {oprecList.length} Pendaftar Oprec
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROFIL KABINET, VISI & MISI (Ketua & Sekretaris) */}
        {activeTab === "profil" && (
          <div className="max-w-4xl mx-auto space-y-6">
            {!canEditCabinetAndStructure && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Hanya <strong>Ketua OSIS</strong> dan{" "}
                <strong>Sekretaris OSIS</strong> yang dapat mengubah Nama
                Kabinet, Visi, dan Misi.
              </div>
            )}

            <form
              onSubmit={handleSaveCabinetProfile}
              className="p-6 sm:p-8 rounded-3xl bg-white border border-[#e9dab0] shadow-sm space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-[#231f20]">
                  Pengaturan Identitas Kabinet, Visi & Misi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perubahan yang disimpan akan langsung ditampilkan di halaman
                  depan portal OSIS.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#473818] mb-1">
                    Tahun Periode Kepengurusan
                  </label>
                  <input
                    disabled={!canEditCabinetAndStructure}
                    type="text"
                    value={editPeriodName}
                    onChange={(e) => setEditPeriodName(e.target.value)}
                    placeholder="Contoh: 2026/2027"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d9c17f] text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#473818] mb-1">
                    Nama Kabinet OSIS
                  </label>
                  <input
                    disabled={!canEditCabinetAndStructure}
                    type="text"
                    value={editCabinetName}
                    onChange={(e) => setEditCabinetName(e.target.value)}
                    placeholder="Contoh: Kabinet Cakra Abhipraya"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d9c17f] text-sm disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#473818] mb-1">
                  Slogan / Tagline Kabinet
                </label>
                <input
                  disabled={!canEditCabinetAndStructure}
                  type="text"
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d9c17f] text-sm disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#473818] mb-1">
                  Visi Kepengurusan
                </label>
                <textarea
                  disabled={!canEditCabinetAndStructure}
                  rows={3}
                  value={editVision}
                  onChange={(e) => setEditVision(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d9c17f] text-sm disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#473818] mb-1">
                  Misi Kepengurusan (Pisahkan tiap poin misi dengan baris baru /
                  Enter)
                </label>
                <textarea
                  disabled={!canEditCabinetAndStructure}
                  rows={5}
                  value={editMissionsText}
                  onChange={(e) => setEditMissionsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d9c17f] text-sm disabled:bg-slate-100"
                />
              </div>

              {canEditCabinetAndStructure && (
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] hover:from-[#7a6328] hover:to-[#5e4b1f] text-white text-sm font-bold shadow-sm"
                >
                  Simpan Perubahan Kabinet & Visi Misi
                </button>
              )}
            </form>
          </div>
        )}

        {/* TAB 3: STRUKTUR PENGURUS (Ketua & Sekretaris) */}
        {activeTab === "pengurus" && (
          <div className="space-y-6">
            {!canEditCabinetAndStructure && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Penambahan dan perubahan anggota struktur
                kepengurusan hanya dapat dilakukan oleh{" "}
                <strong>Ketua OSIS</strong> atau{" "}
                <strong>Sekretaris OSIS</strong>.
              </div>
            )}

            <div className="grid lg:grid-cols-12 gap-6">
              {canEditCabinetAndStructure && (
                <form
                  onSubmit={handleAddMember}
                  className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-3.5 h-fit"
                >
                  <h2 className="font-bold text-[#231f20]">
                    Tambah Anggota Kepengurusan
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Nama Lengkap Siswa *
                    </label>
                    <input
                      required
                      type="text"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="Nama lengkap pengurus"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#473818] mb-1">
                        NIS
                      </label>
                      <input
                        type="text"
                        value={newMemberNis}
                        onChange={(e) => setNewMemberNis(e.target.value)}
                        placeholder="242510..."
                        className="w-full px-3 py-2 rounded-xl border border-[#d9c17f] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#473818] mb-1">
                        Kelas *
                      </label>
                      <input
                        required
                        type="text"
                        value={newMemberClass}
                        onChange={(e) => setNewMemberClass(e.target.value)}
                        placeholder="XI TJKT 1"
                        className="w-full px-3 py-2 rounded-xl border border-[#d9c17f] text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Jabatan Struktural *
                    </label>
                    <input
                      required
                      type="text"
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value)}
                      placeholder="Contoh: Koordinator Sekbid 1 / Anggota"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Bidang / Sekbid
                    </label>
                    <select
                      value={newMemberSekbid}
                      onChange={(e) => setNewMemberSekbid(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    >
                      {SEKBID_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      No. WhatsApp
                    </label>
                    <input
                      type="text"
                      value={newMemberPhone}
                      onChange={(e) => setNewMemberPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah ke Struktur OSIS
                  </button>
                </form>
              )}

              <div
                className={`${
                  canEditCabinetAndStructure ? "lg:col-span-8" : "lg:col-span-12"
                } bg-white rounded-2xl border border-[#e9dab0] shadow-sm overflow-hidden`}
              >
                <div className="p-4 border-b border-[#f5eed8] font-bold text-[#231f20] text-sm">
                  Daftar Pengurus Periode Terpilih ({filteredMembers.length})
                </div>
                <div className="divide-y divide-[#f5eed8]">
                  {filteredMembers.map((m) => (
                    <div
                      key={m.id}
                      className="p-4 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-[#f5eed8] text-[#7a6328] font-bold">
                            {m.role}
                          </span>
                          <p className="font-bold text-[#231f20] text-sm">
                            {m.name}
                          </p>
                        </div>
                        <p className="text-slate-500 mt-1">
                          Kelas {m.class_name} • {m.sekbid}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold">
                          {m.status}
                        </span>
                        {canEditCabinetAndStructure && (
                          <button
                            onClick={() => handleDeleteMember(m.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            title="Hapus anggota"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PROGRAM KERJA (Ketua & Sekretaris Edit, Pembina ACC) */}
        {activeTab === "proker" && (
          <div className="space-y-6">
            {!canEditProker && !canApproveProker && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Pengelolaan jadwal program kerja
                dilakukan oleh Ketua/Sekretaris, dan persetujuan proposal oleh
                Pembina OSIS.
              </div>
            )}

            <div className="grid lg:grid-cols-12 gap-6">
              {canEditProker && (
                <form
                  onSubmit={handleAddProker}
                  className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-4 h-fit"
                >
                  <h2 className="font-bold text-[#231f20]">
                    Tambah Agenda & Program Kerja
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Nama Kegiatan *
                    </label>
                    <input
                      required
                      type="text"
                      value={newProkerTitle}
                      onChange={(e) => setNewProkerTitle(e.target.value)}
                      placeholder="Contoh: Peringatan Isra Mi'raj"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Penanggung Jawab Sekbid
                    </label>
                    <select
                      value={newProkerSekbid}
                      onChange={(e) => setNewProkerSekbid(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    >
                      {SEKBID_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Deskripsi Singkat Kegiatan
                    </label>
                    <textarea
                      rows={2}
                      value={newProkerDesc}
                      onChange={(e) => setNewProkerDesc(e.target.value)}
                      placeholder="Tujuan dan sasaran kegiatan..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#473818] mb-1">
                        Target Tanggal
                      </label>
                      <input
                        type="date"
                        value={newProkerDate}
                        onChange={(e) => setNewProkerDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#d9c17f] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#473818] mb-1">
                        RAB (Rp)
                      </label>
                      <input
                        type="number"
                        value={newProkerBudget}
                        onChange={(e) => setNewProkerBudget(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#d9c17f] text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Simpan Program Kerja
                  </button>
                </form>
              )}

              <div
                className={`${
                  canEditProker ? "lg:col-span-8" : "lg:col-span-12"
                } space-y-4`}
              >
                {filteredProkers.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#f5eed8] text-[#7a6328] text-xs font-bold">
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
                        <h3 className="font-bold text-[#231f20]">{p.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {p.sekbid} • Target: {p.target_date} • RAB:{" "}
                          {formatRupiah(p.budget_plan)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {canEditProker && (
                          <select
                            value={p.status}
                            onChange={(e) =>
                              handleUpdateProkerStatus(p.id, {
                                status: e.target.value as Proker["status"],
                              })
                            }
                            className="px-2.5 py-1.5 rounded-xl border border-[#d9c17f] text-xs font-semibold bg-[#fbf8ee]"
                          >
                            <option value="Perencanaan">Perencanaan</option>
                            <option value="Berjalan">Berjalan</option>
                            <option value="Selesai">Selesai</option>
                          </select>
                        )}

                        {canApproveProker &&
                          p.proposal_status !== "Disetujui" && (
                            <button
                              onClick={() =>
                                handleUpdateProkerStatus(p.id, {
                                  proposal_status: "Disetujui",
                                })
                              }
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
                            >
                              ACC Proposal
                            </button>
                          )}
                      </div>
                    </div>

                    {p.pembina_note && (
                      <div className="p-3 rounded-xl bg-[#fbf8ee] border-l-2 border-[#9c8238] text-xs text-[#473818]">
                        <strong>Catatan Pembina:</strong> {p.pembina_note}
                      </div>
                    )}

                    {isPembina && (
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={pembinaNotes[p.id] || ""}
                          onChange={(e) =>
                            setPembinaNotes({
                              ...pembinaNotes,
                              [p.id]: e.target.value,
                            })
                          }
                          placeholder="Tulis arahan / catatan evaluasi Pembina OSIS..."
                          className="flex-1 px-3 py-1.5 rounded-xl border border-[#d9c17f] text-xs"
                        />
                        <button
                          onClick={() => {
                            if (!pembinaNotes[p.id]?.trim()) return;
                            handleUpdateProkerStatus(p.id, {
                              pembina_note: pembinaNotes[p.id].trim(),
                            });
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-[#6d333a] text-white text-xs font-bold"
                        >
                          Simpan Catatan
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: KESEKRETARIATAN & E-SERTIFIKAT (Sekretaris) */}
        {activeTab === "surat" && (
          <div className="space-y-8">
            {!canEditSecretariat && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Penerbitan nomor surat dan e-sertifikat
                hanya dapat dilakukan oleh <strong>Sekretaris OSIS</strong>.
              </div>
            )}

            <div className="grid lg:grid-cols-12 gap-6">
              {canEditSecretariat && (
                <form
                  onSubmit={handleAddLetter}
                  className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-4 h-fit"
                >
                  <h2 className="font-bold text-[#231f20]">
                    Agenda & Nomor Surat Otomatis
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Jenis Surat
                    </label>
                    <select
                      value={newLetterType}
                      onChange={(e) =>
                        setNewLetterType(
                          e.target.value as "Surat Keluar" | "Surat Masuk"
                        )
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    >
                      <option value="Surat Keluar">Surat Keluar</option>
                      <option value="Surat Masuk">Surat Masuk</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Perihal Surat *
                    </label>
                    <input
                      required
                      type="text"
                      value={newLetterSubject}
                      onChange={(e) => setNewLetterSubject(e.target.value)}
                      placeholder="Contoh: Permohonan Dispensasi Panitia"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Tujuan / Pengirim *
                    </label>
                    <input
                      required
                      type="text"
                      value={newLetterTarget}
                      onChange={(e) => setNewLetterTarget(e.target.value)}
                      placeholder="Contoh: Waka Kesiswaan / Guru Mapel"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold"
                  >
                    Terbitkan & Simpan Arsip
                  </button>
                </form>
              )}

              <div
                className={`${
                  canEditSecretariat ? "lg:col-span-8" : "lg:col-span-12"
                } bg-white rounded-2xl border border-[#e9dab0] shadow-sm overflow-hidden`}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#fbf8ee] border-b border-[#e9dab0] text-xs text-[#7a6328] uppercase">
                      <tr>
                        <th className="px-4 py-3">Nomor Surat</th>
                        <th className="px-4 py-3">Perihal</th>
                        <th className="px-4 py-3">Tujuan/Pengirim</th>
                        <th className="px-4 py-3">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f5eed8]">
                      {filteredLetters.map((l) => (
                        <tr key={l.id}>
                          <td className="px-4 py-3 font-mono text-xs font-bold text-[#7a6328]">
                            {l.letter_number}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#231f20]">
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

            {/* Manajemen E-Sertifikat */}
            <div className="grid lg:grid-cols-12 gap-6 pt-4 border-t border-[#e9dab0]">
              {canEditSecretariat && (
                <form
                  onSubmit={handleCreateCertificate}
                  className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-3 h-fit"
                >
                  <h2 className="font-bold text-[#231f20] flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#9c8238]" />
                    Terbitkan Kode E-Sertifikat
                  </h2>
                  <div>
                    <label className="block text-xs text-[#473818] mb-1">
                      Kode Sertifikat *
                    </label>
                    <input
                      required
                      type="text"
                      value={newCertCode}
                      onChange={(e) => setNewCertCode(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#473818] mb-1">
                      Nama Penerima *
                    </label>
                    <input
                      required
                      type="text"
                      value={newCertName}
                      onChange={(e) => setNewCertName(e.target.value)}
                      placeholder="Nama lengkap siswa"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#473818] mb-1">
                      Peran / Jabatan
                    </label>
                    <input
                      type="text"
                      value={newCertRole}
                      onChange={(e) => setNewCertRole(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#473818] mb-1">
                      Nama Kegiatan
                    </label>
                    <input
                      type="text"
                      value={newCertEvent}
                      onChange={(e) => setNewCertEvent(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold"
                  >
                    Daftarkan E-Sertifikat
                  </button>
                </form>
              )}

              <div
                className={`${
                  canEditSecretariat ? "lg:col-span-8" : "lg:col-span-12"
                } p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-3`}
              >
                <h3 className="font-bold text-[#231f20] text-sm">
                  Arsip E-Sertifikat Terdaftar ({certificates.length})
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {certificates.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-[#fbf8ee] border border-[#e9dab0] text-xs flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-[#231f20]">
                          {c.recipient_name}
                        </p>
                        <p className="text-[#7a6328] font-mono">{c.cert_code}</p>
                        <p className="text-slate-500 mt-0.5">{c.event_name}</p>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: KEUANGAN KAS & VENDOR (Khusus Bendahara) */}
        {activeTab === "keuangan" && (
          <div className="space-y-8">
            {!canEditFinance && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Input dan perubahan transaksi saldo kas
                OSIS hanya dapat dilakukan oleh <strong>Bendahara OSIS</strong>{" "}
                demi akuntabilitas BPH.
              </div>
            )}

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
                <div className="px-4 py-2.5 rounded-xl bg-[#f5eed8] border border-[#d9c17f] text-xs">
                  Saldo Akhir:{" "}
                  <strong className="text-[#5e4b1f]">
                    {formatRupiah(balance)}
                  </strong>
                </div>
              </div>

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#231f20] hover:bg-black text-[#ffcb06] text-xs font-bold"
              >
                <Download className="w-4 h-4" />
                Export Laporan CSV
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              {canEditFinance && (
                <form
                  onSubmit={handleAddTransaction}
                  className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-4 h-fit"
                >
                  <h2 className="font-bold text-[#231f20]">Catat Transaksi Kas</h2>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Jenis Transaksi
                    </label>
                    <select
                      value={newTxType}
                      onChange={(e) =>
                        setNewTxType(e.target.value as "income" | "expense")
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    >
                      <option value="expense">Pengeluaran (-)</option>
                      <option value="income">Pemasukan (+)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Pos Kegiatan / Proker
                    </label>
                    <input
                      type="text"
                      value={newTxProker}
                      onChange={(e) => setNewTxProker(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Keterangan *
                    </label>
                    <input
                      required
                      type="text"
                      value={newTxDesc}
                      onChange={(e) => setNewTxDesc(e.target.value)}
                      placeholder="Contoh: Cetak Proposal & Jilid"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#473818] mb-1">
                      Nominal (Rp) *
                    </label>
                    <input
                      required
                      type="number"
                      value={newTxAmount}
                      onChange={(e) => setNewTxAmount(e.target.value)}
                      placeholder="50000"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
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
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold"
                  >
                    Simpan Transaksi Kas
                  </button>
                </form>
              )}

              <div
                className={`${
                  canEditFinance ? "lg:col-span-8" : "lg:col-span-12"
                } bg-white rounded-2xl border border-[#e9dab0] shadow-sm overflow-hidden`}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#fbf8ee] border-b border-[#e9dab0] text-xs text-[#7a6328] uppercase">
                      <tr>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Proker</th>
                        <th className="px-4 py-3">Keterangan</th>
                        <th className="px-4 py-3">Nominal</th>
                        {canEditFinance && <th className="px-4 py-3">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f5eed8]">
                      {filteredTx.map((t) => (
                        <tr key={t.id}>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {t.date}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#473818]">
                            {t.proker}
                          </td>
                          <td className="px-4 py-3 text-[#231f20]">
                            {t.description}
                          </td>
                          <td
                            className={`px-4 py-3 font-bold text-xs ${
                              t.type === "income"
                                ? "text-emerald-700"
                                : "text-rose-600"
                            }`}
                          >
                            {t.type === "income" ? "+" : "-"}{" "}
                            {formatRupiah(t.amount)}
                          </td>
                          {canEditFinance && (
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleDeleteTransaction(t.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                title="Hapus transaksi"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Database Vendor Rekanan */}
            <div className="grid lg:grid-cols-12 gap-6 pt-4 border-t border-[#e9dab0]">
              {canEditVendors && (
                <form
                  onSubmit={handleAddVendor}
                  className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-3 h-fit"
                >
                  <h2 className="font-bold text-[#231f20] text-sm">
                    Tambah Vendor / Rekanan
                  </h2>
                  <input
                    required
                    type="text"
                    value={newVendorName}
                    onChange={(e) => setNewVendorName(e.target.value)}
                    placeholder="Nama Toko / Jasa Vendor *"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                  <input
                    type="text"
                    value={newVendorCategory}
                    onChange={(e) => setNewVendorCategory(e.target.value)}
                    placeholder="Kategori (Percetakan / Sound / Konsumsi)"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                  <input
                    required
                    type="text"
                    value={newVendorContact}
                    onChange={(e) => setNewVendorContact(e.target.value)}
                    placeholder="Nomor WhatsApp / Telepon *"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                  <input
                    type="text"
                    value={newVendorNotes}
                    onChange={(e) => setNewVendorNotes(e.target.value)}
                    placeholder="Catatan harga / langganan"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-xs font-bold"
                  >
                    Simpan Vendor
                  </button>
                </form>
              )}

              <div
                className={`${
                  canEditVendors ? "lg:col-span-8" : "lg:col-span-12"
                } grid sm:grid-cols-2 gap-4`}
              >
                {vendors.map((v) => (
                  <div
                    key={v.id}
                    className="p-4 rounded-2xl bg-white border border-[#e9dab0] shadow-sm"
                  >
                    <span className="text-xs font-bold text-[#9c8238]">
                      {v.category}
                    </span>
                    <h3 className="font-bold text-[#231f20] text-sm mt-0.5">
                      {v.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">{v.notes}</p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <Phone className="w-3.5 h-3.5" />
                      {v.contact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: BLOG & BERITA KEGIATAN OSIS */}
        {activeTab === "blog" && (
          <div className="grid lg:grid-cols-12 gap-6">
            {canEditBlog && (
              <form
                onSubmit={handleAddBlogPost}
                className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-4 h-fit"
              >
                <h2 className="font-bold text-[#231f20] flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-[#ed1753]" />
                  Tulis Artikel / Berita Kegiatan
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#473818] mb-1">
                    Judul Artikel *
                  </label>
                  <input
                    required
                    type="text"
                    value={newBlogTitle}
                    onChange={(e) => setNewBlogTitle(e.target.value)}
                    placeholder="Contoh: Dokumentasi Bakti Sosial OSIS 2026"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#473818] mb-1">
                    Kategori
                  </label>
                  <select
                    value={newBlogCategory}
                    onChange={(e) => setNewBlogCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  >
                    <option>Berita Kegiatan</option>
                    <option>Pengumuman Resmi</option>
                    <option>Info Oprec</option>
                    <option>Opini & Literasi Siswa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#473818] mb-1">
                    Ringkasan Singkat
                  </label>
                  <input
                    type="text"
                    value={newBlogExcerpt}
                    onChange={(e) => setNewBlogExcerpt(e.target.value)}
                    placeholder="Satu kalimat pembuka yang tampil di kartu depan"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#473818] mb-1">
                    Isi Lengkap Artikel *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={newBlogContent}
                    onChange={(e) => setNewBlogContent(e.target.value)}
                    placeholder="Tuliskan cerita lengkap kegiatan, tanggal pelaksanaan, dan kesan pesan..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold"
                >
                  Terbitkan Artikel ke Portal
                </button>
              </form>
            )}

            <div
              className={`${
                canEditBlog ? "lg:col-span-7" : "lg:col-span-12"
              } space-y-4`}
            >
              <h2 className="font-bold text-[#231f20]">
                Daftar Artikel & Berita Terbit ({blogPosts.length})
              </h2>
              {blogPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#6d333a] text-white font-semibold">
                        {post.category}
                      </span>
                      <span className="text-slate-500">
                        {post.published_date} • Oleh {post.author_name}
                      </span>
                    </div>
                    <h3 className="font-bold text-[#231f20] text-base">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5">
                      {post.excerpt}
                    </p>
                  </div>
                  {canEditBlog && (
                    <button
                      onClick={() => handleDeleteBlog(post.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 shrink-0"
                      title="Hapus artikel"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: ASPIRASI & SELEKSI OPREC */}
        {activeTab === "layanan" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-bold text-[#231f20]">
                Kotak Aspirasi Siswa ({aspirations.length})
              </h2>
              {aspirations.map((a) => (
                <div
                  key={a.id}
                  className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#231f20]">
                      {a.sender_name} ({a.sender_class || "-"}) • {a.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f5eed8] text-[#7a6328] font-bold">
                      {a.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{a.message}</p>
                  {a.reply ? (
                    <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs">
                      <strong>Tanggapan OSIS:</strong> {a.reply}
                    </div>
                  ) : canManageServices ? (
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
                        className="flex-1 px-3 py-2 rounded-xl border border-[#d9c17f] text-xs"
                      />
                      <button
                        onClick={() => handleReplyAspiration(a.id)}
                        className="px-4 py-2 rounded-xl bg-[#9c8238] text-white text-xs font-bold"
                      >
                        Balas
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-bold text-[#231f20]">
                Seleksi Pendaftar Oprec OSIS ({oprecList.length})
              </h2>
              {oprecList.map((o) => (
                <div
                  key={o.id}
                  className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-[#231f20] text-sm">
                      {o.full_name} ({o.class_name})
                    </h3>
                    {canManageServices ? (
                      <select
                        value={o.status}
                        onChange={(e) =>
                          handleUpdateOprecStatus(
                            o.id,
                            e.target.value as OprecApplication["status"]
                          )
                        }
                        className="px-2.5 py-1 rounded-xl border border-[#d9c17f] bg-[#fbf8ee] text-xs font-bold text-[#5e4b1f]"
                      >
                        <option value="Seleksi Berkas">Seleksi Berkas</option>
                        <option value="Wawancara">Wawancara</option>
                        <option value="Diterima">Diterima</option>
                        <option value="Cadangan">Cadangan</option>
                      </select>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                        {o.status}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    NIS: {o.nis} • WA: {o.whatsapp}
                  </p>
                  <p className="text-xs text-[#9c8238] font-semibold">
                    Pilihan 1: {o.sekbid_choice_1}
                  </p>
                  <p className="text-xs text-slate-600 italic">
                    &ldquo;{o.motivation}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 9: MANAJEMEN AKUN PENGURUS & PEMBINA (Khusus Admin Website) */}
        {activeTab === "akun" && canManageAccounts && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateStaffAccount}
              className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#e9dab0] shadow-sm space-y-4 h-fit"
            >
              <div>
                <h2 className="font-bold text-[#231f20] flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#ed1753]" />
                  Buat Akun Pengurus / Pembina
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Akun dibuat manual oleh Admin Website, lalu salin kredensial
                  untuk diberikan kepada pemegang jabatan.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#473818] mb-1">
                  Nama Lengkap *
                </label>
                <input
                  required
                  type="text"
                  value={newAccFullName}
                  onChange={(e) => setNewAccFullName(e.target.value)}
                  placeholder="Contoh: Ibu Tini Rustini / Nama Ketua"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#473818] mb-1">
                  Role / Tingkat Kewenangan *
                </label>
                <select
                  value={newAccRole}
                  onChange={(e) => setNewAccRole(e.target.value as StaffRole)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                >
                  <option value="pembina">
                    Pembina OSIS (ACC Proposal & Monitoring)
                  </option>
                  <option value="ketua">
                    Ketua / Wakil OSIS (Kabinet, Anggota, Proker, Blog)
                  </option>
                  <option value="sekretaris">
                    Sekretaris OSIS (Kabinet, Anggota, Surat, Sertifikat, Blog)
                  </option>
                  <option value="bendahara">
                    Bendahara OSIS (Keuangan Kas & Vendor)
                  </option>
                  <option value="anggota">
                    Anggota Pengurus Biasa (Mode Baca / Read-Only)
                  </option>
                  <option value="admin_web">
                    Admin Website (Manajemen Akun & Sistem)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#473818] mb-1">
                  Label Jabatan Spesifik
                </label>
                <input
                  type="text"
                  value={newAccPosition}
                  onChange={(e) => setNewAccPosition(e.target.value)}
                  placeholder="Contoh: Sekretaris Umum 2026/2027"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#473818] mb-1">
                    Username Login *
                  </label>
                  <input
                    required
                    type="text"
                    value={newAccUsername}
                    onChange={(e) => setNewAccUsername(e.target.value)}
                    placeholder="sekretaris.osis"
                    className="w-full px-3 py-2 rounded-xl border border-[#d9c17f] text-sm lowercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#473818] mb-1">
                    Password *
                  </label>
                  <input
                    required
                    type="text"
                    value={newAccPassword}
                    onChange={(e) => setNewAccPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="w-full px-3 py-2 rounded-xl border border-[#d9c17f] text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-sm font-bold"
              >
                Buat Akun & Simpan
              </button>
            </form>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e9dab0] shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#f5eed8] flex items-center justify-between">
                <h3 className="font-bold text-[#231f20] text-sm">
                  Daftar Akun Terdaftar ({staffAccounts.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Klik Salin Akses untuk kirim ke WhatsApp pengurus
                </span>
              </div>

              <div className="divide-y divide-[#f5eed8]">
                {staffAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#231f20] text-sm">
                          {acc.full_name}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#f5eed8] text-[#7a6328] font-bold">
                          {ROLE_LABELS[acc.role]}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            acc.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {acc.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                      <p className="text-slate-500 mt-1">
                        Jabatan: {acc.position_title} • Username:{" "}
                        <strong className="font-mono text-[#231f20]">
                          {acc.username}
                        </strong>{" "}
                        • Pass:{" "}
                        <strong className="font-mono text-[#6d333a]">
                          {acc.password || "••••••"}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleCopyCredentials(acc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fbf8ee] hover:bg-[#f5eed8] border border-[#d9c17f] text-[#5e4b1f] font-bold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Salin Akses
                      </button>
                      <button
                        onClick={() => handleToggleAccountActive(acc)}
                        className={`px-3 py-1.5 rounded-xl font-bold border ${
                          acc.is_active
                            ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {acc.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
