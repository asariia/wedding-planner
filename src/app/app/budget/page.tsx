"use client";

import { useState, useMemo } from "react";
import {
  mockBudgetItems,
  mockBudgetSetup,
  DEFAULT_CATEGORIES,
  createEvenAllocations,
  getUpcomingPayments,
  getPaymentUrgency,
  getPaymentBadge,
  getCategorySummary,
  isCategoryFullyPaid,
  type BudgetItem,
  type BudgetSetup,
  type CategoryAllocation,
  type Reallocation,
  type PaymentStatus,
  type PaymentMethod,
} from "@/lib/mock-data";
import { formatRupiah, formatDate } from "@/lib/format";

const STATUS_COLORS: Record<PaymentStatus, string> = {
  "Belum Dibayar": "bg-red-50 text-danger border-red-200",
  DP: "bg-amber-50 text-warning border-amber-200",
  Lunas: "bg-emerald-50 text-success border-emerald-200",
};

const URGENCY_BORDER: Record<string, string> = {
  overdue: "border-l-4 border-l-danger",
  warning: "border-l-4 border-l-warning",
  normal: "",
};

// ─── Summary Card ───
function SummaryCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-ink-lighter font-medium uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-lg lg:text-xl font-semibold ${color || "text-ink"}`}>{value}</p>
    </div>
  );
}

// ─── Budget Setup Modal ───
function BudgetSetupModal({
  setup,
  customCategories,
  onSave,
  onClose,
}: {
  setup: BudgetSetup;
  customCategories: string[];
  onSave: (setup: BudgetSetup) => void;
  onClose?: () => void;
}) {
  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];
  const [targetBudget, setTargetBudget] = useState(setup.targetBudget);
  const [allocations, setAllocations] = useState<CategoryAllocation[]>(
    setup.isSetupDone
      ? setup.allocations
      : createEvenAllocations(targetBudget, allCategories)
  );

  function handleTargetChange(val: number) {
    setTargetBudget(val);
    setAllocations((prev) =>
      prev.map((a) => ({
        ...a,
        alokasiAwal: Math.round((a.proporsi / 100) * val),
        alokasiSaatIni: Math.round((a.proporsi / 100) * val),
      }))
    );
  }

  function handleProporsiChange(kategori: string, proporsi: number) {
    setAllocations((prev) =>
      prev.map((a) =>
        a.kategori === kategori
          ? { ...a, proporsi, alokasiAwal: Math.round((proporsi / 100) * targetBudget), alokasiSaatIni: Math.round((proporsi / 100) * targetBudget) }
          : a
      )
    );
  }

  const totalProporsi = allocations.reduce((s, a) => s + a.proporsi, 0);
  const totalAlokasi = allocations.reduce((s, a) => s + a.alokasiSaatIni, 0);

  function handleDistributeEvenly() {
    setAllocations(createEvenAllocations(targetBudget, allCategories));
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 lg:inset-0 lg:flex lg:items-center lg:justify-center z-50">
        <div className="bg-card rounded-t-2xl lg:rounded-2xl w-full lg:max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
          <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between rounded-t-2xl z-10">
            <h2 className="font-serif text-lg text-ink">
              {setup.isSetupDone ? "Edit Budget & Proporsi" : "Setup Budget Pernikahan"}
            </h2>
            {onClose && (
              <button onClick={onClose} className="text-ink-lighter hover:text-ink text-xl leading-none">✕</button>
            )}
          </div>

          <div className="p-5 space-y-5">
            {/* Target budget */}
            <div>
              <label className="block text-sm font-semibold text-ink mb-2">Target Budget Total</label>
              <input
                type="number"
                value={targetBudget}
                onChange={(e) => handleTargetChange(parseInt(e.target.value) || 0)}
                className="w-full border border-border rounded-lg px-4 py-3 text-lg font-mono bg-background text-ink"
                placeholder="150000000"
              />
              <p className="text-xs text-ink-lighter mt-1">{formatRupiah(targetBudget)}</p>
            </div>

            {/* Proporsi */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-ink">Proporsi per Kategori</label>
                <button
                  onClick={handleDistributeEvenly}
                  className="text-xs text-ink-light hover:text-ink underline"
                >
                  Bagi rata
                </button>
              </div>

              <div className="rounded-lg border border-border overflow-hidden">
                <div className="grid grid-cols-[1fr_80px_auto] gap-0 text-xs font-medium text-ink-light bg-background px-3 py-2 border-b border-border">
                  <span>Kategori</span>
                  <span className="text-center">%</span>
                  <span className="text-right min-w-[100px]">Alokasi</span>
                </div>
                <div className="max-h-[300px] overflow-y-auto divide-y divide-border">
                  {allocations.map((a) => (
                    <div key={a.kategori} className="grid grid-cols-[1fr_80px_auto] gap-0 items-center px-3 py-2">
                      <span className="text-sm text-ink truncate">{a.kategori}</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.5}
                        value={a.proporsi}
                        onChange={(e) => handleProporsiChange(a.kategori, parseFloat(e.target.value) || 0)}
                        className="w-16 mx-auto border border-border rounded px-2 py-1 text-sm text-center bg-background text-ink"
                      />
                      <span className="text-sm font-mono text-ink-light text-right min-w-[100px]">
                        {formatRupiah(a.alokasiSaatIni)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="flex justify-between mt-3 text-sm">
                <span className={`font-medium ${Math.abs(totalProporsi - 100) > 0.5 ? "text-danger" : "text-success"}`}>
                  Total: {totalProporsi.toFixed(1)}%
                </span>
                <span className={`font-mono ${totalAlokasi > targetBudget ? "text-danger" : "text-ink-light"}`}>
                  {formatRupiah(totalAlokasi)} / {formatRupiah(targetBudget)}
                </span>
              </div>
              {Math.abs(totalProporsi - 100) > 0.5 && (
                <p className="text-xs text-danger mt-1">
                  Total proporsi harus mendekati 100%. Sisa: {(100 - totalProporsi).toFixed(1)}%
                </p>
              )}
            </div>

            <button
              onClick={() =>
                onSave({
                  targetBudget,
                  isSetupDone: true,
                  allocations,
                  reallocations: setup.reallocations,
                })
              }
              disabled={Math.abs(totalProporsi - 100) > 1}
              className="w-full py-3 bg-ink text-white rounded-lg font-medium text-sm hover:bg-ink-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {setup.isSetupDone ? "Simpan Perubahan" : "Mulai Kelola Budget"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Reallocation Modal ───
function ReallocationModal({
  allocations,
  items,
  onSave,
  onClose,
  fromKategori,
}: {
  allocations: CategoryAllocation[];
  items: BudgetItem[];
  onSave: (r: Reallocation) => void;
  onClose: () => void;
  fromKategori?: string;
}) {
  const [dari, setDari] = useState(fromKategori || "");
  const [ke, setKe] = useState("");
  const [nominal, setNominal] = useState(0);
  const [catatan, setCatatan] = useState("");

  const eligible = allocations.filter((a) => {
    const lunas = isCategoryFullyPaid(items, a.kategori);
    const summary = getCategorySummary(items, a);
    return lunas && summary.sisaKantong > 0;
  });

  const selectedFrom = allocations.find((a) => a.kategori === dari);
  const maxNominal = selectedFrom ? getCategorySummary(items, selectedFrom).sisaKantong : 0;

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 lg:inset-0 lg:flex lg:items-center lg:justify-center z-50">
        <div className="bg-card rounded-t-2xl lg:rounded-2xl w-full lg:max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
          <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between rounded-t-2xl z-10">
            <h2 className="font-serif text-lg text-ink">Pindahkan Budget</h2>
            <button onClick={onClose} className="text-ink-lighter hover:text-ink text-xl leading-none">✕</button>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Dari Kategori (harus sudah lunas semua)</label>
              <select
                value={dari}
                onChange={(e) => { setDari(e.target.value); setNominal(0); }}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink"
              >
                <option value="">Pilih kategori asal...</option>
                {eligible.map((a) => (
                  <option key={a.kategori} value={a.kategori}>
                    {a.kategori} (sisa {formatRupiah(getCategorySummary(items, a).sisaKantong)})
                  </option>
                ))}
              </select>
              {eligible.length === 0 && (
                <p className="text-xs text-ink-lighter mt-1">Belum ada kategori yang semua item-nya lunas dan punya sisa.</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Ke Kategori</label>
              <select
                value={ke}
                onChange={(e) => setKe(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink"
              >
                <option value="">Pilih kategori tujuan...</option>
                {allocations.filter((a) => a.kategori !== dari).map((a) => (
                  <option key={a.kategori} value={a.kategori}>{a.kategori}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">
                Nominal {maxNominal > 0 && <span className="text-ink-lighter">(maks {formatRupiah(maxNominal)})</span>}
              </label>
              <input
                type="number"
                value={nominal}
                onChange={(e) => setNominal(Math.min(parseInt(e.target.value) || 0, maxNominal))}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Catatan (opsional)</label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink"
                placeholder="Alasan pindah..."
              />
            </div>
            <button
              onClick={() => onSave({
                id: Date.now().toString(),
                dariKategori: dari,
                keKategori: ke,
                nominal,
                tanggal: new Date().toISOString().slice(0, 10),
                catatan,
              })}
              disabled={!dari || !ke || nominal <= 0}
              className="w-full py-3 bg-ink text-white rounded-lg font-medium text-sm hover:bg-ink-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Pindahkan {nominal > 0 ? formatRupiah(nominal) : ""}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Category Card ───
function CategoryCard({
  allocation,
  items,
  onReallocate,
}: {
  allocation: CategoryAllocation;
  items: BudgetItem[];
  onReallocate: (kategori: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const summary = getCategorySummary(items, allocation);
  const allLunas = isCategoryFullyPaid(items, allocation.kategori);
  const usagePercent = allocation.alokasiSaatIni > 0
    ? Math.min(Math.round((summary.totalActual / allocation.alokasiSaatIni) * 100), 100)
    : 0;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 flex items-center justify-between text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-medium text-ink truncate">{allocation.kategori}</span>
            {allLunas && summary.itemCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-success flex-shrink-0">Lunas</span>
            )}
            <span className="text-[10px] text-ink-lighter flex-shrink-0">{summary.itemCount} item</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-ink-lighter">Budget: <span className="font-mono text-ink">{formatRupiah(allocation.alokasiSaatIni)}</span></span>
            <span className="text-ink-lighter">Realisasi: <span className="font-mono text-ink">{formatRupiah(summary.totalActual)}</span></span>
          </div>
        </div>
        <span className={`text-lg leading-none text-ink-lighter transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {/* Progress mini bar */}
      <div className="px-4 pb-2">
        <div className="w-full h-1.5 bg-blush-light rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${summary.totalActual > allocation.alokasiSaatIni ? "bg-danger" : "bg-sage"}`}
            style={{ width: `${usagePercent}%` }}
          />
        </div>
      </div>

      {open && (
        <div className="border-t border-border px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-ink-lighter">Alokasi</span>
              <p className="font-mono font-medium text-ink">{formatRupiah(allocation.alokasiSaatIni)}</p>
            </div>
            <div>
              <span className="text-ink-lighter">Total Plan</span>
              <p className="font-mono font-medium text-ink">{formatRupiah(summary.totalPlan)}</p>
            </div>
            <div>
              <span className="text-ink-lighter">Total Actual</span>
              <p className="font-mono font-medium text-ink">{formatRupiah(summary.totalActual)}</p>
            </div>
            <div>
              <span className="text-ink-lighter">Sisa Kantong</span>
              <p className={`font-mono font-semibold ${summary.sisaKantong < 0 ? "text-danger" : "text-success"}`}>
                {formatRupiah(summary.sisaKantong)}
              </p>
            </div>
          </div>

          {allLunas && summary.sisaKantong > 0 && (
            <button
              onClick={() => onReallocate(allocation.kategori)}
              className="text-xs px-3 py-1.5 rounded-lg border border-border text-ink-light hover:bg-blush-light transition-colors"
            >
              Pindahkan sisa ke kantong lain
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Category Overview ───
function CategoryOverview({
  allocations,
  items,
  reallocations,
  onReallocate,
}: {
  allocations: CategoryAllocation[];
  items: BudgetItem[];
  reallocations: Reallocation[];
  onReallocate: (kategori: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const categoriesWithItems = allocations.filter((a) => {
    const s = getCategorySummary(items, a);
    return s.itemCount > 0 || a.alokasiSaatIni > 0;
  });
  const displayed = showAll ? allocations : categoriesWithItems;

  return (
    <div className="mb-6">
      <button
        onClick={() => setVisible(!visible)}
        className="flex items-center justify-between w-full mb-3"
      >
        <h2 className="font-serif text-base text-ink">Kantong per Kategori</h2>
        <span className={`text-sm text-ink-lighter transition-transform ${visible ? "rotate-180" : ""}`}>▾</span>
      </button>

      {visible && (
        <>
          <div className="flex justify-end mb-2">
            <button onClick={() => setShowAll(!showAll)} className="text-xs text-ink-lighter hover:text-ink underline">
              {showAll ? `Aktif saja (${categoriesWithItems.length})` : `Semua (${allocations.length})`}
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {displayed.map((a) => (
              <CategoryCard key={a.kategori} allocation={a} items={items} onReallocate={onReallocate} />
            ))}
          </div>
        </>
      )}

      {reallocations.length > 0 && (
        <div className="mt-3 rounded-xl border border-border bg-card px-4 py-3">
          <p className="text-xs font-medium text-ink-light mb-2">Riwayat Realokasi</p>
          <div className="space-y-1.5">
            {reallocations.map((r) => (
              <div key={r.id} className="text-xs text-ink-lighter flex flex-wrap items-center gap-1">
                <span className="text-ink font-medium">{formatRupiah(r.nominal)}</span>
                <span>dari</span>
                <span className="font-medium text-ink-light">{r.dariKategori}</span>
                <span>→</span>
                <span className="font-medium text-ink-light">{r.keKategori}</span>
                <span>· {formatDate(r.tanggal)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Upcoming Payments ───
function UpcomingPaymentsSection({ items }: { items: BudgetItem[] }) {
  const [showAll, setShowAll] = useState(false);
  const upcoming = useMemo(() => getUpcomingPayments(items), [items]);
  if (upcoming.length === 0) return null;
  const displayed = showAll ? upcoming : upcoming.slice(0, 5);

  return (
    <div className="rounded-xl border border-border bg-card p-4 lg:p-5 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-serif text-base text-ink">Pembayaran Mendatang</h2>
        <span className="text-xs text-ink-lighter">{upcoming.length} pembayaran</span>
      </div>
      <div className="space-y-2">
        {displayed.map((p, i) => {
          let urgencyColor = "bg-sage-light text-ink-light";
          let badgeColor = "text-ink-lighter";
          if (p.sisaHari < 0) { urgencyColor = "bg-red-50 border border-red-200"; badgeColor = "text-danger font-semibold"; }
          else if (p.sisaHari <= 7) { urgencyColor = "bg-amber-50 border border-amber-200"; badgeColor = "text-warning font-semibold"; }
          return (
            <div key={`${p.itemId}-${p.tahap}-${i}`} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${urgencyColor}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-ink truncate">{p.itemName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/60 text-ink-light font-medium flex-shrink-0">{p.tahap}</span>
                </div>
                <p className="text-xs text-ink-light mt-0.5">{p.vendor} · {p.kategori}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-mono font-semibold text-ink">{formatRupiah(p.nominal)}</p>
                <p className={`text-xs ${badgeColor}`}>
                  {p.sisaHari < 0 ? `Terlambat ${Math.abs(p.sisaHari)} hari` : p.sisaHari === 0 ? "Hari ini!" : `H-${p.sisaHari} · ${formatDate(p.jatuhTempo)}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {upcoming.length > 5 && (
        <button onClick={() => setShowAll(!showAll)} className="mt-3 text-xs font-medium text-ink-light hover:text-ink underline">
          {showAll ? "Tutup" : `Lihat semua (${upcoming.length})`}
        </button>
      )}
    </div>
  );
}

// ─── Budget Item Form (Multi-item) ───
function BudgetFormModal({
  item,
  categories,
  onClose,
  onSave,
  onAddCategory,
}: {
  item: BudgetItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (item: BudgetItem) => void;
  onAddCategory: (name: string) => void;
}) {
  const isEdit = !!item;
  const [addedCount, setAddedCount] = useState(0);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const emptyItem = (): BudgetItem => ({
    id: Date.now().toString(),
    kategori: categories[0],
    item: "",
    vendor: "",
    qty: 1,
    hargaSatuan: 0,
    budgetPlan: 0,
    actualCost: 0,
    selisih: 0,
    dp: { nominal: 0, jatuhTempo: "", sudahBayar: false },
    pelunasan: { nominal: 0, jatuhTempo: "", sudahBayar: false },
    totalTerbayar: 0,
    sisaPembayaran: 0,
    statusBayar: "Belum Dibayar",
    metodeBayar: "Transfer",
    catatan: "",
  });

  const [form, setForm] = useState<BudgetItem>(item || emptyItem());

  function updateField(field: string, value: string | number | boolean) {
    setForm((prev) => {
      const next = { ...prev };
      if (field.startsWith("dp.") || field.startsWith("pelunasan.")) {
        const [stage, subField] = field.split(".") as ["dp" | "pelunasan", string];
        next[stage] = { ...next[stage], [subField]: value };
      } else {
        (next as Record<string, unknown>)[field] = value;
      }
      next.budgetPlan = Number(next.qty) * Number(next.hargaSatuan);
      next.selisih = next.budgetPlan - Number(next.actualCost);
      let terbayar = 0;
      if (next.dp.sudahBayar) terbayar += next.dp.nominal;
      if (next.pelunasan.sudahBayar) terbayar += next.pelunasan.nominal;
      next.totalTerbayar = terbayar;
      next.sisaPembayaran = Number(next.actualCost) - terbayar;
      if (next.dp.sudahBayar && next.pelunasan.sudahBayar) next.statusBayar = "Lunas";
      else if (next.dp.sudahBayar) next.statusBayar = "DP";
      else next.statusBayar = "Belum Dibayar";
      return next;
    });
  }

  function handleKategoriChange(val: string) {
    if (val === "__new__") {
      setShowNewCategory(true);
    } else {
      updateField("kategori", val);
      setShowNewCategory(false);
    }
  }

  function handleAddCategory() {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      updateField("kategori", newCategoryName.trim());
      setNewCategoryName("");
      setShowNewCategory(false);
    }
  }

  function handleSaveAndAdd() {
    onSave({ ...form });
    setAddedCount((c) => c + 1);
    setForm({ ...emptyItem(), id: Date.now().toString() });
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 lg:inset-0 lg:flex lg:items-center lg:justify-center z-50">
        <div className="bg-card rounded-t-2xl lg:rounded-2xl w-full lg:max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
          <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between rounded-t-2xl z-10">
            <div>
              <h2 className="font-serif text-lg text-ink">
                {isEdit ? "Edit Item" : "Tambah Item Budget"}
              </h2>
              {addedCount > 0 && !isEdit && (
                <p className="text-xs text-success">{addedCount} item ditambahkan</p>
              )}
            </div>
            <button onClick={onClose} className="text-ink-lighter hover:text-ink text-xl leading-none">✕</button>
          </div>

          <div className="p-5 space-y-4">
            {/* Kategori */}
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Kategori</label>
              <select
                value={showNewCategory ? "__new__" : form.kategori}
                onChange={(e) => handleKategoriChange(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="__new__">+ Tambah Kategori Baru</option>
              </select>
              {showNewCategory && (
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1 border border-border rounded-lg px-3 py-2 text-sm bg-background text-ink"
                    placeholder="Nama kategori baru"
                    autoFocus
                  />
                  <button onClick={handleAddCategory} className="px-3 py-2 bg-ink text-white rounded-lg text-sm">Tambah</button>
                </div>
              )}
            </div>

            {/* Item + Vendor */}
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Item</label>
              <input type="text" value={form.item} onChange={(e) => updateField("item", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" placeholder="Nama item" />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Vendor</label>
              <input type="text" value={form.vendor} onChange={(e) => updateField("vendor", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" placeholder="Nama vendor" />
            </div>

            {/* Qty + Harga */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-light mb-1">Qty</label>
                <input type="number" value={form.qty} onChange={(e) => updateField("qty", parseInt(e.target.value) || 0)}
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-light mb-1">Harga Satuan</label>
                <input type="number" value={form.hargaSatuan} onChange={(e) => updateField("hargaSatuan", parseInt(e.target.value) || 0)}
                  className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
              </div>
            </div>

            <div className="rounded-lg bg-butter-light p-3">
              <p className="text-xs text-ink-light">Budget Plan (otomatis)</p>
              <p className="text-sm font-semibold text-ink">{formatRupiah(form.qty * form.hargaSatuan)}</p>
            </div>

            {/* Actual */}
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Actual Cost</label>
              <input type="number" value={form.actualCost} onChange={(e) => updateField("actualCost", parseInt(e.target.value) || 0)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
            </div>

            {/* DP */}
            <div className="rounded-lg border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Tahap 1: DP</h3>
                <label className="flex items-center gap-2 text-xs text-ink-light cursor-pointer">
                  <input type="checkbox" checked={form.dp.sudahBayar} onChange={(e) => updateField("dp.sudahBayar", e.target.checked)} className="rounded accent-sage" />
                  Sudah Dibayar
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1">Nominal DP</label>
                  <input type="number" value={form.dp.nominal} onChange={(e) => updateField("dp.nominal", parseInt(e.target.value) || 0)}
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1">Jatuh Tempo DP</label>
                  <input type="date" value={form.dp.jatuhTempo} onChange={(e) => updateField("dp.jatuhTempo", e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
                </div>
              </div>
            </div>

            {/* Pelunasan */}
            <div className="rounded-lg border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Tahap 2: Pelunasan</h3>
                <label className="flex items-center gap-2 text-xs text-ink-light cursor-pointer">
                  <input type="checkbox" checked={form.pelunasan.sudahBayar} onChange={(e) => updateField("pelunasan.sudahBayar", e.target.checked)} className="rounded accent-sage" />
                  Sudah Dibayar
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1">Nominal Pelunasan</label>
                  <input type="number" value={form.pelunasan.nominal} onChange={(e) => updateField("pelunasan.nominal", parseInt(e.target.value) || 0)}
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1">Jatuh Tempo Pelunasan</label>
                  <input type="date" value={form.pelunasan.jatuhTempo} onChange={(e) => updateField("pelunasan.jatuhTempo", e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink" />
                </div>
              </div>
            </div>

            {/* Auto summary */}
            <div className="rounded-lg bg-sage-light p-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-ink-lighter">Total Terbayar</span>
                <p className="font-mono font-semibold text-ink">
                  {formatRupiah((form.dp.sudahBayar ? form.dp.nominal : 0) + (form.pelunasan.sudahBayar ? form.pelunasan.nominal : 0))}
                </p>
              </div>
              <div>
                <span className="text-ink-lighter">Status</span>
                <p className="font-semibold text-ink">
                  {form.dp.sudahBayar && form.pelunasan.sudahBayar ? "Lunas" : form.dp.sudahBayar ? "DP" : "Belum Dibayar"}
                </p>
              </div>
            </div>

            {/* Metode + Catatan */}
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Metode Bayar</label>
              <select value={form.metodeBayar} onChange={(e) => updateField("metodeBayar", e.target.value as PaymentMethod)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink">
                <option>Cash</option><option>Transfer</option><option>Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-light mb-1">Catatan</label>
              <textarea value={form.catatan} onChange={(e) => updateField("catatan", e.target.value)} rows={2}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-ink resize-none" placeholder="Catatan tambahan..." />
            </div>

            {/* Buttons */}
            {isEdit ? (
              <button onClick={() => { onSave(form); onClose(); }}
                className="w-full py-3 bg-ink text-white rounded-lg font-medium text-sm hover:bg-ink-light transition-colors">
                Simpan Perubahan
              </button>
            ) : (
              <div className="flex gap-3">
                <button onClick={handleSaveAndAdd}
                  className="flex-1 py-3 border border-ink text-ink rounded-lg font-medium text-sm hover:bg-blush-light transition-colors">
                  Simpan & Tambah Lagi
                </button>
                <button onClick={() => { onSave(form); onClose(); }}
                  className="flex-1 py-3 bg-ink text-white rounded-lg font-medium text-sm hover:bg-ink-light transition-colors">
                  Selesai
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main Page ───
export default function BudgetPage() {
  const [budgetSetup, setBudgetSetup] = useState<BudgetSetup>(mockBudgetSetup);
  const [items, setItems] = useState<BudgetItem[]>(mockBudgetItems);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<BudgetItem | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSetup, setShowSetup] = useState(!mockBudgetSetup.isSetupDone);
  const [showReallocation, setShowReallocation] = useState(false);
  const [reallocateFrom, setReallocateFrom] = useState<string | undefined>();

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];

  const filtered = items.filter((item) => {
    if (filterStatus !== "Semua" && item.statusBayar !== filterStatus) return false;
    return true;
  });

  const totalPlan = items.reduce((s, i) => s + i.budgetPlan, 0);
  const totalActual = items.reduce((s, i) => s + i.actualCost, 0);
  const totalTerbayar = items.reduce((s, i) => s + i.totalTerbayar, 0);
  const sisaTagihan = totalActual - totalTerbayar;
  const sisaTarget = budgetSetup.targetBudget - totalPlan;
  const usedCategories = [...new Set(items.map((i) => i.kategori))].sort();

  function handleSave(item: BudgetItem) {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = item; return next; }
      return [...prev, item];
    });
  }

  function handleDelete(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function handleTogglePayment(id: string, stage: "dp" | "pelunasan") {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, [stage]: { ...item[stage], sudahBayar: !item[stage].sudahBayar } };
        let terbayar = 0;
        if (next.dp.sudahBayar) terbayar += next.dp.nominal;
        if (next.pelunasan.sudahBayar) terbayar += next.pelunasan.nominal;
        next.totalTerbayar = terbayar;
        next.sisaPembayaran = next.actualCost - terbayar;
        if (next.dp.sudahBayar && next.pelunasan.sudahBayar) next.statusBayar = "Lunas";
        else if (next.dp.sudahBayar) next.statusBayar = "DP";
        else next.statusBayar = "Belum Dibayar";
        return next;
      })
    );
  }

  function handleReallocation(r: Reallocation) {
    setBudgetSetup((prev) => ({
      ...prev,
      allocations: prev.allocations.map((a) => {
        if (a.kategori === r.dariKategori) return { ...a, alokasiSaatIni: a.alokasiSaatIni - r.nominal };
        if (a.kategori === r.keKategori) return { ...a, alokasiSaatIni: a.alokasiSaatIni + r.nominal };
        return a;
      }),
      reallocations: [...prev.reallocations, r],
    }));
    setShowReallocation(false);
  }

  // ─── Setup not done: show setup screen ───
  if (!budgetSetup.isSetupDone) {
    return (
      <div className="p-4 lg:p-8 max-w-3xl mx-auto">
        <div className="text-center py-16">
          <p className="text-5xl mb-4">💰</p>
          <h1 className="font-serif text-2xl lg:text-3xl text-ink mb-2">Setup Budget Pernikahan</h1>
          <p className="text-ink-light mb-6">Tentukan target budget dan proporsi per kategori sebelum mulai menambahkan item.</p>
          <button
            onClick={() => setShowSetup(true)}
            className="px-6 py-3 bg-ink text-white rounded-lg font-medium hover:bg-ink-light transition-colors"
          >
            Atur Budget Sekarang
          </button>
        </div>
        {showSetup && (
          <BudgetSetupModal
            setup={budgetSetup}
            customCategories={customCategories}
            onSave={(s) => { setBudgetSetup(s); setShowSetup(false); }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl text-ink">Budget Planner</h1>
          <p className="text-sm text-ink-lighter mt-0.5">Kelola anggaran pernikahan kamu</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowSetup(true)}
            className="px-3 py-2.5 border border-border rounded-lg text-sm text-ink-light hover:bg-blush-light transition-colors">
            ⚙️ <span className="hidden sm:inline">Edit Budget</span>
          </button>
          <button onClick={() => { setEditItem(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-ink text-white rounded-lg text-sm font-medium hover:bg-ink-light transition-colors">
            <span className="text-lg leading-none">+</span>
            <span className="hidden sm:inline">Tambah Item</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
        <SummaryCard label="Target Budget" value={formatRupiah(budgetSetup.targetBudget)} />
        <SummaryCard label="Total Plan" value={formatRupiah(totalPlan)} />
        <SummaryCard label="Total Actual" value={formatRupiah(totalActual)} />
        <SummaryCard label="Total Terbayar" value={formatRupiah(totalTerbayar)} color="text-success" />
        <SummaryCard label="Sisa Tagihan" value={formatRupiah(sisaTagihan)} color={sisaTagihan > 0 ? "text-warning" : "text-success"} />
        <SummaryCard label="Sisa Target" value={formatRupiah(sisaTarget)} color={sisaTarget >= 0 ? "text-success" : "text-danger"} />
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-border bg-card p-4 mb-6">
        <div className="flex justify-between text-xs text-ink-light mb-2">
          <span>Terpakai: {formatRupiah(totalPlan)}</span>
          <span>Target: {formatRupiah(budgetSetup.targetBudget)}</span>
        </div>
        <div className="w-full h-3 bg-blush-light rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${totalPlan > budgetSetup.targetBudget ? "bg-danger" : "bg-blush"}`}
            style={{ width: `${Math.min((totalPlan / budgetSetup.targetBudget) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-ink-lighter mt-1.5">
          {Math.round((totalPlan / budgetSetup.targetBudget) * 100)}% dari target budget
        </p>
      </div>

      {/* Upcoming Payments */}
      <UpcomingPaymentsSection items={items} />

      {/* Category Overview */}
      <CategoryOverview
        allocations={budgetSetup.allocations}
        items={items}
        reallocations={budgetSetup.reallocations}
        onReallocate={(kat) => { setReallocateFrom(kat); setShowReallocation(true); }}
      />

      {/* Filter status */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-border rounded-lg px-3 py-2 text-sm bg-card text-ink">
          <option>Semua</option><option>Belum Dibayar</option><option>DP</option><option>Lunas</option>
        </select>
        <span className="text-sm text-ink-lighter self-center ml-auto">{filtered.length} item</span>
      </div>

      {/* Items grouped by category */}
      <div className="space-y-6 mb-6">
        {usedCategories.map((cat) => {
            const catItems = filtered.filter((i) => i.kategori === cat);
            if (catItems.length === 0) return null;
            return (
              <div key={cat}>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-ink">{cat}</h3>
                  <span className="text-xs text-ink-lighter">({catItems.length} item)</span>
                </div>

                {/* Desktop table per category */}
                <div className="hidden lg:block rounded-xl border border-border bg-card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-background">
                        <th className="text-left px-4 py-2.5 font-medium text-ink-light text-xs">Item</th>
                        <th className="text-left px-4 py-2.5 font-medium text-ink-light text-xs">Vendor</th>
                        <th className="text-right px-4 py-2.5 font-medium text-ink-light text-xs">Budget Plan</th>
                        <th className="text-right px-4 py-2.5 font-medium text-ink-light text-xs">Actual</th>
                        <th className="text-center px-4 py-2.5 font-medium text-ink-light text-xs">DP</th>
                        <th className="text-center px-4 py-2.5 font-medium text-ink-light text-xs">Pelunasan</th>
                        <th className="text-center px-4 py-2.5 font-medium text-ink-light text-xs">Status</th>
                        <th className="text-center px-4 py-2.5 font-medium text-ink-light text-xs">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {catItems.map((item) => {
                        const urgency = getPaymentUrgency(item);
                        const badge = getPaymentBadge(item);
                        return (
                          <tr key={item.id} className={`border-b border-border last:border-0 hover:bg-blush-light/30 transition-colors ${URGENCY_BORDER[urgency]}`}>
                            <td className="px-4 py-2.5 font-medium text-ink">
                              <div className="flex items-center gap-2">
                                {item.item}
                                {badge && <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${urgency === "overdue" ? "bg-red-100 text-danger" : "bg-amber-100 text-warning"}`}>{badge}</span>}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-ink-light text-sm">{item.vendor}</td>
                            <td className="px-4 py-2.5 text-right font-mono text-ink">{formatRupiah(item.budgetPlan)}</td>
                            <td className="px-4 py-2.5 text-right font-mono text-ink">{formatRupiah(item.actualCost)}</td>
                            <td className="px-4 py-2 text-center">
                              <div className="text-xs">
                                <p className="font-mono">{formatRupiah(item.dp.nominal)}</p>
                                <p className="text-ink-lighter">{formatDate(item.dp.jatuhTempo)}</p>
                                <button onClick={() => handleTogglePayment(item.id, "dp")}
                                  className={`inline-block mt-0.5 text-[10px] px-2 py-0.5 rounded-full cursor-pointer transition-colors ${item.dp.sudahBayar ? "bg-emerald-50 text-success hover:bg-emerald-100" : "bg-red-50 text-danger hover:bg-red-100"}`}>
                                  {item.dp.sudahBayar ? "✓ Dibayar" : "○ Belum"}
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-2 text-center">
                              <div className="text-xs">
                                <p className="font-mono">{formatRupiah(item.pelunasan.nominal)}</p>
                                <p className="text-ink-lighter">{formatDate(item.pelunasan.jatuhTempo)}</p>
                                <button onClick={() => handleTogglePayment(item.id, "pelunasan")}
                                  className={`inline-block mt-0.5 text-[10px] px-2 py-0.5 rounded-full cursor-pointer transition-colors ${item.pelunasan.sudahBayar ? "bg-emerald-50 text-success hover:bg-emerald-100" : "bg-red-50 text-danger hover:bg-red-100"}`}>
                                  {item.pelunasan.sudahBayar ? "✓ Dibayar" : "○ Belum"}
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[item.statusBayar]}`}>{item.statusBayar}</span>
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button onClick={() => { setEditItem(item); setShowForm(true); }} className="p-1.5 rounded hover:bg-blush-light text-ink-lighter hover:text-ink transition-colors" title="Edit">✏️</button>
                                <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-red-50 text-ink-lighter hover:text-danger transition-colors" title="Hapus">🗑️</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards per category */}
                <div className="lg:hidden space-y-2">
                  {catItems.map((item) => {
                    const urgency = getPaymentUrgency(item);
                    const badge = getPaymentBadge(item);
                    return (
                      <div key={item.id} className={`rounded-xl border border-border bg-card overflow-hidden ${URGENCY_BORDER[urgency]}`}>
                        <button onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                          className="w-full px-4 py-3 flex items-center justify-between text-left">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-ink truncate">{item.item}</p>
                              {badge && <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0 ${urgency === "overdue" ? "bg-red-100 text-danger" : "bg-amber-100 text-warning"}`}>{badge}</span>}
                            </div>
                            <p className="text-xs text-ink-light">{item.vendor}</p>
                          </div>
                          <div className="text-right ml-3 flex-shrink-0">
                            <p className="font-mono text-sm font-semibold text-ink">{formatRupiah(item.budgetPlan)}</p>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium border mt-0.5 ${STATUS_COLORS[item.statusBayar]}`}>{item.statusBayar}</span>
                          </div>
                        </button>

                        {expandedId === item.id && (
                          <div className="px-4 pb-4 border-t border-border pt-3 space-y-3">
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div><span className="text-ink-lighter">Actual Cost</span><p className="font-mono font-medium text-ink">{formatRupiah(item.actualCost)}</p></div>
                              <div><span className="text-ink-lighter">Selisih</span><p className={`font-mono font-medium ${item.selisih < 0 ? "text-danger" : "text-success"}`}>{formatRupiah(item.selisih)}</p></div>
                            </div>
                            <div className="rounded-lg bg-background p-3 space-y-2">
                              <p className="text-xs font-semibold text-ink">Tahapan Pembayaran</p>
                              <div className="flex items-center justify-between text-xs">
                                <div>
                                  <span className="text-ink-lighter">DP</span>
                                  <p className="font-mono font-medium text-ink">{formatRupiah(item.dp.nominal)}</p>
                                  <p className="text-ink-lighter">{formatDate(item.dp.jatuhTempo)}</p>
                                </div>
                                <button onClick={() => handleTogglePayment(item.id, "dp")}
                                  className={`text-[10px] px-3 py-1 rounded-full font-medium transition-colors ${item.dp.sudahBayar ? "bg-emerald-50 text-success hover:bg-emerald-100" : "bg-red-50 text-danger hover:bg-red-100"}`}>
                                  {item.dp.sudahBayar ? "✓ Dibayar" : "○ Tandai Bayar"}
                                </button>
                              </div>
                              <div className="border-t border-border pt-2 flex items-center justify-between text-xs">
                                <div>
                                  <span className="text-ink-lighter">Pelunasan</span>
                                  <p className="font-mono font-medium text-ink">{formatRupiah(item.pelunasan.nominal)}</p>
                                  <p className="text-ink-lighter">{formatDate(item.pelunasan.jatuhTempo)}</p>
                                </div>
                                <button onClick={() => handleTogglePayment(item.id, "pelunasan")}
                                  className={`text-[10px] px-3 py-1 rounded-full font-medium transition-colors ${item.pelunasan.sudahBayar ? "bg-emerald-50 text-success hover:bg-emerald-100" : "bg-red-50 text-danger hover:bg-red-100"}`}>
                                  {item.pelunasan.sudahBayar ? "✓ Dibayar" : "○ Tandai Bayar"}
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div><span className="text-ink-lighter">Total Terbayar</span><p className="font-mono font-medium text-success">{formatRupiah(item.totalTerbayar)}</p></div>
                              <div><span className="text-ink-lighter">Sisa Bayar</span><p className={`font-mono font-medium ${item.sisaPembayaran > 0 ? "text-warning" : "text-ink-lighter"}`}>{formatRupiah(item.sisaPembayaran)}</p></div>
                              <div><span className="text-ink-lighter">Metode</span><p className="font-medium text-ink">{item.metodeBayar}</p></div>
                            </div>
                            {item.catatan && <p className="text-xs text-ink-light bg-butter-light rounded-lg p-2">📝 {item.catatan}</p>}
                            <div className="flex gap-2 pt-1">
                              <button onClick={() => { setEditItem(item); setShowForm(true); }}
                                className="flex-1 py-2 text-xs font-medium border border-border rounded-lg hover:bg-blush-light transition-colors text-ink">✏️ Edit</button>
                              <button onClick={() => handleDelete(item.id)}
                                className="flex-1 py-2 text-xs font-medium border border-red-200 rounded-lg hover:bg-red-50 transition-colors text-danger">🗑️ Hapus</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">💰</p>
          <p className="text-ink-light">Belum ada item budget.</p>
          <button onClick={() => { setEditItem(null); setShowForm(true); }}
            className="mt-3 text-sm font-medium text-ink underline">Tambah item pertama</button>
        </div>
      )}

      {/* Modals */}
      {showSetup && (
        <BudgetSetupModal
          setup={budgetSetup}
          customCategories={customCategories}
          onSave={(s) => { setBudgetSetup(s); setShowSetup(false); }}
          onClose={() => setShowSetup(false)}
        />
      )}
      {showForm && (
        <BudgetFormModal
          item={editItem}
          categories={allCategories}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          onSave={handleSave}
          onAddCategory={(name) => setCustomCategories((prev) => [...prev, name])}
        />
      )}
      {showReallocation && (
        <ReallocationModal
          allocations={budgetSetup.allocations}
          items={items}
          fromKategori={reallocateFrom}
          onSave={handleReallocation}
          onClose={() => setShowReallocation(false)}
        />
      )}
    </div>
  );
}
