// Modul M6 · Administrasi Nikah — tipe, data default, dan logika progress.
// Spec: docs/modules/administrasi.md

export type Party = "cpp" | "cpw";
export type Status = "belum" | "proses" | "selesai" | "na";
export type GroupKey =
  | "rt-rw"
  | "fotokopi"
  | "kelurahan"
  | "perlengkapan"
  | "kesehatan"
  | "pendaftaran";
export type HandledAt =
  | "RT/RW"
  | "Kelurahan"
  | "Kecamatan"
  | "KUA"
  | "Online"
  | "Mandiri";
export type ConditionKey =
  | "under21"
  | "divorcedOrWidowed"
  | "outOfDomicile"
  | "military";

export type AdminDocument = {
  id: string;
  group: GroupKey;
  title: string;
  formCode?: string;
  handledAt: HandledAt;
  appliesTo: "both" | Party;
  conditionKey?: ConditionKey;
  /** true untuk dokumen tambahan buatan pengguna (bisa diubah & dihapus). */
  isCustom?: boolean;
};

/** Isian tambahan per dokumen (panel detail). Tanggal dalam format yyyy-mm-dd. */
export type DocMeta = { deadline: string; pic: string; note: string };
export type MetaMap = Record<string, DocMeta>;
export const EMPTY_META: DocMeta = { deadline: "", pic: "", note: "" };

export const HANDLED_OPTIONS: HandledAt[] = [
  "RT/RW",
  "Kelurahan",
  "Kecamatan",
  "KUA",
  "Online",
  "Mandiri",
];

export const GROUP_KEYS: GroupKey[] = [
  "rt-rw",
  "fotokopi",
  "kelurahan",
  "perlengkapan",
  "kesehatan",
  "pendaftaran",
];

export const APPLIES_LABEL: Record<AdminDocument["appliesTo"], string> = {
  both: "Semua (kedua calon pengantin)",
  cpp: "Calon Pengantin Pria saja",
  cpw: "Calon Pengantin Wanita saja",
};

/** Selisih hari (b − a) antara dua tanggal yyyy-mm-dd, tanpa pengaruh zona waktu. */
export function daysBetween(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split("-").map(Number);
  const [ty, tm, td] = toISO.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

export function deadlineLabel(days: number): string {
  if (days < 0) return `Terlambat ${-days} hari`;
  if (days === 0) return "Hari ini";
  return `${days} hari lagi`;
}

export type AdminProfile = Record<ConditionKey, boolean>;

/** Status tersimpan per item: { [docId]: { cpp, cpw } } */
export type StatusMap = Record<string, Record<Party, Status>>;

export const PARTY_LABEL: Record<Party, string> = {
  cpp: "CPP",
  cpw: "CPW",
};

export const PARTY_FULL: Record<Party, string> = {
  cpp: "Calon Pengantin Pria",
  cpw: "Calon Pengantin Wanita",
};

export const STATUS_LABEL: Record<Status, string> = {
  belum: "Belum Mulai",
  proses: "Sedang Berproses",
  selesai: "Selesai",
  na: "Tidak berlaku",
};

export const GROUPS: { key: GroupKey; title: string; hint: string }[] = [
  { key: "rt-rw", title: "Tingkat RT/RW", hint: "Langkah pertama" },
  { key: "fotokopi", title: "Fotokopi dokumen", hint: "Siapkan di rumah" },
  { key: "kelurahan", title: "Surat Kelurahan / Desa", hint: "Formulir N-series" },
  { key: "perlengkapan", title: "Perlengkapan", hint: "Foto & meterai" },
  { key: "kesehatan", title: "Kesehatan", hint: "Surat sehat, vaksin, Elsimil" },
  { key: "pendaftaran", title: "Pendaftaran & lainnya", hint: "Daftar online" },
];

export const CONDITIONS: {
  key: ConditionKey;
  question: string;
  affects: string;
}[] = [
  {
    key: "under21",
    question: "Ada calon pengantin berusia di bawah 21 tahun?",
    affects: "Izin orang tua (N5)",
  },
  {
    key: "divorcedOrWidowed",
    question: "Ada yang berstatus duda / janda?",
    affects: "Akta Cerai · Akta Kematian (N6)",
  },
  {
    key: "outOfDomicile",
    question: "Mendaftar di KUA yang tidak sesuai alamat?",
    affects: "Rekomendasi Nikah (N10)",
  },
  {
    key: "military",
    question: "Ada calon pengantin TNI / POLRI?",
    affects: "Surat Izin Atasan",
  },
];

export const DEFAULT_PROFILE: AdminProfile = {
  under21: false,
  divorcedOrWidowed: false,
  outOfDomicile: false,
  military: false,
};

// 23 dokumen dari sheet asli, nama dipertahankan. Baris "Lain-lain" di sheet
// digantikan fitur item custom (belum dibangun di iterasi ini).
export const DOCUMENTS: AdminDocument[] = [
  { id: "rt-rw", group: "rt-rw", title: "Surat pengantar dari RT/RW", handledAt: "RT/RW", appliesTo: "both" },

  { id: "ktp", group: "fotokopi", title: "Fotokopi KTP", handledAt: "Mandiri", appliesTo: "both" },
  { id: "kk", group: "fotokopi", title: "Fotokopi KK", handledAt: "Mandiri", appliesTo: "both" },
  { id: "akta-lahir", group: "fotokopi", title: "Fotokopi Akta Kelahiran", handledAt: "Mandiri", appliesTo: "both" },
  { id: "ijazah", group: "fotokopi", title: "Fotokopi Ijazah terakhir", handledAt: "Mandiri", appliesTo: "both" },
  { id: "ktp-ortu", group: "fotokopi", title: "Fotokopi KTP (Orang tua)", handledAt: "Mandiri", appliesTo: "both" },
  { id: "buku-nikah-ortu", group: "fotokopi", title: "Fotokopi Buku Nikah (Orang tua)", handledAt: "Mandiri", appliesTo: "both" },
  { id: "ktp-saksi", group: "fotokopi", title: "Fotokopi KTP 2 orang saksi nikah", handledAt: "Mandiri", appliesTo: "both" },

  { id: "n1", group: "kelurahan", title: "Surat pengantar nikah dari Kepala Desa/Lurah", formCode: "N1", handledAt: "Kelurahan", appliesTo: "both" },
  { id: "n2", group: "kelurahan", title: "Surat permohonan kehendak nikah", formCode: "N2", handledAt: "Kelurahan", appliesTo: "both" },
  { id: "n3", group: "kelurahan", title: "Surat permohonan pencatatan isbat", formCode: "N3", handledAt: "Kelurahan", appliesTo: "both" },
  { id: "n4", group: "kelurahan", title: "Surat persetujuan kedua calon pengantin", formCode: "N4", handledAt: "Kelurahan", appliesTo: "both" },
  { id: "n5", group: "kelurahan", title: "Surat izin orang tua (jika usia di bawah 21 th)", formCode: "N5", handledAt: "Kelurahan", appliesTo: "both", conditionKey: "under21" },
  { id: "akta-cerai", group: "kelurahan", title: "Surat Akta Cerai (jika duda/janda cerai hidup)", handledAt: "Mandiri", appliesTo: "both", conditionKey: "divorcedOrWidowed" },
  { id: "n6", group: "kelurahan", title: "Surat Akta Kematian (jika duda/janda cerai mati)", formCode: "N6", handledAt: "Kelurahan", appliesTo: "both", conditionKey: "divorcedOrWidowed" },
  { id: "n10", group: "kelurahan", title: "Surat Rekomendasi Nikah (jika daftar di KUA tidak sesuai alamat)", formCode: "N10", handledAt: "Kecamatan", appliesTo: "both", conditionKey: "outOfDomicile" },

  { id: "foto", group: "perlengkapan", title: "Foto latar biru (2×3 = 4 lembar, 4×6 = 1 lembar)", handledAt: "Mandiri", appliesTo: "both" },
  { id: "meterai", group: "perlengkapan", title: "Meterai 10.000", handledAt: "Mandiri", appliesTo: "both" },

  { id: "sehat", group: "kesehatan", title: "Surat Keterangan Sehat", handledAt: "Mandiri", appliesTo: "both" },
  { id: "vaksin-tt", group: "kesehatan", title: "Keterangan sudah vaksin TT", handledAt: "Mandiri", appliesTo: "cpw" },
  { id: "elsimil", group: "kesehatan", title: "Sertifikat ELSIMIL (SIGA mobile)", handledAt: "Online", appliesTo: "both" },

  { id: "simkah", group: "pendaftaran", title: "Daftar Online (simkah4.kemenag.go.id)", handledAt: "Online", appliesTo: "both" },
  { id: "izin-atasan", group: "pendaftaran", title: "Surat Izin Atasan (jika calon pengantin TNI/POLRI)", handledAt: "Mandiri", appliesTo: "both", conditionKey: "military" },
];

export function initialStatuses(docs: AdminDocument[] = DOCUMENTS): StatusMap {
  return Object.fromEntries(
    docs.map((d) => [d.id, { cpp: "belum", cpw: "belum" } as Record<Party, Status>]),
  );
}

export function appliesToParty(doc: AdminDocument, party: Party): boolean {
  return doc.appliesTo === "both" || doc.appliesTo === party;
}

/** Status efektif satu sel (item × pihak). null = sel tidak berlaku untuk pihak ini. */
export function cellStatus(
  doc: AdminDocument,
  party: Party,
  statuses: StatusMap,
  profile: AdminProfile,
): Status | null {
  if (!appliesToParty(doc, party)) return null;
  if (doc.conditionKey && !profile[doc.conditionKey]) return "na";
  return statuses[doc.id]?.[party] ?? "belum";
}

/** Status gabungan item (spec §3.2), opsional dibatasi ke satu pihak. */
export function itemStatus(
  doc: AdminDocument,
  statuses: StatusMap,
  profile: AdminProfile,
  party?: Party,
): Status {
  const parties: Party[] = party ? [party] : ["cpp", "cpw"];
  const cells = parties
    .map((p) => cellStatus(doc, p, statuses, profile))
    .filter((s): s is Status => s !== null);
  const active = cells.filter((s) => s !== "na");
  if (cells.length === 0 || active.length === 0) return "na";
  if (active.every((s) => s === "selesai")) return "selesai";
  if (active.some((s) => s === "proses" || s === "selesai")) return "proses";
  return "belum";
}

export type Progress = {
  done: number;
  total: number;
  proses: number;
  belum: number;
  na: number;
};

// ---- Tampilan: Semua / Calon Pengantin Pria / Calon Pengantin Wanita ----
//
// Status disimpan per pihak (cpp & cpw), tetapi di layar setiap dokumen hanya
// menampilkan SATU status, sesuai tampilan yang dipilih:
//  - "cpp" / "cpw": status pihak itu saja
//  - "all": gabungan keduanya (semua selesai → selesai; ada yang jalan → proses)

export type View = "all" | Party;

export const VIEW_LABEL: Record<View, string> = {
  all: "Semua",
  cpp: "Calon Pengantin Pria",
  cpw: "Calon Pengantin Wanita",
};

export const VIEWS: View[] = ["all", "cpp", "cpw"];

const viewParty = (view: View): Party | undefined => (view === "all" ? undefined : view);

/** Status satu dokumen pada tampilan tertentu. null = dokumen tidak berlaku untuk pihak itu. */
export function viewStatus(
  doc: AdminDocument,
  statuses: StatusMap,
  profile: AdminProfile,
  view: View,
): Status | null {
  const party = viewParty(view);
  if (party && !appliesToParty(doc, party)) return null;
  return itemStatus(doc, statuses, profile, party);
}

/**
 * Ubah status satu dokumen dari tampilan tertentu. Tampilan "Semua" mengubah
 * kedua pihak sekaligus; tampilan pihak hanya mengubah pihak itu.
 * Pihak yang tidak berlaku untuk dokumen tidak disentuh.
 */
export function applyStatus(
  doc: AdminDocument,
  statuses: StatusMap,
  view: View,
  status: Status,
): StatusMap {
  const targets: Party[] = view === "all" ? ["cpp", "cpw"] : [view];
  const current = statuses[doc.id] ?? { cpp: "belum", cpw: "belum" };
  const next = { ...current };
  for (const party of targets) {
    if (appliesToParty(doc, party)) next[party] = status;
  }
  return { ...statuses, [doc.id]: next };
}

/**
 * Cocokkan satu dokumen dengan filter status pada tampilan tertentu.
 * Tab pihak: status pihak itu. Tab Semua: cocok bila SALAH SATU pihak yang
 * berlaku berstatus itu, sehingga konsisten dengan hitungan gabungan.
 */
export function matchesStatus(
  doc: AdminDocument,
  statuses: StatusMap,
  profile: AdminProfile,
  view: View,
  wanted: Status,
): boolean {
  if (view !== "all") return viewStatus(doc, statuses, profile, view) === wanted;
  return (["cpp", "cpw"] as Party[]).some(
    (party) => cellStatus(doc, party, statuses, profile) === wanted,
  );
}

/**
 * Hitung progress pada tampilan tertentu. "Berproses" dihitung 0.
 *
 * Tab Pria / Wanita: satu hitungan per dokumen milik pihak itu.
 * Tab Semua: PENJUMLAHAN tab Pria + tab Wanita, jadi setiap perubahan di salah
 * satu tab langsung tercermin di Semua (mis. Pria 0/17 + Wanita 1/18 = 1/35).
 */
export function computeProgress(
  docs: AdminDocument[],
  statuses: StatusMap,
  profile: AdminProfile,
  view: View = "all",
): Progress {
  if (view === "all") {
    const a = computeProgress(docs, statuses, profile, "cpp");
    const b = computeProgress(docs, statuses, profile, "cpw");
    return {
      done: a.done + b.done,
      total: a.total + b.total,
      proses: a.proses + b.proses,
      belum: a.belum + b.belum,
      na: a.na + b.na,
    };
  }
  const p: Progress = { done: 0, total: 0, proses: 0, belum: 0, na: 0 };
  for (const doc of docs) {
    const s = viewStatus(doc, statuses, profile, view);
    if (s === null) continue;
    if (s === "na") {
      p.na += 1;
      continue;
    }
    p.total += 1;
    if (s === "selesai") p.done += 1;
    else if (s === "proses") p.proses += 1;
    else p.belum += 1;
  }
  return p;
}

// ---- Milestone ----------------------------------------------------------

export type MilestoneKey = "daftar-kua" | "bimbingan";
export type MilestoneStatus = "belum" | "proses" | "selesai";
export type Milestone = {
  key: MilestoneKey;
  title: string;
  description: string;
  status: MilestoneStatus;
  date: string; // yyyy-mm-dd atau ""
};

export const INITIAL_MILESTONES: Milestone[] = [
  {
    key: "daftar-kua",
    title: "Daftar ke KUA",
    description:
      "Umumnya paling lambat 10 hari kerja sebelum akad. Cek ke KUA setempat karena bisa berbeda.",
    status: "belum",
    date: "",
  },
  {
    key: "bimbingan",
    title: "Bimbingan pranikah",
    description: "Ikuti sesi bimbingan dari KUA atau penyelenggara resmi.",
    status: "belum",
    date: "",
  },
];

// ---- Konteks sementara --------------------------------------------------
// Sampai auth & data Wedding tersedia (Fase 0), konteks ini di-hardcode.
export const MOCK_CONTEXT = {
  /** Role user yang sedang login: bride → CPW. */
  me: "cpw" as Party,
  /** Tanggal nikah (yyyy-mm-dd) atau null jika belum tahu. */
  weddingDate: null as string | null,
};
