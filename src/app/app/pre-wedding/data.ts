// Data contoh modul Pre-Wedding Checklist.
// Spec: docs/modules/pre-wedding-checklist.md. Semua isi di sini CONTOH (belum ada database)
// dan belum diverifikasi tim, terutama estimasi biaya, rekomendasi vendor, dan isi panduan.

export type Status = "belum" | "cari" | "hubungi" | "progress" | "selesai";
export type Pay = "belum" | "dp" | "lunas";
export type DotState = "todo" | "go" | "ok";

export const STATUS_LABEL: Record<Status, string> = {
  belum: "Belum mulai",
  cari: "Cari referensi",
  hubungi: "Hubungi vendor",
  progress: "On progress",
  selesai: "Selesai",
};

export const PAY_LABEL: Record<Pay, string> = {
  belum: "Belum bayar",
  dp: "DP",
  lunas: "Lunas",
};

export const EVENTS = [
  { id: "foto", label: "Foto prewed", emoji: "📸" },
  { id: "lamaran", label: "Lamaran", emoji: "💍" },
  { id: "pengajian", label: "Pengajian", emoji: "🕌" },
  { id: "siraman", label: "Siraman", emoji: "💧" },
  { id: "akad", label: "Akad", emoji: "🤝" },
  { id: "resepsi", label: "Resepsi", emoji: "🎉" },
] as const;

export type EventId = (typeof EVENTS)[number]["id"];

export const AGAMA = ["Islam", "Kristen", "Katolik", "Hindu", "Buddha"];
export const ADAT = ["Jawa", "Sunda", "Betawi", "Minang"];

export type Rec = {
  name: string;
  source: "tim" | "kamu";
  platform: string;
  url: string;
};

export type Reminder = { kind: "ask" | "warn" | "tip"; text: string };

export type Need = {
  id: string;
  event: EventId;
  name: string;
  estimate: number;
  paid: number;
  status: Status;
  pay: Pay;
  /** Sisa hari ke deadline (H-). null = belum ada deadline. */
  daysLeft: number | null;
  searchIn: string;
  /** Hanya tampil bila adat ini dipilih (aturan penyesuaian, spec bagian 5). */
  adat?: string;
  recs: Rec[];
  reminders: Reminder[];
  guide?: string;
  note: string;
};

export const sampleNeeds: Need[] = [
  {
    id: "foto-1",
    event: "foto",
    name: "Fotografer & videografer",
    estimate: 8_000_000,
    paid: 0,
    status: "hubungi",
    pay: "belum",
    daysLeft: 90,
    searchIn: "fotografer, videografer",
    guide: "fotografer",
    recs: [
      { name: "Studio Contoh A", source: "tim", platform: "Instagram", url: "https://instagram.com" },
      { name: "Fotografer Contoh B", source: "tim", platform: "TikTok", url: "https://tiktok.com" },
      { name: "Kak Contoh C", source: "kamu", platform: "Instagram", url: "https://instagram.com" },
    ],
    reminders: [
      { kind: "ask", text: "Apakah file mentah (raw) ikut diberikan, dan berapa lama editing selesai?" },
      { kind: "warn", text: "Cek biaya tambahan: lokasi di luar kota, jam lembur, dan cetak album." },
      { kind: "tip", text: "Minta lihat satu album utuh, jangan hanya foto pilihan di Instagram." },
    ],
    note: "",
  },
  {
    id: "foto-2",
    event: "foto",
    name: "MUA & busana prewed",
    estimate: 6_000_000,
    paid: 0,
    status: "cari",
    pay: "belum",
    daysLeft: 90,
    searchIn: "MUA, butik busana",
    guide: "mua",
    recs: [{ name: "MUA Contoh D", source: "tim", platform: "Instagram", url: "https://instagram.com" }],
    reminders: [
      { kind: "ask", text: "Apakah ada sesi uji coba (trial) sebelum hari pemotretan?" },
      { kind: "tip", text: "Bawa foto referensi riasan yang kamu suka, bukan hanya deskripsi." },
    ],
    note: "",
  },
  {
    id: "lamaran-1",
    event: "lamaran",
    name: "Seserahan",
    estimate: 10_000_000,
    paid: 5_000_000,
    status: "progress",
    pay: "dp",
    daysLeft: 200,
    searchIn: "toko hampers, hiasan seserahan",
    recs: [{ name: "Hampers Contoh E", source: "tim", platform: "Instagram", url: "https://instagram.com" }],
    reminders: [{ kind: "tip", text: "Cocokkan isi seserahan dengan daftar yang disepakati kedua keluarga." }],
    note: "",
  },
  {
    id: "lamaran-2",
    event: "lamaran",
    name: "Catering lamaran",
    estimate: 7_500_000,
    paid: 7_500_000,
    status: "selesai",
    pay: "lunas",
    daysLeft: null,
    searchIn: "catering",
    guide: "catering",
    recs: [{ name: "Catering Contoh F", source: "tim", platform: "Instagram", url: "https://instagram.com" }],
    reminders: [],
    note: "",
  },
  {
    id: "siraman-1",
    event: "siraman",
    name: "Perlengkapan siraman",
    estimate: 3_000_000,
    paid: 0,
    status: "belum",
    pay: "belum",
    daysLeft: 30,
    searchIn: "toko perlengkapan adat",
    adat: "Jawa",
    recs: [],
    reminders: [{ kind: "tip", text: "Tanyakan ke keluarga adat apa saja yang wajib ada sebelum membeli." }],
    note: "",
  },
];

/**
 * Titik status tunggal (spec bagian 10.4).
 * ASUMSI SEMENTARA, aturan pastinya masih pertanyaan terbuka di spec bagian 14:
 *  - hijau  : selesai dan lunas
 *  - abu    : belum mulai dan belum bayar
 *  - kuning : selain itu
 */
export function dotState(n: Pick<Need, "status" | "pay">): DotState {
  if (n.status === "selesai" && n.pay === "lunas") return "ok";
  if (n.status === "belum" && n.pay === "belum") return "todo";
  return "go";
}

export type Guide = {
  slug: string;
  title: string;
  emoji: string;
  minutes: number;
  prepare: string[];
  avoid: string[];
  ask: string[];
};

// ISI CONTOH. Perlu ditulis dan diverifikasi tim sebelum dipakai (spec bagian 11).
export const GUIDES: Guide[] = [
  {
    slug: "fotografer",
    title: "Memilih fotografer & videografer",
    emoji: "📷",
    minutes: 5,
    prepare: [
      "Referensi gaya foto (simpan 5 sampai 10 contoh)",
      "Tanggal dan perkiraan lokasi",
      "Budget maksimal untuk dokumentasi",
    ],
    avoid: [
      "Memilih hanya dari harga termurah",
      "DP tanpa surat perjanjian tertulis",
      "Menilai hanya dari foto pilihan di Instagram",
    ],
    ask: [
      "Apakah file mentah (raw) diberikan?",
      "Berapa lama waktu editing sampai selesai?",
      "Apa saja biaya tambahan (lembur, luar kota, album)?",
      "Siapa fotografer yang hadir, dan apakah ada pengganti jika berhalangan?",
      "Bagaimana aturan pembayaran dan pembatalan?",
    ],
  },
  {
    slug: "catering",
    title: "Memilih catering",
    emoji: "🍽️",
    minutes: 6,
    prepare: ["Perkiraan jumlah tamu", "Jenis penyajian yang diinginkan (prasmanan atau gubukan)", "Pantangan makanan keluarga"],
    avoid: ["Memesan tanpa mencicipi menu", "Tidak menanyakan biaya sewa peralatan", "Menyepakati jumlah porsi tanpa cadangan"],
    ask: ["Apakah ada sesi cicip menu?", "Berapa minimal pesanan?", "Apakah harga sudah termasuk pelayan dan peralatan?", "Bagaimana jika jumlah tamu bertambah?"],
  },
  {
    slug: "mua",
    title: "Memilih MUA & busana",
    emoji: "💄",
    minutes: 5,
    prepare: ["Foto referensi riasan dan busana", "Tanggal acara dan jam mulai", "Ukuran badan terbaru"],
    avoid: ["Memesan busana terlalu mepet dengan hari H", "Tidak melakukan uji coba riasan", "Tidak mengecek hasil riasan di foto dan di cahaya alami"],
    ask: ["Apakah ada sesi uji coba?", "Apakah termasuk riasan keluarga?", "Berapa biaya transportasi dan lembur?", "Bagaimana jika busana perlu diperbaiki?"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
