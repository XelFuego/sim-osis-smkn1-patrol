export const STORAGE_KEYS = {
  staffAccounts: "sim_osis_v3_staff_accounts",
  periods: "sim_osis_v3_periods",
  members: "sim_osis_v3_members",
  prokers: "sim_osis_v3_prokers",
  letters: "sim_osis_v3_letters",
  transactions: "sim_osis_v3_transactions",
  aspirations: "sim_osis_v3_aspirations",
  oprec: "sim_osis_v3_oprec",
  certificates: "sim_osis_v3_certificates",
  vendors: "sim_osis_v3_vendors",
  blogPosts: "sim_osis_v3_blog_posts",
  deletedIds: "sim_osis_v3_deleted_ids",
} as const;

export function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getDeletedIds(): Set<string> {
  const list = loadFromStorage<string[]>(STORAGE_KEYS.deletedIds, []);
  return new Set(list);
}

export function markIdDeleted(id: string): void {
  const current = getDeletedIds();
  current.add(id);
  saveToStorage(STORAGE_KEYS.deletedIds, Array.from(current));
}

export function unmarkIdDeleted(id: string): void {
  const current = getDeletedIds();
  if (current.has(id)) {
    current.delete(id);
    saveToStorage(STORAGE_KEYS.deletedIds, Array.from(current));
  }
}

export function mergeRemoteWithLocal<T extends { id: string }>(
  remoteItems: T[],
  localItems: T[],
  deletedIds: Set<string>,
  localPrefixes: string[]
): T[] {
  const cleanRemote = remoteItems.filter((item) => !deletedIds.has(item.id));
  const remoteIds = new Set(cleanRemote.map((item) => item.id));
  const unsyncedLocal = localItems.filter(
    (item) =>
      !deletedIds.has(item.id) &&
      !remoteIds.has(item.id) &&
      localPrefixes.some((prefix) => item.id.startsWith(prefix))
  );
  return [...unsyncedLocal, ...cleanRemote];
}
