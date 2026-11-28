import {
  DEFAULT_PROFILE,
  DOCUMENTS,
  INITIAL_MILESTONES,
  initialStatuses,
  type AdminProfile,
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
};

const STATUSES: Status[] = ["belum", "proses", "selesai", "na"];
const MILESTONE_STATUSES = ["belum", "proses", "selesai"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** Baca & bersihkan data tersimpan. Nilai yang rusak/tidak dikenal jatuh ke default. */
export function loadState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return null;

    const statuses = initialStatuses();
    if (isRecord(data.statuses)) {
      for (const doc of DOCUMENTS) {
        const saved = data.statuses[doc.id];
        if (!isRecord(saved)) continue;
        for (const party of ["cpp", "cpw"] as Party[]) {
          const s = saved[party];
          if (typeof s === "string" && STATUSES.includes(s as Status)) {
            statuses[doc.id][party] = s as Status;
          }
        }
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

    return { statuses, profile, milestones };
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
