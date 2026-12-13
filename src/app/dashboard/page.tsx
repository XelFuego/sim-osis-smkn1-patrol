"use client";

import React, { useEffect, useState, useRef } from "react";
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
  EyeOff,
  KeyRound,
  AlertTriangle,
  HelpCircle,
  ImagePlus,
  X,
  RefreshCw,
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
import {
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
  getDeletedIds,
  markIdDeleted,
  unmarkIdDeleted,
  mergeRemoteWithLocal,
} from "@/lib/storage";

const SESSION_STORAGE_KEY = "sim_osis_staff_session_v3";

function normalizeAccountRole(role?: string): StaffRole {
  const r = (role || "").trim().toLowerCase();
  if (
    r === "admin_web" ||
    r === "admin web" ||
    r === "admin website" ||
    r === "admin"
  ) {
    return "admin_web";
  }
  if (r === "pembina") return "pembina";
  if (r === "ketua" || r === "wakil") return "ketua";
  if (r === "sekretaris") return "sekretaris";
  if (r === "bendahara") return "bendahara";
  return "anggota";
}

function mergeStaffAccounts(
  remoteItems: StaffAccount[],
  localItems: StaffAccount[],
  deletedIds: Set<string>
): StaffAccount[] {
  const cleanRemote = remoteItems
    .filter((item) => !deletedIds.has(item.id))
    .map((item) => ({
      ...item,
      role: normalizeAccountRole(item.role),
      is_active: item.is_active !== false,
    }));

  const remoteUsernames = new Set(
    cleanRemote.map((item) => item.username.trim().toLowerCase())
  );
  const remoteIds = new Set(cleanRemote.map((item) => item.id));

  const unsyncedLocal = localItems
    .filter(
      (item) =>
        !deletedIds.has(item.id) &&
        !remoteIds.has(item.id) &&
        !remoteUsernames.has(item.username.trim().toLowerCase())
    )
    .map((item) => ({
      ...item,
      role: normalizeAccountRole(item.role),
      is_active: item.is_active !== false,
    }));

  return [...unsyncedLocal, ...cleanRemote];
}

// Helper kompresi foto agar ukuran ringan & aman disimpan di localStorage / Supabase
function compressImageFile(file: File, maxWidth = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Gagal memproses gambar"));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.readAsDataURL(file);
  });
}

export default function DashboardPage() {
  // Auth Session State
  const [currentUser, setCurrentUser] = useState<StaffAccount | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Change Password Modal (For any logged-in user)
  const [showChangePwdModal, setShowChangePwdModal] = useState(false);
  const [oldPwdInput, setOldPwdInput] = useState("");
  const [newPwdInput, setNewPwdInput] = useState("");
  const [confirmPwdInput, setConfirmPwdInput] = useState("");
  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [changePwdError, setChangePwdError] = useState("");

  // Admin Web: Reset Password Modal for specific user
  const [resetTargetAcc, setResetTargetAcc] = useState<StaffAccount | null>(null);
  const [resetNewPwd, setResetNewPwd] = useState("");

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
    setTimeout(() => setToastMsg(""), 3800);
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
  const [newBlogImageUrl, setNewBlogImageUrl] = useState("");
  const [blogImageLoading, setBlogImageLoading] = useState(false);
  const blogFileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Hydrate saved session and local persistent data on mount
  useEffect(() => {
    const deleted = getDeletedIds();

    const savedAccounts = loadFromStorage<StaffAccount[]>(
      STORAGE_KEYS.staffAccounts,
      INITIAL_STAFF_ACCOUNTS
    )
      .filter((a) => !deleted.has(a.id))
      .map((a) => ({
        ...a,
        role: normalizeAccountRole(a.role),
        is_active: a.is_active !== false,
      }));
    setStaffAccounts(savedAccounts);

    const savedPeriods = loadFromStorage<Period[]>(
      STORAGE_KEYS.periods,
      INITIAL_PERIODS
    );
    if (savedPeriods.length > 0) {
      setPeriods(savedPeriods);
      const act = savedPeriods.find((p) => p.is_active) || savedPeriods[0];
      if (act) setSelectedPeriodId(act.id);
    }

    setMembers(
      loadFromStorage<Member[]>(STORAGE_KEYS.members, INITIAL_MEMBERS).filter(
        (m) => !deleted.has(m.id)
      )
    );
    setProkers(
      loadFromStorage<Proker[]>(STORAGE_KEYS.prokers, INITIAL_PROKERS).filter(
        (p) => !deleted.has(p.id)
      )
    );
    setLetters(
      loadFromStorage<Letter[]>(STORAGE_KEYS.letters, INITIAL_LETTERS).filter(
        (l) => !deleted.has(l.id)
      )
    );
    setTransactions(
      loadFromStorage<Transaction[]>(
        STORAGE_KEYS.transactions,
        INITIAL_TRANSACTIONS
      ).filter((t) => !deleted.has(t.id))
    );
    setAspirations(
      loadFromStorage<Aspiration[]>(
        STORAGE_KEYS.aspirations,
        INITIAL_ASPIRATIONS
      ).filter((a) => !deleted.has(a.id))
    );
    setOprecList(
      loadFromStorage<OprecApplication[]>(
        STORAGE_KEYS.oprec,
        INITIAL_OPREC
      ).filter((o) => !deleted.has(o.id))
    );
    setCertificates(
      loadFromStorage<Certificate[]>(
        STORAGE_KEYS.certificates,
        INITIAL_CERTIFICATES
      ).filter((c) => !deleted.has(c.id))
    );
    setVendors(
      loadFromStorage<Vendor[]>(STORAGE_KEYS.vendors, INITIAL_VENDORS).filter(
        (v) => !deleted.has(v.id)
      )
    );
    setBlogPosts(
      loadFromStorage<BlogPost[]>(
        STORAGE_KEYS.blogPosts,
        INITIAL_BLOG_POSTS
      ).filter((b) => !deleted.has(b.id))
    );

    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StaffAccount;
        if (parsed && parsed.username && parsed.role) {
          // Verify account still exists and is active
          const latestAcc = savedAccounts.find(
            (a) => a.username.toLowerCase() === parsed.username.toLowerCase()
          );
          if (latestAcc && latestAcc.is_active) {
            const safeSession = { ...latestAcc };
            delete safeSession.password;
            setCurrentUser(safeSession);
          } else if (!latestAcc && parsed.id) {
            localStorage.removeItem(SESSION_STORAGE_KEY);
          } else {
            setCurrentUser(parsed);
          }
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

      const deleted = getDeletedIds();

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
          .select("*"),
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
        const localAccs = loadFromStorage<StaffAccount[]>(
          STORAGE_KEYS.staffAccounts,
          INITIAL_STAFF_ACCOUNTS
        );
        const merged = mergeStaffAccounts(
          resAccounts.data as StaffAccount[],
          localAccs,
          deleted
        );
        setStaffAccounts(merged);
        saveToStorage(STORAGE_KEYS.staffAccounts, merged);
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
        saveToStorage(STORAGE_KEYS.periods, mapped);
        const active = mapped.find((p) => p.is_active) || mapped[0];
        if (active) setSelectedPeriodId(active.id);
      }
      if (resMembers.data && resMembers.data.length > 0) {
        const localM = loadFromStorage<Member[]>(
          STORAGE_KEYS.members,
          INITIAL_MEMBERS
        );
        const merged = mergeRemoteWithLocal(
          resMembers.data as Member[],
          localM,
          deleted,
          ["m-"]
        );
        setMembers(merged);
        saveToStorage(STORAGE_KEYS.members, merged);
      }
      if (resProkers.data && resProkers.data.length > 0) {
        const localP = loadFromStorage<Proker[]>(
          STORAGE_KEYS.prokers,
          INITIAL_PROKERS
        );
        const merged = mergeRemoteWithLocal(
          resProkers.data as Proker[],
          localP,
          deleted,
          ["p-"]
        );
        setProkers(merged);
        saveToStorage(STORAGE_KEYS.prokers, merged);
      }
      if (resLetters.data && resLetters.data.length > 0) {
        const localL = loadFromStorage<Letter[]>(
          STORAGE_KEYS.letters,
          INITIAL_LETTERS
        );
        const merged = mergeRemoteWithLocal(
          resLetters.data as Letter[],
          localL,
          deleted,
          ["l-"]
        );
        setLetters(merged);
        saveToStorage(STORAGE_KEYS.letters, merged);
      }
      if (resTx.data && resTx.data.length > 0) {
        const localT = loadFromStorage<Transaction[]>(
          STORAGE_KEYS.transactions,
          INITIAL_TRANSACTIONS
        );
        const merged = mergeRemoteWithLocal(
          resTx.data as Transaction[],
          localT,
          deleted,
          ["t-"]
        );
        setTransactions(merged);
        saveToStorage(STORAGE_KEYS.transactions, merged);
      }
      if (resAsp.data && resAsp.data.length > 0) {
        const localA = loadFromStorage<Aspiration[]>(
          STORAGE_KEYS.aspirations,
          INITIAL_ASPIRATIONS
        );
        const merged = mergeRemoteWithLocal(
          resAsp.data as Aspiration[],
          localA,
          deleted,
          ["a-", "local-"]
        );
        setAspirations(merged);
        saveToStorage(STORAGE_KEYS.aspirations, merged);
      }
      if (resOprec.data && resOprec.data.length > 0) {
        const localO = loadFromStorage<OprecApplication[]>(
          STORAGE_KEYS.oprec,
          INITIAL_OPREC
        );
        const merged = mergeRemoteWithLocal(
          resOprec.data as OprecApplication[],
          localO,
          deleted,
          ["o-"]
        );
        setOprecList(merged);
        saveToStorage(STORAGE_KEYS.oprec, merged);
      }
      if (resCerts.data && resCerts.data.length > 0) {
        const localC = loadFromStorage<Certificate[]>(
          STORAGE_KEYS.certificates,
          INITIAL_CERTIFICATES
        );
        const merged = mergeRemoteWithLocal(
          resCerts.data as Certificate[],
          localC,
          deleted,
          ["c-"]
        );
        setCertificates(merged);
        saveToStorage(STORAGE_KEYS.certificates, merged);
      }
      if (resVendors.data && resVendors.data.length > 0) {
        const localV = loadFromStorage<Vendor[]>(
          STORAGE_KEYS.vendors,
          INITIAL_VENDORS
        );
        const merged = mergeRemoteWithLocal(
          resVendors.data as Vendor[],
          localV,
          deleted,
          ["v-"]
        );
        setVendors(merged);
        saveToStorage(STORAGE_KEYS.vendors, merged);
      }
      if (resBlogs.data && resBlogs.data.length > 0) {
        const localB = loadFromStorage<BlogPost[]>(
          STORAGE_KEYS.blogPosts,
          INITIAL_BLOG_POSTS
        );
        const merged = mergeRemoteWithLocal(
          resBlogs.data as BlogPost[],
          localB,
          deleted,
          ["b-"]
        );
        setBlogPosts(merged);
        saveToStorage(STORAGE_KEYS.blogPosts, merged);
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

    const deleted = getDeletedIds();

    // Check Supabase first if configured
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("staff_accounts")
        .select("*")
        .ilike("username", uname)
        .maybeSingle();

      if (data) {
        const acc = data as StaffAccount;
        if (deleted.has(acc.id)) {
          setLoginError(
            "Akun ini telah dihapus oleh Admin Website. Hubungi Admin OSIS."
          );
          setLoginLoading(false);
          return;
        }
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
          setLoginError(
            "Password salah. Jika lupa sandi, silakan hubungi Admin Website."
          );
          setLoginLoading(false);
          return;
        }
      }
    }

    // Check against latest persistent local staffAccounts
    const latestAccounts = loadFromStorage<StaffAccount[]>(
      STORAGE_KEYS.staffAccounts,
      staffAccounts
    ).filter((a) => !deleted.has(a.id));

    const localAcc = latestAccounts.find(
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
      setLoginError(
        "Password tidak sesuai. Jika lupa sandi, klik 'Lupa sandi?' untuk menghubungi Admin Website."
      );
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
    // Hanya hapus sesi login, JANGAN hapus data tersimpan
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    setLoginPassword("");
    setActiveTab("overview");
  };

  // Change Password Handler (Self-service for logged-in user)
  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePwdError("");
    if (!currentUser) return;

    const latestAccounts = loadFromStorage<StaffAccount[]>(
      STORAGE_KEYS.staffAccounts,
      staffAccounts
    );
    const targetAcc = latestAccounts.find(
      (a) => a.username.toLowerCase() === currentUser.username.toLowerCase()
    );

    if (!targetAcc) {
      setChangePwdError("Data akun tidak ditemukan.");
      return;
    }

    if (targetAcc.password && oldPwdInput.trim() !== targetAcc.password) {
      setChangePwdError("Kata sandi lama tidak sesuai.");
      return;
    }

    if (newPwdInput.trim().length < 4) {
      setChangePwdError("Kata sandi baru minimal 4 karakter.");
      return;
    }

    if (newPwdInput.trim() !== confirmPwdInput.trim()) {
      setChangePwdError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    const updatedPassword = newPwdInput.trim();
    const updatedList = latestAccounts.map((a) =>
      a.id === targetAcc.id ? { ...a, password: updatedPassword } : a
    );
    setStaffAccounts(updatedList);
    saveToStorage(STORAGE_KEYS.staffAccounts, updatedList);

    if (isSupabaseConfigured && supabase && !targetAcc.id.startsWith("acc-")) {
      await supabase
        .from("staff_accounts")
        .update({ password: updatedPassword })
        .eq("id", targetAcc.id);
    }

    setOldPwdInput("");
    setNewPwdInput("");
    setConfirmPwdInput("");
    setShowChangePwdModal(false);
    notify("Kata sandi berhasil diubah & tersimpan permanen!");
  };

  // Admin Web: Reset Password for any user
  const handleAdminResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAccounts || !resetTargetAcc || !resetNewPwd.trim()) return;

    const updatedPassword = resetNewPwd.trim();
    setStaffAccounts((prev) => {
      const next = prev.map((a) =>
        a.id === resetTargetAcc.id ? { ...a, password: updatedPassword } : a
      );
      saveToStorage(STORAGE_KEYS.staffAccounts, next);
      return next;
    });

    if (
      isSupabaseConfigured &&
      supabase &&
      !resetTargetAcc.id.startsWith("acc-")
    ) {
      await supabase
        .from("staff_accounts")
        .update({ password: updatedPassword })
        .eq("id", resetTargetAcc.id);
    }

    notify(
      `Sandi akun ${resetTargetAcc.full_name} berhasil direset menjadi "${updatedPassword}".`
    );
    setResetTargetAcc(null);
    setResetNewPwd("");
  };

  // RBAC Permission Helpers
  const role: StaffRole = currentUser?.role || "anggota";
  const isAdminWeb = role === "admin_web";
  const isPembina = role === "pembina";
  const isKetua = role === "ketua";
  const isSekretaris = role === "sekretaris";
  const isBendahara = role === "bendahara";

  // Strict per-BPH editing permissions (Admin Web has full override)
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

  // Filtered items by selected period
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

    setPeriods((prev) => {
      const next = prev.map((p) => (p.id === activePeriodObj.id ? updated : p));
      saveToStorage(STORAGE_KEYS.periods, next);
      return next;
    });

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

    let createdMember: Member = {
      id: `m-${Date.now()}`,
      ...payload,
      period_id: selectedPeriodId,
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("members")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdMember = data as Member;
      }
    }

    setMembers((prev) => {
      const next = [...prev, createdMember];
      saveToStorage(STORAGE_KEYS.members, next);
      return next;
    });

    setNewMemberName("");
    setNewMemberNis("");
    setNewMemberClass("");
    setNewMemberRole("");
    setNewMemberPhone("");
    notify("Pengurus baru berhasil ditambahkan ke struktur!");
  };

  const handleDeleteMember = async (id: string) => {
    if (!canEditCabinetAndStructure) return;
    if (!window.confirm("Hapus anggota pengurus ini dari struktur?")) return;

    markIdDeleted(id);
    setMembers((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveToStorage(STORAGE_KEYS.members, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("m-")) {
      await supabase.from("members").delete().eq("id", id);
    }
    notify("Data pengurus dihapus permanen.");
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

    let createdProker: Proker = {
      id: `p-${Date.now()}`,
      ...payload,
      period_id: selectedPeriodId,
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("prokers")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdProker = data as Proker;
      }
    }

    setProkers((prev) => {
      const next = [createdProker, ...prev];
      saveToStorage(STORAGE_KEYS.prokers, next);
      return next;
    });

    setNewProkerTitle("");
    setNewProkerDesc("");
    notify("Program kerja berhasil ditambahkan!");
  };

  const handleUpdateProkerStatus = async (
    id: string,
    updates: Partial<Proker>
  ) => {
    if (!canEditProker && !canApproveProker) return;
    setProkers((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      saveToStorage(STORAGE_KEYS.prokers, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("p-")) {
      await supabase.from("prokers").update(updates).eq("id", id);
    }
    notify("Status program kerja diperbarui.");
  };

  const handleDeleteProker = async (id: string) => {
    if (!canEditProker) return;
    if (!window.confirm("Hapus program kerja ini secara permanen?")) return;

    markIdDeleted(id);
    setProkers((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveToStorage(STORAGE_KEYS.prokers, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("p-")) {
      await supabase.from("prokers").delete().eq("id", id);
    }
    notify("Program kerja berhasil dihapus.");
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

    let createdLetter: Letter = {
      id: `l-${Date.now()}`,
      ...payload,
      period_id: selectedPeriodId,
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("letters")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdLetter = data as Letter;
      }
    }

    setLetters((prev) => {
      const next = [createdLetter, ...prev];
      saveToStorage(STORAGE_KEYS.letters, next);
      return next;
    });

    setNewLetterSubject("");
    setNewLetterTarget("");
    notify(`Surat tercatat dengan nomor ${autoNumber}`);
  };

  const handleDeleteLetter = async (id: string) => {
    if (!canEditSecretariat) return;
    if (!window.confirm("Hapus arsip surat ini secara permanen?")) return;

    markIdDeleted(id);
    setLetters((prev) => {
      const next = prev.filter((l) => l.id !== id);
      saveToStorage(STORAGE_KEYS.letters, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("l-")) {
      await supabase.from("letters").delete().eq("id", id);
    }
    notify("Arsip surat dihapus.");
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

    let createdTx: Transaction = {
      id: `t-${Date.now()}`,
      ...payload,
      period_id: selectedPeriodId,
    };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("transactions")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdTx = data as Transaction;
      }
    }

    setTransactions((prev) => {
      const next = [createdTx, ...prev];
      saveToStorage(STORAGE_KEYS.transactions, next);
      return next;
    });

    setNewTxDesc("");
    setNewTxAmount("");
    notify("Transaksi kas OSIS berhasil dicatat!");
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!canEditFinance) return;
    if (!window.confirm("Hapus transaksi ini dari pembukuan?")) return;

    markIdDeleted(id);
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveToStorage(STORAGE_KEYS.transactions, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("t-")) {
      await supabase.from("transactions").delete().eq("id", id);
    }
    notify("Transaksi dihapus permanen dari pembukuan.");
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

    let createdVendor: Vendor = { id: `v-${Date.now()}`, ...payload };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("vendors")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdVendor = data as Vendor;
      }
    }

    setVendors((prev) => {
      const next = [createdVendor, ...prev];
      saveToStorage(STORAGE_KEYS.vendors, next);
      return next;
    });

    setNewVendorName("");
    setNewVendorContact("");
    setNewVendorNotes("");
    notify("Vendor rekanan ditambahkan.");
  };

  const handleDeleteVendor = async (id: string) => {
    if (!canEditVendors) return;
    if (!window.confirm("Hapus data vendor rekanan ini?")) return;

    markIdDeleted(id);
    setVendors((prev) => {
      const next = prev.filter((v) => v.id !== id);
      saveToStorage(STORAGE_KEYS.vendors, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("v-")) {
      await supabase.from("vendors").delete().eq("id", id);
    }
    notify("Data vendor berhasil dihapus.");
  };

  const handleBlogPhotoSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Pilih file gambar (JPG, PNG, WEBP).");
      return;
    }
    setBlogImageLoading(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 1200, 0.82);
      setNewBlogImageUrl(compressedDataUrl);
      notify("Foto dokumentasi siap dilampirkan!");
    } catch {
      notify("Gagal memproses foto. Coba gunakan foto lain atau link URL.");
    } finally {
      setBlogImageLoading(false);
    }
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
      image_url: newBlogImageUrl.trim() || undefined,
      author_name: currentUser?.full_name || "Pengurus OSIS",
      author_role: currentUser?.position_title || ROLE_LABELS[role],
      is_published: true,
      published_date: new Date().toISOString().slice(0, 10),
    };

    let createdPost: BlogPost = { id: `b-${Date.now()}`, ...payload };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("blog_posts")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdPost = data as BlogPost;
      } else if (error && payload.image_url) {
        const { image_url: _img, ...payloadWithoutImage } = payload;
        const retry = await supabase
          .from("blog_posts")
          .insert([payloadWithoutImage])
          .select()
          .single();
        if (retry.data) {
          createdPost = {
            ...(retry.data as BlogPost),
            image_url: payload.image_url,
          };
        }
      }
    }

    setBlogPosts((prev) => {
      const next = [createdPost, ...prev];
      const savedOk = saveToStorage(STORAGE_KEYS.blogPosts, next);
      if (!savedOk) {
        notify(
          "Artikel diterbitkan, namun ukuran foto terlalu besar untuk penyimpanan browser."
        );
      }
      return next;
    });

    setNewBlogTitle("");
    setNewBlogExcerpt("");
    setNewBlogContent("");
    setNewBlogImageUrl("");
    if (blogFileInputRef.current) {
      blogFileInputRef.current.value = "";
    }
    notify("Artikel & foto berhasil diterbitkan ke halaman depan!");
  };

  const handleDeleteBlog = async (id: string) => {
    if (!canEditBlog) return;
    if (!window.confirm("Hapus artikel / berita ini secara permanen?")) return;

    markIdDeleted(id);
    setBlogPosts((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveToStorage(STORAGE_KEYS.blogPosts, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("b-")) {
      await supabase.from("blog_posts").delete().eq("id", id);
    }
    notify("Artikel blog dihapus permanen.");
  };

  const handleReplyAspiration = async (id: string) => {
    if (!canManageServices) return;
    const text = replyDrafts[id];
    if (!text || !text.trim()) return;

    setAspirations((prev) => {
      const next = prev.map((a) =>
        a.id === id
          ? { ...a, status: "Ditanggapi" as const, reply: text.trim() }
          : a
      );
      saveToStorage(STORAGE_KEYS.aspirations, next);
      return next;
    });

    if (isSupabaseConfigured && supabase && !id.startsWith("a-")) {
      await supabase
        .from("aspirations")
        .update({ status: "Ditanggapi", reply: text.trim() })
        .eq("id", id);
    }
    notify("Tanggapan aspirasi terkirim.");
  };

  const handleDeleteAspiration = async (id: string) => {
    if (!canManageServices) return;
    if (!window.confirm("Hapus aspirasi siswa ini?")) return;

    markIdDeleted(id);
    setAspirations((prev) => {
      const next = prev.filter((a) => a.id !== id);
      saveToStorage(STORAGE_KEYS.aspirations, next);
      return next;
    });
    if (
      isSupabaseConfigured &&
      supabase &&
      !id.startsWith("a-") &&
      !id.startsWith("local-")
    ) {
      await supabase.from("aspirations").delete().eq("id", id);
    }
    notify("Aspirasi dihapus.");
  };

  const handleUpdateOprecStatus = async (
    id: string,
    status: OprecApplication["status"]
  ) => {
    if (!canManageServices) return;
    setOprecList((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, status } : o));
      saveToStorage(STORAGE_KEYS.oprec, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("o-")) {
      await supabase.from("oprec_applications").update({ status }).eq("id", id);
    }
    notify(`Status pendaftar diubah menjadi ${status}.`);
  };

  const handleDeleteOprec = async (id: string) => {
    if (!canManageServices) return;
    if (!window.confirm("Hapus data pendaftar Oprec ini?")) return;

    markIdDeleted(id);
    setOprecList((prev) => {
      const next = prev.filter((o) => o.id !== id);
      saveToStorage(STORAGE_KEYS.oprec, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("o-")) {
      await supabase.from("oprec_applications").delete().eq("id", id);
    }
    notify("Data pendaftar Oprec dihapus.");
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

    let createdCert: Certificate = { id: `c-${Date.now()}`, ...payload };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from("certificates")
        .insert([payload])
        .select()
        .single();
      if (data) {
        createdCert = data as Certificate;
      }
    }

    setCertificates((prev) => {
      const next = [createdCert, ...prev];
      saveToStorage(STORAGE_KEYS.certificates, next);
      return next;
    });

    setNewCertName("");
    notify(`E-Sertifikat ${payload.cert_code} berhasil diterbitkan!`);
  };

  const handleDeleteCertificate = async (id: string) => {
    if (!canEditSecretariat) return;
    if (!window.confirm("Hapus arsip E-Sertifikat terdaftar ini?")) return;

    markIdDeleted(id);
    setCertificates((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveToStorage(STORAGE_KEYS.certificates, next);
      return next;
    });
    if (isSupabaseConfigured && supabase && !id.startsWith("c-")) {
      await supabase.from("certificates").delete().eq("id", id);
    }
    notify("Arsip E-Sertifikat berhasil dihapus.");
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

    const normalizedUsername = newAccUsername
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ".");

    const activeDuplicate = staffAccounts.some(
      (a) => a.username.trim().toLowerCase() === normalizedUsername
    );
    if (activeDuplicate) {
      notify("Gagal membuat akun: Username sudah dipakai oleh akun terdaftar.");
      return;
    }

    const payload = {
      username: normalizedUsername,
      password: newAccPassword.trim(),
      full_name: newAccFullName.trim(),
      role: newAccRole,
      position_title: newAccPosition.trim() || ROLE_LABELS[newAccRole],
      is_active: true,
      created_by: currentUser?.full_name || "Admin Website",
    };

    let createdAcc: StaffAccount = { id: `acc-${Date.now()}`, ...payload };
    let usedLocalFallback = false;

    if (isSupabaseConfigured && supabase) {
      // Bersihkan sisa baris akun lama dengan username sama jika sebelumnya pernah dihapus
      await supabase
        .from("staff_accounts")
        .delete()
        .ilike("username", normalizedUsername);

      const { data, error } = await supabase
        .from("staff_accounts")
        .insert([payload])
        .select()
        .single();

      if (!error && data) {
        createdAcc = {
          ...(data as StaffAccount),
          role: normalizeAccountRole((data as StaffAccount).role),
          is_active: (data as StaffAccount).is_active !== false,
        };
      } else {
        // Fallback upsert jika baris lama di Supabase tertahan policy DELETE
        const { data: upsertedData, error: upsertError } = await supabase
          .from("staff_accounts")
          .upsert([payload], { onConflict: "username" })
          .select()
          .single();

        if (!upsertError && upsertedData) {
          createdAcc = {
            ...(upsertedData as StaffAccount),
            role: normalizeAccountRole((upsertedData as StaffAccount).role),
            is_active: (upsertedData as StaffAccount).is_active !== false,
          };
        } else {
          usedLocalFallback = true;
        }
      }
    }

    unmarkIdDeleted(createdAcc.id);

    setStaffAccounts((prev) => {
      const filtered = prev.filter(
        (a) =>
          a.id !== createdAcc.id &&
          a.username.trim().toLowerCase() !== normalizedUsername
      );
      const next = [...filtered, createdAcc];
      saveToStorage(STORAGE_KEYS.staffAccounts, next);
      return next;
    });

    setNewAccFullName("");
    setNewAccPosition("");
    setNewAccUsername("");
    setNewAccPassword("");
    notify(
      usedLocalFallback
        ? "Akun dibuat secara lokal (cek RLS Supabase agar ikut sinkron)."
        : "Akun pengurus baru berhasil dibuat! Klik Salin Akses untuk dibagikan."
    );
  };

  const handleToggleAccountActive = async (acc: StaffAccount) => {
    if (!canManageAccounts) return;
    if (acc.username === currentUser?.username) {
      notify("Tidak dapat menonaktifkan akun yang sedang dipakai login.");
      return;
    }
    const nextStatus = !acc.is_active;
    setStaffAccounts((prev) => {
      const next = prev.map((a) =>
        a.id === acc.id ? { ...a, is_active: nextStatus } : a
      );
      saveToStorage(STORAGE_KEYS.staffAccounts, next);
      return next;
    });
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

  const handleDeleteStaffAccount = async (acc: StaffAccount) => {
    if (!canManageAccounts) return;
    if (acc.username === currentUser?.username) {
      notify("Tidak dapat menghapus akun yang sedang dipakai login.");
      return;
    }
    if (
      !window.confirm(
        `Hapus permanen akun "${acc.full_name}" (${acc.username}) dari daftar akun terdaftar?`
      )
    )
      return;

    markIdDeleted(acc.id);
    setStaffAccounts((prev) => {
      const next = prev.filter(
        (a) =>
          a.id !== acc.id &&
          a.username.trim().toLowerCase() !== acc.username.trim().toLowerCase()
      );
      saveToStorage(STORAGE_KEYS.staffAccounts, next);
      return next;
    });
    if (isSupabaseConfigured && supabase) {
      if (!acc.id.startsWith("acc-")) {
        await supabase.from("staff_accounts").delete().eq("id", acc.id);
      }
      await supabase
        .from("staff_accounts")
        .delete()
        .ilike("username", acc.username.trim());
    }
    notify(`Akun ${acc.full_name} dihapus permanen.`);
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
    const adminContacts = staffAccounts.filter(
      (a) => normalizeAccountRole(a.role) === "admin_web" && a.is_active !== false
    );

    const handleCopyForgotTemplate = () => {
      const msg = `Halo Admin Web OSIS SMK Negeri 1 Patrol, saya pengurus OSIS lupa kata sandi akun SIM-OSIS saya (Username: ${
        loginUsername.trim() || "[isi username]"
      }). Mohon bantuannya untuk reset sandi. Terima kasih.`;
      navigator.clipboard.writeText(msg);
      notify("Format pesan permintaan reset sandi disalin!");
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fbf8ee] via-white to-[#f5eed8] flex flex-col justify-center items-center p-4">
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#231f20] text-[#ffcb06] border border-[#bda55a] shadow-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {toastMsg}
          </div>
        )}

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
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#473818]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#ed1753] hover:underline"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Lupa sandi?
                </button>
              </div>
              <div className="relative">
                <input
                  required
                  type={showLoginPassword ? "text" : "password"}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan password akun"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl border border-[#d9c17f] bg-[#fbf8ee]/60 text-sm text-[#231f20] focus:outline-none focus:ring-2 focus:ring-[#bda55a]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#231f20]"
                  tabIndex={-1}
                >
                  {showLoginPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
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
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-[#6d333a] font-semibold hover:underline"
            >
              Hubungi Admin Web
            </button>
          </div>
        </div>

        {/* Modal Lupa Sandi -> Hubungi Admin Web */}
        {showForgotModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-[#d9c17f] shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#f5eed8] text-[#7a6328] flex items-center justify-center shrink-0">
                    <KeyRound className="w-5 h-5 text-[#ed1753]" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#231f20]">
                      Lupa Kata Sandi Akun
                    </h2>
                    <p className="text-xs text-[#7a6328]">
                      Prosedur Reset Sandi Pengurus OSIS
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#fbf8ee] border border-[#e9dab0] text-xs text-[#473818] leading-relaxed space-y-2">
                <p>
                  Demi keamanan sistem dan kontrol hak akses, reset kata sandi{" "}
                  <strong>tidak dapat dilakukan secara mandiri</strong> di
                  halaman login.
                </p>
                <p>
                  Silakan hubungi <strong>Admin Website OSIS</strong> secara
                  langsung (tatap muka / WhatsApp / email) dengan menyebutkan{" "}
                  <strong>Nama Lengkap, Jabatan, dan Username</strong> agar
                  Admin dapat mereset kata sandi akun kamu.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#231f20]">
                  Kontak Pengelola / Admin Website:
                </p>
                {adminContacts.map((adm) => (
                  <div
                    key={adm.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-[#231f20]">{adm.full_name}</p>
                      <p className="text-slate-500">
                        {adm.position_title} • Username:{" "}
                        <span className="font-mono font-semibold text-[#7a6328]">
                          {adm.username}
                        </span>
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 font-semibold">
                      Admin Web
                    </span>
                  </div>
                ))}
                <p className="text-xs text-slate-600">
                  Email Resmi OSIS:{" "}
                  <a
                    href={`mailto:${SCHOOL_INFO.email}?subject=Permintaan%20Reset%20Sandi%20SIM-OSIS`}
                    className="font-bold text-[#9c8238] hover:underline"
                  >
                    {SCHOOL_INFO.email}
                  </a>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCopyForgotTemplate}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Salin Format Chat Admin
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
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

      {/* Modal Ganti Sandi (Untuk semua akun pengurus yang login) */}
      {showChangePwdModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleChangeOwnPassword}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-[#d9c17f] shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#f5eed8] text-[#7a6328] flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5 text-[#9c8238]" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#231f20]">
                    Ganti Kata Sandi Akun
                  </h2>
                  <p className="text-xs text-[#7a6328]">
                    {currentUser.full_name} (@{currentUser.username})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowChangePwdModal(false);
                  setChangePwdError("");
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#473818] mb-1">
                Kata Sandi Saat Ini *
              </label>
              <div className="relative">
                <input
                  required
                  type={showOldPwd ? "text" : "password"}
                  value={oldPwdInput}
                  onChange={(e) => setOldPwdInput(e.target.value)}
                  placeholder="Masukkan sandi lama"
                  className="w-full px-3.5 py-2 pr-10 rounded-xl border border-[#d9c17f] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showOldPwd ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#473818] mb-1">
                Kata Sandi Baru *
              </label>
              <div className="relative">
                <input
                  required
                  type={showNewPwd ? "text" : "password"}
                  value={newPwdInput}
                  onChange={(e) => setNewPwdInput(e.target.value)}
                  placeholder="Minimal 4 karakter"
                  className="w-full px-3.5 py-2 pr-10 rounded-xl border border-[#d9c17f] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showNewPwd ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#473818] mb-1">
                Konfirmasi Kata Sandi Baru *
              </label>
              <input
                required
                type={showNewPwd ? "text" : "password"}
                value={confirmPwdInput}
                onChange={(e) => setConfirmPwdInput(e.target.value)}
                placeholder="Ketik ulang sandi baru"
                className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-sm"
              />
            </div>

            {changePwdError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {changePwdError}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-xs font-bold"
              >
                Simpan Sandi Baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowChangePwdModal(false);
                  setChangePwdError("");
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Reset Sandi oleh Admin Web */}
      {resetTargetAcc && canManageAccounts && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdminResetPassword}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#d9c17f] shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#231f20]">
                  Reset Sandi Pengurus (Admin Web)
                </h2>
                <p className="text-xs text-[#7a6328] mt-0.5">
                  Akun: <strong>{resetTargetAcc.full_name}</strong> (
                  {resetTargetAcc.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTargetAcc(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#473818] mb-1">
                Kata Sandi Baru untuk Pengurus *
              </label>
              <input
                required
                type="text"
                value={resetNewPwd}
                onChange={(e) => setResetNewPwd(e.target.value)}
                placeholder="Masukkan sandi baru"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d9c17f] text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#9c8238] to-[#7a6328] text-white text-xs font-bold"
              >
                Simpan & Reset Sandi
              </button>
              <button
                type="button"
                onClick={() => setResetTargetAcc(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#e9dab0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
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

          <div className="flex items-center gap-2">
            <select
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-[#d9c17f] bg-[#fbf8ee] text-xs font-semibold text-[#473818]"
            >
              {periods.map((per) => (
                <option key={per.id} value={per.id}>
                  Periode {per.name}
                </option>
              ))}
            </select>

            <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5eed8] border border-[#d9c17f] text-[#5e4b1f] text-xs font-bold">
              <Shield className="w-3.5 h-3.5 text-[#ed1753]" />
              {ROLE_LABELS[role]}
            </span>

            <button
              onClick={() => {
                setChangePwdError("");
                setOldPwdInput("");
                setNewPwdInput("");
                setConfirmPwdInput("");
                setShowChangePwdModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fbf8ee] hover:bg-[#f5eed8] border border-[#d9c17f] text-[#5e4b1f] text-xs font-semibold transition"
              title="Ganti Kata Sandi Akun"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#9c8238]" />
              <span className="hidden sm:inline">Ganti Sandi</span>
            </button>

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
                  : "Penyimpanan Lokal Aktif"}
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
                    ? "Akses Edit: Bendahara / Admin"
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

        {/* TAB 2: PROFIL KABINET, VISI & MISI (Ketua, Sekretaris & Admin Web) */}
        {activeTab === "profil" && (
          <div className="max-w-4xl mx-auto space-y-6">
            {!canEditCabinetAndStructure && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Hanya <strong>Ketua OSIS</strong>,{" "}
                <strong>Sekretaris OSIS</strong>, dan{" "}
                <strong>Admin Website</strong> yang dapat mengubah Nama Kabinet,
                Visi, dan Misi.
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

        {/* TAB 3: STRUKTUR PENGURUS (Ketua, Sekretaris & Admin Web) */}
        {activeTab === "pengurus" && (
          <div className="space-y-6">
            {!canEditCabinetAndStructure && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Penambahan dan perubahan anggota struktur
                kepengurusan hanya dapat dilakukan oleh{" "}
                <strong>Ketua OSIS</strong>,{" "}
                <strong>Sekretaris OSIS</strong>, atau{" "}
                <strong>Admin Website</strong>.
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

        {/* TAB 4: PROGRAM KERJA (Ketua, Sekretaris, Admin Web Edit/Hapus; Pembina ACC) */}
        {activeTab === "proker" && (
          <div className="space-y-6">
            {!canEditProker && !canApproveProker && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Pengelolaan jadwal program kerja
                dilakukan oleh Ketua/Sekretaris/Admin Web, dan persetujuan
                proposal oleh Pembina OSIS.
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

                        {canEditProker && (
                          <button
                            onClick={() => handleDeleteProker(p.id)}
                            className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200/70"
                            title="Hapus program kerja"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* TAB 5: KESEKRETARIATAN & E-SERTIFIKAT (Sekretaris & Admin Web) */}
        {activeTab === "surat" && (
          <div className="space-y-8">
            {!canEditSecretariat && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Penerbitan & penghapusan nomor surat dan
                e-sertifikat hanya dapat dilakukan oleh{" "}
                <strong>Sekretaris OSIS</strong> atau{" "}
                <strong>Admin Website</strong>.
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
                        {canEditSecretariat && (
                          <th className="px-4 py-3">Aksi</th>
                        )}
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
                          {canEditSecretariat && (
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleDeleteLetter(l.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                title="Hapus arsip surat"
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
                      className="p-3.5 rounded-xl bg-[#fbf8ee] border border-[#e9dab0] text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-[#231f20]">
                          {c.recipient_name}
                        </p>
                        <p className="text-[#7a6328] font-mono">{c.cert_code}</p>
                        <p className="text-slate-500 mt-0.5">{c.event_name}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        {canEditSecretariat && (
                          <button
                            onClick={() => handleDeleteCertificate(c.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            title="Hapus e-sertifikat"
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

        {/* TAB 6: KEUANGAN KAS & VENDOR (Bendahara & Admin Web) */}
        {activeTab === "keuangan" && (
          <div className="space-y-8">
            {!canEditFinance && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                Mode Baca (Read-Only): Input dan perubahan transaksi saldo kas
                OSIS hanya dapat dilakukan oleh <strong>Bendahara OSIS</strong>{" "}
                atau <strong>Admin Website</strong> demi akuntabilitas BPH.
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
                    className="p-4 rounded-2xl bg-white border border-[#e9dab0] shadow-sm flex items-start justify-between gap-2"
                  >
                    <div>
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
                    {canEditVendors && (
                      <button
                        onClick={() => handleDeleteVendor(v.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                        title="Hapus vendor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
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

                {/* Upload / Input Foto Dokumentasi */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#473818]">
                    Foto Dokumentasi / Sampul Berita
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={blogFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBlogPhotoSelect}
                      className="hidden"
                      id="blog-photo-upload"
                    />
                    <label
                      htmlFor="blog-photo-upload"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fbf8ee] hover:bg-[#f5eed8] border border-[#d9c17f] text-xs font-bold text-[#5e4b1f] cursor-pointer transition"
                    >
                      <ImagePlus className="w-4 h-4 text-[#9c8238]" />
                      {blogImageLoading
                        ? "Memproses Foto..."
                        : "Pilih Foto dari Perangkat"}
                    </label>
                    {newBlogImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewBlogImageUrl("");
                          if (blogFileInputRef.current) {
                            blogFileInputRef.current.value = "";
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus Foto
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={
                      newBlogImageUrl.startsWith("data:")
                        ? ""
                        : newBlogImageUrl
                    }
                    onChange={(e) => setNewBlogImageUrl(e.target.value)}
                    placeholder="Atau tempel URL foto langsung (https://...)"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d9c17f] text-xs"
                  />

                  {newBlogImageUrl && (
                    <div className="mt-2 rounded-2xl overflow-hidden border border-[#e9dab0] bg-[#fbf8ee]">
                      <img
                        src={newBlogImageUrl}
                        alt="Pratinjau foto artikel"
                        className="w-full max-h-48 object-cover"
                      />
                    </div>
                  )}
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
                    rows={5}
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
                  className="p-5 rounded-2xl bg-white border border-[#e9dab0] shadow-sm flex flex-col sm:flex-row items-start justify-between gap-4"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-4 flex-1">
                    {post.image_url && (
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="w-full sm:w-28 h-28 sm:h-24 rounded-xl object-cover border border-[#e9dab0] shrink-0"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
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
                  </div>
                  {canEditBlog && (
                    <button
                      onClick={() => handleDeleteBlog(post.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 shrink-0 self-end sm:self-start"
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
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#231f20]">
                      {a.sender_name} ({a.sender_class || "-"}) • {a.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#f5eed8] text-[#7a6328] font-bold">
                        {a.status}
                      </span>
                      {canManageServices && (
                        <button
                          onClick={() => handleDeleteAspiration(a.id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="Hapus aspirasi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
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
                    <div className="flex items-center gap-1.5">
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
                      {canManageServices && (
                        <button
                          onClick={() => handleDeleteOprec(o.id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="Hapus pendaftar oprec"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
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
                    placeholder="Min. 4 karakter"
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

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleCopyCredentials(acc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#fbf8ee] hover:bg-[#f5eed8] border border-[#d9c17f] text-[#5e4b1f] font-bold"
                        title="Salin username & password"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Salin Akses
                      </button>
                      <button
                        onClick={() => {
                          setResetTargetAcc(acc);
                          setResetNewPwd("");
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold"
                        title="Reset sandi akun ini"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Reset Sandi
                      </button>
                      <button
                        onClick={() => handleToggleAccountActive(acc)}
                        className={`px-2.5 py-1.5 rounded-xl font-bold border ${
                          acc.is_active
                            ? "border-amber-200 text-amber-800 hover:bg-amber-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {acc.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        onClick={() => handleDeleteStaffAccount(acc)}
                        className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title="Hapus akun terdaftar"
                      >
                        <Trash2 className="w-4 h-4" />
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
