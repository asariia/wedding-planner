// Tipe, konstanta, dan data contoh untuk UI Wedding Checklist (Spek 1).
// Data contoh hanya untuk preview. Daftar kebutuhan default asli belum ada (pertanyaan terbuka no. 1).

export const STATUSES = [
  "Belum Mulai",
  "Cari Referensi",
  "Hubungi Vendor",
  "On Progress",
  "Selesai",
] as const;

export type Status = (typeof STATUSES)[number];
export const DONE: Status = "Selesai";

export const DEFAULT_CATEGORIES = [
  "Persiapan Awal",
  "Legal & Administrasi",
  "Venue & Acara",
  "Dokumentasi",
  "Mahar & Cincin",
  "Seserahan",
  "Bride & Groom Attire",
  "Beauty & Treatment",
  "Keluarga & Wedding Party",
  "Undangan & Tamu",
  "Catering & Hidangan",
  "Souvenir",
];

export interface Category {
  id: string;
  name: string;
}

/** Satu referensi (mis. satu toko cincin) di dalam daftar referensi sebuah kebutuhan. */
export interface Reference {
  id: string;
  name: string;
  contact: string;
  social: string;
  note: string;
}

export interface Item {
  id: string;
  categoryId: string;
  name: string;
  status: Status;
  deadline: string | null; // YYYY-MM-DD
  vendor: string;
  contact: string;
  social: string;
  note: string;
  references: Reference[];
  selectedRefId: string | null; // referensi yang dipilih jadi vendor
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function parseISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Selisih hari dari hari ini ke deadline. Negatif = sudah lewat. */
export function daysUntil(deadline: string, today: Date): number {
  return Math.round((parseISO(deadline).getTime() - today.getTime()) / 86_400_000);
}

export function formatDate(deadline: string): string {
  return parseISO(deadline).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function initialCategories(): Category[] {
  return DEFAULT_CATEGORIES.map((name, i) => ({ id: `cat-${i + 1}`, name }));
}

export function sampleItems(today: Date, cats: Category[]): Item[] {
  const cat = (name: string) => cats.find((c) => c.name === name)!.id;
  const at = (offset: number) => toISO(new Date(today.getTime() + offset * 86_400_000));
  const base = { vendor: "", contact: "", social: "", note: "", references: [] as Reference[], selectedRefId: null as string | null };
  return [
    { ...base, id: "i1", categoryId: cat("Persiapan Awal"), name: "Diskusi tanggal dan konsep acara", status: "Selesai", deadline: at(-30), note: "Disepakati bersama kedua keluarga." },
    { ...base, id: "i2", categoryId: cat("Legal & Administrasi"), name: "Urus surat pengantar RT/RW", status: "On Progress", deadline: at(0) },
    { ...base, id: "i3", categoryId: cat("Legal & Administrasi"), name: "Daftar ke KUA", status: "Belum Mulai", deadline: at(21) },
    { ...base, id: "i4", categoryId: cat("Venue & Acara"), name: "Booking venue akad dan resepsi", status: "Selesai", deadline: at(-10), vendor: "Gedung Serbaguna Melati", contact: "0812-0000-1111", social: "instagram.com/contoh.venue", note: "DP sudah dibayar." },
    { ...base, id: "i5", categoryId: cat("Dokumentasi"), name: "Pilih fotografer dan videografer", status: "Hubungi Vendor", deadline: at(14), vendor: "Studio Contoh", contact: "0813-0000-2222", social: "instagram.com/contoh.studio", note: "Minta paket dengan drone." },
    {
      ...base, id: "i6", categoryId: cat("Mahar & Cincin"), name: "Beli cincin nikah", status: "Cari Referensi", deadline: at(35),
      references: [
        { id: "r1", name: "Toko Emas Contoh Sejahtera", contact: "0811-0000-7001", social: "instagram.com/contoh.emas", note: "Ada promo cincin couple, buka sampai jam 17.00." },
        { id: "r2", name: "Galeri Perhiasan Contoh", contact: "0812-0000-7002", social: "instagram.com/contoh.galeri", note: "Bisa custom ukir nama." },
        { id: "r3", name: "Contoh Jewelry Mall", contact: "", social: "", note: "Dikunjungi akhir pekan." },
      ],
    },
    { ...base, id: "i7", categoryId: cat("Bride & Groom Attire"), name: "Fitting busana akad", status: "Belum Mulai", deadline: at(-3), vendor: "Butik Contoh", contact: "0821-0000-4444", social: "instagram.com/contoh.butik" },
    { ...base, id: "i8", categoryId: cat("Beauty & Treatment"), name: "Booking MUA", status: "Hubungi Vendor", deadline: at(7), vendor: "MUA Contoh", contact: "0857-0000-5555", social: "instagram.com/contoh.mua", note: "Tanya jadwal trial make up." },
    { ...base, id: "i9", categoryId: cat("Undangan & Tamu"), name: "Susun daftar tamu keluarga", status: "On Progress", deadline: at(10) },
    { ...base, id: "i10", categoryId: cat("Undangan & Tamu"), name: "Cetak undangan", status: "Belum Mulai", deadline: at(45) },
    { ...base, id: "i11", categoryId: cat("Catering & Hidangan"), name: "Tasting menu catering", status: "Cari Referensi", deadline: at(-5), vendor: "Dapur Contoh", contact: "0878-0000-6666", note: "Bandingkan 3 paket." },
    { ...base, id: "i12", categoryId: cat("Souvenir"), name: "Pilih souvenir tamu", status: "Belum Mulai", deadline: null },
  ];
}
