export type PaymentStatus = "Belum Dibayar" | "DP" | "Lunas";
export type PaymentMethod = "Cash" | "Transfer" | "Lainnya";

export interface PaymentStage {
  nominal: number;
  jatuhTempo: string;
  sudahBayar: boolean;
}

export interface BudgetItem {
  id: string;
  kategori: string;
  item: string;
  vendor: string;
  qty: number;
  hargaSatuan: number;
  budgetPlan: number;
  actualCost: number;
  selisih: number;
  dp: PaymentStage;
  pelunasan: PaymentStage;
  totalTerbayar: number;
  sisaPembayaran: number;
  statusBayar: PaymentStatus;
  metodeBayar: PaymentMethod;
  catatan: string;
}

export interface CategoryAllocation {
  kategori: string;
  proporsi: number;
  alokasiAwal: number;
  alokasiSaatIni: number;
}

export interface Reallocation {
  id: string;
  dariKategori: string;
  keKategori: string;
  nominal: number;
  tanggal: string;
  catatan: string;
}

export interface UpcomingPayment {
  itemId: string;
  itemName: string;
  kategori: string;
  vendor: string;
  tahap: "DP" | "Pelunasan";
  nominal: number;
  jatuhTempo: string;
  sisaHari: number;
}

export interface BudgetSetup {
  targetBudget: number;
  isSetupDone: boolean;
  allocations: CategoryAllocation[];
  reallocations: Reallocation[];
}

export const DEFAULT_CATEGORIES = [
  "Administrasi & Legal",
  "Venue",
  "Catering",
  "Dekorasi",
  "Dokumentasi",
  "MUA & Beauty",
  "Attire Bride & Groom",
  "Cincin",
  "Mahar",
  "Seserahan",
  "Undangan",
  "Souvenir",
  "Entertainment",
  "Transportasi",
  "Akomodasi",
  "Kebutuhan Keluarga",
  "Kebutuhan Hari H",
  "Vendor & Crew",
  "Dana Darurat",
  "Lainnya",
] as const;

export function createEvenAllocations(targetBudget: number, categories: string[]): CategoryAllocation[] {
  const proporsi = Math.floor((100 / categories.length) * 100) / 100;
  const alokasi = Math.floor(targetBudget / categories.length);
  return categories.map((kat) => ({
    kategori: kat,
    proporsi,
    alokasiAwal: alokasi,
    alokasiSaatIni: alokasi,
  }));
}

function computeTerbayar(dp: PaymentStage, pelunasan: PaymentStage): number {
  let total = 0;
  if (dp.sudahBayar) total += dp.nominal;
  if (pelunasan.sudahBayar) total += pelunasan.nominal;
  return total;
}

function computeStatus(dp: PaymentStage, pelunasan: PaymentStage): PaymentStatus {
  if (dp.sudahBayar && pelunasan.sudahBayar) return "Lunas";
  if (dp.sudahBayar) return "DP";
  return "Belum Dibayar";
}

function buildItem(
  id: string,
  kategori: string,
  item: string,
  vendor: string,
  qty: number,
  hargaSatuan: number,
  actualCost: number,
  dp: PaymentStage,
  pelunasan: PaymentStage,
  metodeBayar: PaymentMethod,
  catatan: string,
): BudgetItem {
  const budgetPlan = qty * hargaSatuan;
  const totalTerbayar = computeTerbayar(dp, pelunasan);
  return {
    id, kategori, item, vendor, qty, hargaSatuan, budgetPlan, actualCost,
    selisih: budgetPlan - actualCost,
    dp, pelunasan, totalTerbayar,
    sisaPembayaran: actualCost - totalTerbayar,
    statusBayar: computeStatus(dp, pelunasan),
    metodeBayar, catatan,
  };
}

export const mockBudgetSetup: BudgetSetup = {
  targetBudget: 150_000_000,
  isSetupDone: true,
  allocations: [
    { kategori: "Administrasi & Legal", proporsi: 2, alokasiAwal: 3_000_000, alokasiSaatIni: 3_000_000 },
    { kategori: "Venue", proporsi: 23, alokasiAwal: 34_500_000, alokasiSaatIni: 34_500_000 },
    { kategori: "Catering", proporsi: 25, alokasiAwal: 37_500_000, alokasiSaatIni: 37_500_000 },
    { kategori: "Dekorasi", proporsi: 10, alokasiAwal: 15_000_000, alokasiSaatIni: 15_000_000 },
    { kategori: "Dokumentasi", proporsi: 10, alokasiAwal: 15_000_000, alokasiSaatIni: 15_000_000 },
    { kategori: "MUA & Beauty", proporsi: 5, alokasiAwal: 7_500_000, alokasiSaatIni: 7_500_000 },
    { kategori: "Attire Bride & Groom", proporsi: 5, alokasiAwal: 7_500_000, alokasiSaatIni: 12_500_000 },
    { kategori: "Cincin", proporsi: 3, alokasiAwal: 4_500_000, alokasiSaatIni: 4_500_000 },
    { kategori: "Mahar", proporsi: 2, alokasiAwal: 3_000_000, alokasiSaatIni: 3_000_000 },
    { kategori: "Seserahan", proporsi: 0, alokasiAwal: 0, alokasiSaatIni: 0 },
    { kategori: "Undangan", proporsi: 3, alokasiAwal: 4_500_000, alokasiSaatIni: 4_500_000 },
    { kategori: "Souvenir", proporsi: 2, alokasiAwal: 3_000_000, alokasiSaatIni: 3_000_000 },
    { kategori: "Entertainment", proporsi: 3, alokasiAwal: 4_500_000, alokasiSaatIni: 4_500_000 },
    { kategori: "Transportasi", proporsi: 1, alokasiAwal: 1_500_000, alokasiSaatIni: 1_500_000 },
    { kategori: "Akomodasi", proporsi: 1, alokasiAwal: 1_500_000, alokasiSaatIni: 1_500_000 },
    { kategori: "Kebutuhan Keluarga", proporsi: 1, alokasiAwal: 1_500_000, alokasiSaatIni: 1_500_000 },
    { kategori: "Kebutuhan Hari H", proporsi: 1, alokasiAwal: 1_500_000, alokasiSaatIni: 1_500_000 },
    { kategori: "Vendor & Crew", proporsi: 1, alokasiAwal: 1_500_000, alokasiSaatIni: 1_500_000 },
    { kategori: "Dana Darurat", proporsi: 2, alokasiAwal: 3_000_000, alokasiSaatIni: 3_000_000 },
    { kategori: "Lainnya", proporsi: 0, alokasiAwal: 0, alokasiSaatIni: 0 },
  ],
  reallocations: [
    {
      id: "r1",
      dariKategori: "Dokumentasi",
      keKategori: "Attire Bride & Groom",
      nominal: 5_000_000,
      tanggal: "2026-11-20",
      catatan: "Dokumentasi sudah lunas, sisa dipindah ke attire",
    },
  ],
};

export const mockBudgetItems: BudgetItem[] = [
  buildItem("1", "Venue", "Gedung Resepsi", "Balai Kartini", 1, 35_000_000, 33_000_000,
    { nominal: 10_000_000, jatuhTempo: "2026-12-01", sudahBayar: true },
    { nominal: 23_000_000, jatuhTempo: "2027-01-15", sudahBayar: false },
    "Transfer", "Termasuk kursi 300 pax"),
  buildItem("2", "Catering", "Paket Catering 300 pax", "Sari Rasa Catering", 300, 150_000, 45_000_000,
    { nominal: 15_000_000, jatuhTempo: "2026-12-05", sudahBayar: true },
    { nominal: 30_000_000, jatuhTempo: "2027-02-01", sudahBayar: false },
    "Transfer", "Menu prasmanan 5 stall"),
  buildItem("3", "Dokumentasi", "Foto & Video Wedding", "Moment Studio", 1, 25_000_000, 25_000_000,
    { nominal: 5_000_000, jatuhTempo: "2026-11-15", sudahBayar: true },
    { nominal: 20_000_000, jatuhTempo: "2026-12-10", sudahBayar: true },
    "Transfer", "2 fotografer, 1 videografer, drone"),
  buildItem("4", "Dekorasi", "Dekorasi Pelaminan & Meja Tamu", "Bloom Decor", 1, 15_000_000, 15_000_000,
    { nominal: 5_000_000, jatuhTempo: "2026-12-03", sudahBayar: false },
    { nominal: 10_000_000, jatuhTempo: "2027-02-20", sudahBayar: false },
    "Cash", ""),
  buildItem("5", "MUA & Beauty", "MUA Akad & Resepsi", "Rias Cantik", 1, 8_000_000, 8_500_000,
    { nominal: 3_000_000, jatuhTempo: "2026-11-25", sudahBayar: true },
    { nominal: 5_500_000, jatuhTempo: "2027-03-01", sudahBayar: false },
    "Transfer", "Include trial makeup"),
  buildItem("6", "Attire Bride & Groom", "Sewa Gaun Pengantin", "Bridal House", 1, 12_000_000, 12_000_000,
    { nominal: 6_000_000, jatuhTempo: "2026-11-20", sudahBayar: true },
    { nominal: 6_000_000, jatuhTempo: "2027-02-15", sudahBayar: false },
    "Transfer", "2 gaun (akad + resepsi)"),
  buildItem("7", "Undangan", "Undangan Digital + Cetak", "InviteKu", 300, 15_000, 4_200_000,
    { nominal: 2_000_000, jatuhTempo: "2026-11-01", sudahBayar: true },
    { nominal: 2_200_000, jatuhTempo: "2026-11-20", sudahBayar: true },
    "Transfer", "200 cetak + 100 digital"),
  buildItem("8", "Entertainment", "Band Akustik", "Harmoni Music", 1, 5_000_000, 5_000_000,
    { nominal: 2_000_000, jatuhTempo: "2026-12-15", sudahBayar: false },
    { nominal: 3_000_000, jatuhTempo: "2027-02-28", sudahBayar: false },
    "Cash", ""),
  buildItem("9", "Cincin", "Cincin Nikah Sepasang", "Frank & Co", 2, 3_500_000, 7_200_000,
    { nominal: 3_600_000, jatuhTempo: "2026-10-15", sudahBayar: true },
    { nominal: 3_600_000, jatuhTempo: "2026-11-15", sudahBayar: true },
    "Transfer", "White gold, ukuran 12 & 17"),
  buildItem("10", "Souvenir", "Souvenir Tamu 300 pcs", "Craft Corner", 300, 10_000, 3_000_000,
    { nominal: 1_500_000, jatuhTempo: "2026-12-01", sudahBayar: true },
    { nominal: 1_500_000, jatuhTempo: "2027-02-25", sudahBayar: false },
    "Cash", "Ceramic coaster custom"),
  buildItem("11", "Mahar", "Mahar Seperangkat Alat Sholat", "Toko Salsabila", 1, 2_500_000, 2_500_000,
    { nominal: 1_000_000, jatuhTempo: "2026-12-02", sudahBayar: false },
    { nominal: 1_500_000, jatuhTempo: "2027-01-20", sudahBayar: false },
    "Cash", "Include box premium"),
];

export function getUpcomingPayments(items: BudgetItem[], today: Date = new Date()): UpcomingPayment[] {
  const payments: UpcomingPayment[] = [];
  for (const item of items) {
    if (!item.dp.sudahBayar && item.dp.jatuhTempo) {
      const dueDate = new Date(item.dp.jatuhTempo);
      const sisaHari = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      payments.push({ itemId: item.id, itemName: item.item, kategori: item.kategori, vendor: item.vendor, tahap: "DP", nominal: item.dp.nominal, jatuhTempo: item.dp.jatuhTempo, sisaHari });
    }
    if (!item.pelunasan.sudahBayar && item.pelunasan.jatuhTempo) {
      const dueDate = new Date(item.pelunasan.jatuhTempo);
      const sisaHari = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      payments.push({ itemId: item.id, itemName: item.item, kategori: item.kategori, vendor: item.vendor, tahap: "Pelunasan", nominal: item.pelunasan.nominal, jatuhTempo: item.pelunasan.jatuhTempo, sisaHari });
    }
  }
  payments.sort((a, b) => a.sisaHari - b.sisaHari);
  return payments.filter((p) => p.sisaHari <= 30);
}

export function getPaymentUrgency(item: BudgetItem, today: Date = new Date()): "overdue" | "warning" | "normal" {
  const stages = [];
  if (!item.dp.sudahBayar && item.dp.jatuhTempo) stages.push(item.dp.jatuhTempo);
  if (!item.pelunasan.sudahBayar && item.pelunasan.jatuhTempo) stages.push(item.pelunasan.jatuhTempo);
  for (const dateStr of stages) {
    const due = new Date(dateStr);
    const sisaHari = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (sisaHari < 0) return "overdue";
    if (sisaHari <= 7) return "warning";
  }
  return "normal";
}

export function getPaymentBadge(item: BudgetItem, today: Date = new Date()): string | null {
  const stages: { date: string }[] = [];
  if (!item.dp.sudahBayar && item.dp.jatuhTempo) stages.push({ date: item.dp.jatuhTempo });
  if (!item.pelunasan.sudahBayar && item.pelunasan.jatuhTempo) stages.push({ date: item.pelunasan.jatuhTempo });
  if (stages.length === 0) return null;
  stages.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const due = new Date(stages[0].date);
  const sisaHari = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (sisaHari < 0) return `Terlambat ${Math.abs(sisaHari)} hari`;
  if (sisaHari === 0) return "Hari ini!";
  if (sisaHari <= 7) return `H-${sisaHari}`;
  return null;
}

export function isCategoryFullyPaid(items: BudgetItem[], kategori: string): boolean {
  const catItems = items.filter((i) => i.kategori === kategori);
  if (catItems.length === 0) return false;
  return catItems.every((i) => i.statusBayar === "Lunas");
}

export function getCategorySummary(items: BudgetItem[], allocation: CategoryAllocation) {
  const catItems = items.filter((i) => i.kategori === allocation.kategori);
  const totalPlan = catItems.reduce((s, i) => s + i.budgetPlan, 0);
  const totalActual = catItems.reduce((s, i) => s + i.actualCost, 0);
  const sisaKantong = allocation.alokasiSaatIni - totalActual;
  const allLunas = catItems.length > 0 && catItems.every((i) => i.statusBayar === "Lunas");
  return { totalPlan, totalActual, sisaKantong, itemCount: catItems.length, allLunas };
}
