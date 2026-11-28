// Template item & estimasi harga default — DRAFT (spec §7), perlu dicek dengan sheet.
import type { EventType, Religion } from "./types";

export interface TemplateItem {
  category: string;
  name: string;
  qty: number;
  est: number;
}

type PrayerSet = Record<Exclude<Religion, "tidak_diisi">, { cpw: [string, number][]; cpp: [string, number][] }>;

const PRAYER: PrayerSet = {
  islam: {
    cpw: [["Mukena", 450_000], ["Sajadah", 200_000], ["Al-Qur'an", 250_000], ["Tasbih", 75_000]],
    cpp: [["Sarung", 250_000], ["Peci", 100_000], ["Sajadah", 200_000]],
  },
  protestan: {
    cpw: [["Alkitab", 250_000], ["Buku renungan / Kidung", 100_000]],
    cpp: [["Alkitab", 250_000], ["Buku renungan", 100_000]],
  },
  katolik: {
    cpw: [["Alkitab", 250_000], ["Rosario", 100_000]],
    cpp: [["Alkitab", 250_000], ["Rosario", 100_000]],
  },
  hindu: {
    cpw: [["Perlengkapan sembahyang", 200_000]],
    cpp: [["Perlengkapan sembahyang", 200_000]],
  },
  buddha: {
    cpw: [["Kitab Paritta", 100_000], ["Mala / tasbih", 100_000]],
    cpp: [["Kitab Paritta", 100_000], ["Mala", 100_000]],
  },
  konghucu: {
    cpw: [["Perlengkapan ibadah", 200_000]],
    cpp: [["Perlengkapan ibadah", 200_000]],
  },
};

export const NEEDS_VALIDATION: Religion[] = ["hindu", "buddha", "konghucu"];

function prayerItems(religion: Religion, side: "cpw" | "cpp"): TemplateItem[] {
  if (religion === "tidak_diisi") return [];
  return PRAYER[religion][side].map(([name, est]) => ({ category: "Prayer Set", name, qty: 1, est }));
}

const BASE: Record<EventType, TemplateItem[]> = {
  hari_h: [
    { category: "Make Up", name: "Make up set", qty: 1, est: 1_000_000 },
    { category: "Make Up", name: "Kuas & spons", qty: 1, est: 200_000 },
    { category: "Skincare", name: "Skincare set", qty: 1, est: 800_000 },
    { category: "Body & Hair Care", name: "Body care set", qty: 1, est: 350_000 },
    { category: "Body & Hair Care", name: "Hair care set", qty: 1, est: 250_000 },
    { category: "Body & Hair Care", name: "Parfum", qty: 1, est: 600_000 },
    { category: "Body & Hair Care", name: "Handuk", qty: 2, est: 75_000 },
    { category: "Clothes", name: "Dress / gamis", qty: 1, est: 750_000 },
    { category: "Clothes", name: "Kain batik / songket", qty: 1, est: 500_000 },
    { category: "Clothes", name: "Piyama", qty: 1, est: 250_000 },
    { category: "Accessories", name: "Tas", qty: 1, est: 1_000_000 },
    { category: "Accessories", name: "Sepatu", qty: 1, est: 600_000 },
    { category: "Accessories", name: "Sandal", qty: 1, est: 200_000 },
    { category: "Accessories", name: "Jam tangan", qty: 1, est: 750_000 },
    { category: "Accessories", name: "Dompet", qty: 1, est: 350_000 },
    { category: "Underwear", name: "Set pakaian dalam", qty: 3, est: 150_000 },
  ],
  lamaran: [
    { category: "Kue & Makanan", name: "Kue basah", qty: 1, est: 300_000 },
    { category: "Kue & Makanan", name: "Bolu / kue kering", qty: 1, est: 300_000 },
    { category: "Buah", name: "Parsel buah", qty: 1, est: 400_000 },
    { category: "Hantaran Barang", name: "Kain / selendang", qty: 1, est: 300_000 },
  ],
  balasan: [
    { category: "Kue & Makanan", name: "Kue khas daerah", qty: 1, est: 400_000 },
    { category: "Kue & Makanan", name: "Kue kering", qty: 1, est: 300_000 },
    { category: "Pakaian", name: "Kemeja / batik", qty: 1, est: 400_000 },
    { category: "Perlengkapan Pribadi", name: "Parfum", qty: 1, est: 400_000 },
    { category: "Perlengkapan Pribadi", name: "Ikat pinggang / dompet", qty: 1, est: 300_000 },
    { category: "Perlengkapan Pribadi", name: "Sepatu", qty: 1, est: 600_000 },
  ],
};

export function templateFor(type: EventType, religionCpw: Religion, religionCpp: Religion): TemplateItem[] {
  if (type === "hari_h") return [...prayerItems(religionCpw, "cpw"), ...BASE.hari_h];
  if (type === "balasan") return [...BASE.balasan, ...prayerItems(religionCpp, "cpp")];
  return BASE.lamaran;
}
