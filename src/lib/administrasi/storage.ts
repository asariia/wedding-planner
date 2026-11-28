import {
  DEFAULT_PROFILE,
  DOCUMENTS,
  EMPTY_META,
  GROUP_KEYS,
  HANDLED_OPTIONS,
  INITIAL_MILESTONES,
  initialStatuses,
  type AdminDocument,
  type AdminProfile,
  type GroupKey,
  type HandledAt,
  type MetaMap,
  type Milestone,
  type Party,
  type Status,
  type StatusMap,
} from "./data";

// Penyimpanan sementara di browser. Ganti dengan database saat backend
// diputuskan (SPEC §12); bentuk data sengaja sama dengan model di data.ts.
const KEY = "wedding-planner:administrasi:v1";

export type PersistedState = {
  statuses: StatusMap;
  profile: AdminProfile;
  milestones: Milestone[];
  customDocs: AdminDocument[];
  meta: MetaMap;
};

const STATUSES: Status[] = ["belum", "proses", "selesai", "na"];
const MILESTONE_STATUSES = ["belum", "proses", "selesai"];
const APPLIES: AdminDocument["appliesTo"][] = ["both", "cpp", "cpw"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function loadCustomDocs(raw: unknown): AdminDocument[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(DOCUMENTS.map((d) => d.id));
  const out: AdminDocument[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = str(item.id, 64);
    const title = str(item.title, 200).trim();
    if (!id.startsWith("custom-") || !title || seen.has(id)) continue;
    if (!GROUP_KEYS.includes(item.group as GroupKey)) continue;
    if (!HANDLED_OPTIONS.includes(item.handledAt as HandledAt)) continue;
    seen.add(id);
    out.push({
      id,
      title,
      group: item.group as GroupKey,
      handledAt: item.handledAt as HandledAt,
      // Data dari build lama (satu status) tidak punya appliesTo: anggap untuk keduanya.
      appliesTo: APPLIES.includes(item.appliesTo as AdminDocument["appliesTo"])
        ? (item.appliesTo as AdminDocument["appliesTo"])
        : "both",
      isCustom: true,
    });
  }
  return out;
}

/** Baca & bersihkan data tersimpan. Nilai yang rusak/tidak dikenal jatuh ke default. */
export function loadState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return null;

    const customDocs = loadCustomDocs(data.customDocs);
    const docs = [...DOCUMENTS, ...customDocs];

    const statuses = initialStatuses(docs);
    if (isRecord(data.statuses)) {
      for (const doc of docs) {
        const saved = data.statuses[doc.id];
        // Format satu status (build lama): berlaku untuk kedua pihak.
        if (typeof saved === "string" && STATUSES.includes(saved as Status)) {
          statuses[doc.id] = { cpp: saved as Status, cpw: saved as Status };
          continue;
        }
        if (!isRecord(saved)) continue;
        for (const party of ["cpp", "cpw"] as Party[]) {
          const s = saved[party];
          if (typeof s === "string" && STATUSES.includes(s as Status)) {
            statuses[doc.id][party] = s as Status;
          }
        }
      }
    }

    const meta: MetaMap = {};
    if (isRecord(data.meta)) {
      for (const doc of docs) {
        const m = data.meta[doc.id];
        if (!isRecord(m)) continue;
        const deadline = str(m.deadline, 10);
        meta[doc.id] = {
          deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : EMPTY_META.deadline,
          pic: str(m.pic, 80),
          note: str(m.note, 1000),
        };
      }
    }

    const profile = { ...DEFAULT_PROFILE };
    if (isRecord(data.profile)) {
      for (const k of Object.keys(profile) as (keyof AdminProfile)[]) {
        if (typeof data.profile[k] === "boolean") profile[k] = data.profile[k];
      }
    }

    const savedMilestones = Array.isArray(data.milestones) ? data.milestones : [];
    const milestones = INITIAL_MILESTONES.map((m) => {
      const found = savedMilestones.find((x) => isRecord(x) && x.key === m.key);
      if (!isRecord(found)) return m;
      return {
        ...m,
        status:
          typeof found.status === "string" &&
          MILESTONE_STATUSES.includes(found.status)
            ? (found.status as Milestone["status"])
            : m.status,
        date: typeof found.date === "string" ? found.date : m.date,
      };
    });

    return { statuses, profile, milestones, customDocs, meta };
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Mode privat / kuota penuh: abaikan, aplikasi tetap jalan tanpa penyimpanan.
  }
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // abaikan
  }
}
