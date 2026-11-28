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

const STATUS_STYLE: Record<PaymentStatus, string> = {
  "Belum Dibayar": "bg-blush text-ink",
  DP: "bg-butter text-ink",
  Lunas: "bg-sage text-ink",
};

const URGENCY_ACCENT: Record<string, string> = {
  overdue: "border-l-4 border-l-blush-deep",
  warning: "border-l-4 border-l-butter",
  normal: "",
};

// shared input style matching Seserahan
const inputCls = "h-11 w-full rounded-2xl border border-ink/10 bg-white px-3.5 text-[15px] outline-none transition placeholder:text-ink-soft/60 focus:border-ink/40 focus:ring-4 focus:ring-lilac";
const selectCls = "h-11 w-full rounded-2xl border border-ink/10 bg-white px-3 text-[15px] outline-none transition focus:border-ink/40 focus:ring-4 focus:ring-lilac";
const labelCls = "text-xs font-medium tracking-wide text-ink-soft uppercase";

// ─── Stat Tile (matching Checklist) ───
function StatTile({ label, value, hint, emoji, alert }: { label: string; value: string; hint?: string; emoji: string; alert?: boolean }) {
  return (
    <div className={`rounded-3xl border p-4 md:p-5 transition ${alert ? "border-blush-deep/30 bg-blush/30" : "border-ink/5 bg-white"}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg" aria-hidden>{emoji}</span>
        <span className="text-xs font-medium tracking-widest text-ink-soft uppercase">{label}</span>
      </div>
      <p className="font-serif text-2xl md:text-3xl leading-none tabular-nums">{value}</p>
      {hint && <p className="text-xs text-ink-soft mt-2">{hint}</p>}
    </div>
  );
}

// ─── Sheet (bottom sheet mobile, center modal desktop) ───
function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Tutup" onClick={onClose}
        className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]" />
      <div className={`absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-[28px] bg-cream shadow-2xl
        md:inset-0 md:m-auto md:bottom-auto md:max-h-[85vh] md:rounded-[28px] ${wide ? "md:max-w-2xl" : "md:max-w-lg"} md:w-full`}>
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-ink/15 md:hidden" aria-hidden />
        <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 md:px-6 md:pt-6">
          <div className="min-w-0">
            <h2 className="font-serif text-2xl leading-tight md:text-3xl">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-lg transition hover:bg-ink hover:text-cream">
            ×
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-6 md:px-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Budget Setup ───
function BudgetSetupModal({
  setup, customCategories, onSave, onClose,
}: {
  setup: BudgetSetup; customCategories: string[]; onSave: (setup: BudgetSetup) => void; onClose?: () => void;
}) {
  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];
  const [targetBudget, setTargetBudget] = useState(setup.targetBudget);
  const [allocations, setAllocations] = useState<CategoryAllocation[]>(
    setup.isSetupDone ? setup.allocations : createEvenAllocations(targetBudget, allCategories)
  );

  function handleTargetChange(val: number) {
    setTargetBudget(val);
    setAllocations((prev) => prev.map((a) => ({
      ...a,
      alokasiAwal: Math.round((a.proporsi / 100) * val),
      alokasiSaatIni: Math.round((a.proporsi / 100) * val),
    })));
  }

  function handleProporsiChange(kategori: string, proporsi: number) {
    setAllocations((prev) => prev.map((a) =>
      a.kategori === kategori
        ? { ...a, proporsi, alokasiAwal: Math.round((proporsi / 100) * targetBudget), alokasiSaatIni: Math.round((proporsi / 100) * targetBudget) }
        : a
    ));
  }

  const totalProporsi = allocations.reduce((s, a) => s + a.proporsi, 0);
  const totalAlokasi = allocations.reduce((s, a) => s + a.alokasiSaatIni, 0);

  return (
    <Sheet open title={setup.isSetupDone ? "Edit Budget & Proporsi" : "Setup Budget Pernikahan"} subtitle="Tentukan target dan proporsi per kategori" onClose={onClose ?? (() => {})} wide>
      <div className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Target Budget Total</span>
          <input type="number" value={targetBudget} onChange={(e) => handleTargetChange(parseInt(e.target.value) || 0)}
            className={inputCls + " font-serif text-xl"} placeholder="150000000" />
          <span className="text-xs text-ink-soft">{formatRupiah(targetBudget)}</span>
        </label>

        <div>
          <div className="flex items-center justify-between mb-3">
            <span className={labelCls}>Proporsi per Kategori</span>
            <button onClick={() => setAllocations(createEvenAllocations(targetBudget, allCategories))}
              className="min-h-9 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium transition hover:border-ink/30">
              Bagi rata
            </button>
          </div>

          <div className="rounded-2xl border border-ink/5 bg-white overflow-hidden">
            <div className="grid grid-cols-[1fr_70px_auto] gap-0 text-[11px] font-medium tracking-widest text-ink-soft uppercase bg-ink/[0.03] px-4 py-2.5 border-b border-ink/5">
              <span>Kategori</span><span className="text-center">%</span><span className="text-right min-w-[90px]">Alokasi</span>
            </div>
            <div className="max-h-[280px] overflow-y-auto divide-y divide-ink/5">
              {allocations.map((a) => (
                <div key={a.kategori} className="grid grid-cols-[1fr_70px_auto] gap-0 items-center px-4 py-2 hover:bg-blush/10 transition">
                  <span className="text-sm truncate">{a.kategori}</span>
                  <input type="number" min={0} max={100} step={0.5} value={a.proporsi}
                    onChange={(e) => handleProporsiChange(a.kategori, parseFloat(e.target.value) || 0)}
                    className="w-14 mx-auto rounded-xl border border-ink/10 bg-cream px-2 py-1 text-sm text-center outline-none focus:ring-2 focus:ring-lilac" />
                  <span className="text-sm tabular-nums text-ink-soft text-right min-w-[90px]">{formatRupiah(a.alokasiSaatIni)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between mt-3 text-sm">
            <span className={`font-medium ${Math.abs(totalProporsi - 100) > 0.5 ? "text-rose-700" : "text-emerald-700"}`}>
              Total: {totalProporsi.toFixed(1)}%
            </span>
            <span className="tabular-nums text-ink-soft">{formatRupiah(totalAlokasi)} / {formatRupiah(targetBudget)}</span>
          </div>
          {Math.abs(totalProporsi - 100) > 0.5 && (
            <p className="text-xs text-rose-700 mt-1">Total proporsi harus mendekati 100%. Sisa: {(100 - totalProporsi).toFixed(1)}%</p>
          )}
        </div>

        <button
          onClick={() => onSave({ targetBudget, isSetupDone: true, allocations, reallocations: setup.reallocations })}
          disabled={Math.abs(totalProporsi - 100) > 1}
          className="min-h-12 w-full rounded-full bg-ink text-cream font-medium transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-35 disabled:pointer-events-none">
          {setup.isSetupDone ? "Simpan Perubahan" : "Mulai Kelola Budget ✨"}
        </button>
      </div>
    </Sheet>
  );
}

// ─── Reallocation Modal ───
function ReallocationModal({
  allocations, items, onSave, onClose, fromKategori,
}: {
  allocations: CategoryAllocation[]; items: BudgetItem[]; onSave: (r: Reallocation) => void; onClose: () => void; fromKategori?: string;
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
    <Sheet open title="Pindahkan Budget" subtitle="Alokasikan sisa dana ke kantong lain" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Dari Kategori</span>
          <select value={dari} onChange={(e) => { setDari(e.target.value); setNominal(0); }} className={selectCls}>
            <option value="">Pilih kategori asal...</option>
            {eligible.map((a) => (
              <option key={a.kategori} value={a.kategori}>{a.kategori} (sisa {formatRupiah(getCategorySummary(items, a).sisaKantong)})</option>
            ))}
          </select>
          {eligible.length === 0 && <span className="text-xs text-ink-soft">Belum ada kategori yang lunas semua dan punya sisa.</span>}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Ke Kategori</span>
          <select value={ke} onChange={(e) => setKe(e.target.value)} className={selectCls}>
            <option value="">Pilih kategori tujuan...</option>
            {allocations.filter((a) => a.kategori !== dari).map((a) => (
              <option key={a.kategori} value={a.kategori}>{a.kategori}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Nominal {maxNominal > 0 && <span className="normal-case tracking-normal text-ink-soft">(maks {formatRupiah(maxNominal)})</span>}</span>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-ink-soft">Rp</span>
            <input type="number" value={nominal} onChange={(e) => setNominal(Math.min(parseInt(e.target.value) || 0, maxNominal))}
              className={inputCls + " pl-10 tabular-nums"} />
          </div>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Catatan (opsional)</span>
          <input type="text" value={catatan} onChange={(e) => setCatatan(e.target.value)} className={inputCls} placeholder="Alasan pindah..." />
        </label>
        <button
          onClick={() => onSave({ id: Date.now().toString(), dariKategori: dari, keKategori: ke, nominal, tanggal: new Date().toISOString().slice(0, 10), catatan })}
          disabled={!dari || !ke || nominal <= 0}
          className="min-h-12 w-full rounded-full bg-ink text-cream font-medium transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-35 disabled:pointer-events-none">
          Pindahkan {nominal > 0 ? formatRupiah(nominal) : ""} →
        </button>
      </div>
    </Sheet>
  );
}

// ─── Category Card ───
function CategoryCard({ allocation, items, onReallocate }: {
  allocation: CategoryAllocation; items: BudgetItem[]; onReallocate: (kategori: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const summary = getCategorySummary(items, allocation);
  const allLunas = isCategoryFullyPaid(items, allocation.kategori);
  const usagePercent = allocation.alokasiSaatIni > 0
    ? Math.min(Math.round((summary.totalActual / allocation.alokasiSaatIni) * 100), 100) : 0;

  return (
    <div className={`rounded-3xl border bg-white overflow-hidden transition hover:border-ink/20 ${open ? "border-ink/20 shadow-sm" : "border-ink/5"}`}>
      <button onClick={() => setOpen(!open)} className="w-full px-5 py-4 flex items-center justify-between text-left">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium truncate">{allocation.kategori}</span>
            {allLunas && summary.itemCount > 0 && (
              <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-medium">Lunas ✓</span>
            )}
            <span className="text-xs text-ink-soft">{summary.itemCount} item</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-ink-soft">
            <span className="tabular-nums">{formatRupiah(summary.totalActual)}</span>
            <span>/</span>
            <span className="tabular-nums">{formatRupiah(allocation.alokasiSaatIni)}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`font-serif text-lg tabular-nums ${usagePercent >= 100 ? "text-rose-700" : ""}`}>{usagePercent}%</span>
          <span className={`text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
        </div>
      </button>

      <div className="px-5 pb-1">
        <div className="h-1.5 overflow-hidden rounded-full bg-ink/5">
          <div className={`h-full rounded-full transition-all ${summary.totalActual > allocation.alokasiSaatIni ? "bg-blush-deep" : "bg-sage"}`}
            style={{ width: `${usagePercent}%` }} />
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/5 mt-3 px-5 py-4">
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Alokasi", val: formatRupiah(allocation.alokasiSaatIni) },
              { label: "Total Plan", val: formatRupiah(summary.totalPlan) },
              { label: "Total Actual", val: formatRupiah(summary.totalActual) },
              { label: "Sisa Kantong", val: formatRupiah(summary.sisaKantong), cls: summary.sisaKantong < 0 ? "text-rose-700" : "text-emerald-700" },
            ].map((d) => (
              <div key={d.label}>
                <dt className="text-[11px] text-ink-soft">{d.label}</dt>
                <dd className={`font-serif text-lg tabular-nums ${d.cls || ""}`}>{d.val}</dd>
              </div>
            ))}
          </dl>
          {allLunas && summary.sisaKantong > 0 && (
            <button onClick={() => onReallocate(allocation.kategori)}
              className="mt-3 min-h-9 rounded-full border border-ink/10 bg-white px-4 text-xs font-medium transition hover:border-ink/30 hover:-translate-y-0.5">
              💸 Pindahkan sisa ke kantong lain
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Category Overview ───
function CategoryOverview({
  allocations, items, reallocations, onReallocate,
}: {
  allocations: CategoryAllocation[]; items: BudgetItem[]; reallocations: Reallocation[]; onReallocate: (kategori: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const categoriesWithItems = allocations.filter((a) => getCategorySummary(items, a).itemCount > 0 || a.alokasiSaatIni > 0);
  const displayed = showAll ? allocations : categoriesWithItems;

  return (
    <section className="mb-8">
      <button onClick={() => setVisible(!visible)}
        className="group flex items-center gap-3 mb-4 text-left">
        <h2 className="text-xs font-medium tracking-widest text-ink-soft uppercase group-hover:text-ink transition">
          💰 Kantong per Kategori
        </h2>
        <span className={`text-ink-soft transition-transform ${visible ? "rotate-180" : ""}`}>▾</span>
        {!visible && <span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs tabular-nums">{categoriesWithItems.length} aktif</span>}
      </button>

      {visible && (
        <>
          <div className="flex justify-end mb-3">
            <button onClick={() => setShowAll(!showAll)}
              className="min-h-9 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium transition hover:border-ink/30">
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
        <div className="mt-4 rounded-3xl border border-ink/5 bg-white/60 px-5 py-4">
          <p className="text-[11px] font-medium tracking-widest text-ink-soft uppercase mb-2">Riwayat Realokasi</p>
          <div className="flex flex-col gap-1.5">
            {reallocations.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-1.5 text-sm">
                <span className="font-medium tabular-nums">{formatRupiah(r.nominal)}</span>
                <span className="text-ink-soft">dari</span>
                <span className="rounded-full bg-blush/40 px-2 py-0.5 text-xs font-medium">{r.dariKategori}</span>
                <span className="text-ink-soft">→</span>
                <span className="rounded-full bg-sage/40 px-2 py-0.5 text-xs font-medium">{r.keKategori}</span>
                <span className="text-xs text-ink-soft">· {formatDate(r.tanggal)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

// ─── Upcoming Payments ───
function UpcomingPaymentsSection({ items }: { items: BudgetItem[] }) {
  const [showAll, setShowAll] = useState(false);
  const upcoming = useMemo(() => getUpcomingPayments(items), [items]);
  if (upcoming.length === 0) return null;
  const displayed = showAll ? upcoming : upcoming.slice(0, 5);

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-medium tracking-widest text-ink-soft uppercase">⏰ Pembayaran Mendatang</h2>
        <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-medium tabular-nums">{upcoming.length}</span>
      </div>
      <div className="flex flex-col gap-2">
        {displayed.map((p, i) => {
          const isOverdue = p.sisaHari < 0;
          const isUrgent = p.sisaHari >= 0 && p.sisaHari <= 7;
          return (
            <div key={`${p.itemId}-${p.tahap}-${i}`}
              className={`flex items-center gap-4 rounded-2xl border p-4 transition ${
                isOverdue ? "border-blush-deep/30 bg-blush/30" : isUrgent ? "border-butter bg-butter/30" : "border-ink/5 bg-white"
              }`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate">{p.itemName}</span>
                  <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-medium">{p.tahap}</span>
                </div>
                <p className="text-xs text-ink-soft mt-0.5">{p.vendor} · {p.kategori}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-serif text-lg tabular-nums">{formatRupiah(p.nominal)}</p>
                <p className={`text-xs font-medium ${isOverdue ? "text-rose-700" : isUrgent ? "text-amber-700" : "text-ink-soft"}`}>
                  {isOverdue ? `Terlambat ${Math.abs(p.sisaHari)} hari 🚨`
                    : p.sisaHari === 0 ? "Hari ini! ⚡"
                    : `H-${p.sisaHari} · ${formatDate(p.jatuhTempo)}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {upcoming.length > 5 && (
        <button onClick={() => setShowAll(!showAll)}
          className="mt-3 min-h-9 rounded-full border border-ink/10 bg-white px-4 text-xs font-medium transition hover:border-ink/30">
          {showAll ? "Tutup" : `Lihat semua (${upcoming.length})`}
        </button>
      )}
    </section>
  );
}

// ─── Budget Item Form ───
function BudgetFormModal({
  item, categories, onClose, onSave, onAddCategory,
}: {
  item: BudgetItem | null; categories: string[]; onClose: () => void; onSave: (item: BudgetItem) => void; onAddCategory: (name: string) => void;
}) {
  const isEdit = !!item;
  const [addedCount, setAddedCount] = useState(0);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const emptyItem = (): BudgetItem => ({
    id: Date.now().toString(), kategori: categories[0], item: "", vendor: "", qty: 1, hargaSatuan: 0,
    budgetPlan: 0, actualCost: 0, selisih: 0,
    dp: { nominal: 0, jatuhTempo: "", sudahBayar: false },
    pelunasan: { nominal: 0, jatuhTempo: "", sudahBayar: false },
    totalTerbayar: 0, sisaPembayaran: 0, statusBayar: "Belum Dibayar", metodeBayar: "Transfer", catatan: "",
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
    if (val === "__new__") setShowNewCategory(true);
    else { updateField("kategori", val); setShowNewCategory(false); }
  }

  function handleAddCategory() {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      updateField("kategori", newCategoryName.trim());
      setNewCategoryName(""); setShowNewCategory(false);
    }
  }

  function handleSaveAndAdd() {
    onSave({ ...form }); setAddedCount((c) => c + 1);
    setForm({ ...emptyItem(), id: Date.now().toString() });
  }

  return (
    <Sheet open title={isEdit ? "Edit Item" : "Tambah Item Budget"}
      subtitle={addedCount > 0 && !isEdit ? `${addedCount} item berhasil ditambahkan ✨` : "Isi detail item budget pernikahan"}
      onClose={onClose}>
      <div className="flex flex-col gap-4">
        {/* Kategori */}
        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Kategori</span>
          <select value={showNewCategory ? "__new__" : form.kategori} onChange={(e) => handleKategoriChange(e.target.value)} className={selectCls}>
            {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            <option value="__new__">+ Tambah Kategori Baru</option>
          </select>
          {showNewCategory && (
            <div className="flex gap-2 mt-1">
              <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)}
                className={inputCls} placeholder="Nama kategori baru" autoFocus />
              <button onClick={handleAddCategory}
                className="min-h-11 rounded-2xl bg-ink text-cream px-4 text-sm font-medium shrink-0 transition hover:-translate-y-0.5">Tambah</button>
            </div>
          )}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Item</span>
            <input type="text" value={form.item} onChange={(e) => updateField("item", e.target.value)} className={inputCls} placeholder="Nama item" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Vendor</span>
            <input type="text" value={form.vendor} onChange={(e) => updateField("vendor", e.target.value)} className={inputCls} placeholder="Nama vendor" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Qty</span>
            <input type="number" value={form.qty} onChange={(e) => updateField("qty", parseInt(e.target.value) || 0)} className={inputCls + " tabular-nums"} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Harga Satuan</span>
            <input type="number" value={form.hargaSatuan} onChange={(e) => updateField("hargaSatuan", parseInt(e.target.value) || 0)} className={inputCls + " tabular-nums"} />
          </label>
        </div>

        <div className="rounded-2xl bg-butter/30 p-4">
          <span className="text-[11px] text-ink-soft uppercase tracking-widest">Budget Plan (otomatis)</span>
          <p className="font-serif text-2xl tabular-nums">{formatRupiah(form.qty * form.hargaSatuan)}</p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className={labelCls}>Actual Cost</span>
          <input type="number" value={form.actualCost} onChange={(e) => updateField("actualCost", parseInt(e.target.value) || 0)} className={inputCls + " tabular-nums"} />
        </label>

        {/* DP */}
        <div className="rounded-2xl border border-ink/5 bg-white p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">Tahap 1: DP</span>
            <button type="button" role="switch" aria-checked={form.dp.sudahBayar} onClick={() => updateField("dp.sudahBayar", !form.dp.sudahBayar)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${form.dp.sudahBayar ? "bg-sage" : "bg-ink/15"}`}>
              <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${form.dp.sudahBayar ? "left-6" : "left-1"}`} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>Nominal</span>
              <input type="number" value={form.dp.nominal} onChange={(e) => updateField("dp.nominal", parseInt(e.target.value) || 0)} className={inputCls + " tabular-nums"} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>Jatuh Tempo</span>
              <input type="date" value={form.dp.jatuhTempo} onChange={(e) => updateField("dp.jatuhTempo", e.target.value)} className={inputCls} />
            </label>
          </div>
        </div>

        {/* Pelunasan */}
        <div className="rounded-2xl border border-ink/5 bg-white p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">Tahap 2: Pelunasan</span>
            <button type="button" role="switch" aria-checked={form.pelunasan.sudahBayar} onClick={() => updateField("pelunasan.sudahBayar", !form.pelunasan.sudahBayar)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${form.pelunasan.sudahBayar ? "bg-sage" : "bg-ink/15"}`}>
              <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${form.pelunasan.sudahBayar ? "left-6" : "left-1"}`} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>Nominal</span>
              <input type="number" value={form.pelunasan.nominal} onChange={(e) => updateField("pelunasan.nominal", parseInt(e.target.value) || 0)} className={inputCls + " tabular-nums"} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>Jatuh Tempo</span>
              <input type="date" value={form.pelunasan.jatuhTempo} onChange={(e) => updateField("pelunasan.jatuhTempo", e.target.value)} className={inputCls} />
            </label>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-2xl bg-sage/30 p-4 grid grid-cols-2 gap-3">
          <div>
            <span className="text-[11px] text-ink-soft uppercase tracking-widest">Total Terbayar</span>
            <p className="font-serif text-xl tabular-nums">{formatRupiah((form.dp.sudahBayar ? form.dp.nominal : 0) + (form.pelunasan.sudahBayar ? form.pelunasan.nominal : 0))}</p>
          </div>
          <div>
            <span className="text-[11px] text-ink-soft uppercase tracking-widest">Status</span>
            <p className="mt-1">
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[form.dp.sudahBayar && form.pelunasan.sudahBayar ? "Lunas" : form.dp.sudahBayar ? "DP" : "Belum Dibayar"]}`}>
                {form.dp.sudahBayar && form.pelunasan.sudahBayar ? "Lunas ✓" : form.dp.sudahBayar ? "DP" : "Belum Dibayar"}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Metode Bayar</span>
            <select value={form.metodeBayar} onChange={(e) => updateField("metodeBayar", e.target.value as PaymentMethod)} className={selectCls}>
              <option>Cash</option><option>Transfer</option><option>Lainnya</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Catatan</span>
            <input type="text" value={form.catatan} onChange={(e) => updateField("catatan", e.target.value)} className={inputCls} placeholder="Catatan tambahan..." />
          </label>
        </div>

        {isEdit ? (
          <button onClick={() => { onSave(form); onClose(); }}
            className="min-h-12 w-full rounded-full bg-ink text-cream font-medium transition hover:-translate-y-0.5 hover:shadow-lg">
            Simpan Perubahan
          </button>
        ) : (
          <div className="flex gap-3">
            <button onClick={handleSaveAndAdd}
              className="flex-1 min-h-12 rounded-full border border-ink/10 bg-white font-medium text-sm transition hover:border-ink/30 hover:-translate-y-0.5">
              Simpan & Tambah Lagi
            </button>
            <button onClick={() => { onSave(form); onClose(); }}
              className="flex-1 min-h-12 rounded-full bg-ink text-cream font-medium text-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              Selesai ✨
            </button>
          </div>
        )}
      </div>
    </Sheet>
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
  const pctUsed = budgetSetup.targetBudget ? Math.round((totalPlan / budgetSetup.targetBudget) * 100) : 0;
  const budgetMood = pctUsed > 100 ? { text: `Over budget ${formatRupiah(totalPlan - budgetSetup.targetBudget)} 🫠`, cls: "text-rose-700" }
    : pctUsed > 85 ? { text: `Hampir mentok, sisa ${formatRupiah(sisaTarget)} 👀`, cls: "text-amber-700" }
    : { text: `Aman, sisa ${formatRupiah(sisaTarget)} ✨`, cls: "text-emerald-700" };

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
    setItems((prev) => prev.map((item) => {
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
    }));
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

  // ─── Setup not done ───
  if (!budgetSetup.isSetupDone) {
    return (
      <div className="min-h-dvh pb-28 md:pb-16">
        <div className="mx-auto max-w-3xl px-4 pt-8 md:px-6">
          <div className="rounded-3xl border border-ink/5 bg-white p-10 text-center">
            <p className="text-5xl">💰</p>
            <h1 className="mt-4 font-serif text-4xl md:text-5xl leading-none">Setup Budget</h1>
            <p className="mt-3 text-ink-soft max-w-md mx-auto">Tentukan target budget dan proporsi per kategori sebelum mulai menambahkan item.</p>
            <button onClick={() => setShowSetup(true)}
              className="mt-6 min-h-12 rounded-full bg-ink text-cream px-8 font-medium transition hover:-translate-y-0.5 hover:shadow-lg">
              Atur Budget Sekarang ✨
            </button>
          </div>
        </div>
        {showSetup && (
          <BudgetSetupModal setup={budgetSetup} customCategories={customCategories}
            onSave={(s) => { setBudgetSetup(s); setShowSetup(false); }} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-28 md:pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-5 md:px-6 md:pt-8">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium tracking-widest text-ink-soft uppercase">Kelola anggaran</p>
            <h1 className="mt-1 font-serif text-5xl leading-none md:text-6xl">
              Budget <em className="text-blush-deep">Planner</em>
            </h1>
            <p className="mt-2 text-sm text-ink-soft">Atur, pantau, dan kendalikan pengeluaran pernikahan kamu.</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSetup(true)}
              className="min-h-10 rounded-full border border-ink/10 bg-white px-4 text-sm font-medium transition hover:border-ink/30">
              ⚙️ Edit Budget
            </button>
            <button onClick={() => { setEditItem(null); setShowForm(true); }}
              className="min-h-10 rounded-full bg-ink text-cream px-5 text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-lg">
              + Tambah Item
            </button>
          </div>
        </header>

        {/* Summary + Progress */}
        <section className="mb-8">
          <div className="rounded-3xl border border-ink/5 bg-white p-5 md:p-6 mb-4">
            <div className="flex items-center justify-between gap-3 mb-1">
              <p className="text-xs font-medium tracking-widest text-ink-soft uppercase">Budget Overview</p>
              <p className={`text-sm font-medium ${budgetMood.cls}`}>{budgetMood.text}</p>
            </div>
            <p className="font-serif text-4xl md:text-5xl tabular-nums leading-none">{formatRupiah(totalPlan)}</p>
            <p className="text-xs text-ink-soft mt-1">dari target {formatRupiah(budgetSetup.targetBudget)}</p>

            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-ink/5">
              <div className={`h-full transition-all rounded-full ${pctUsed > 100 ? "bg-blush-deep" : pctUsed > 85 ? "bg-butter" : "bg-ink"}`}
                style={{ width: `${Math.min(pctUsed, 100)}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs text-ink-soft">
              <span>{pctUsed}% terpakai</span>
              <span>sisa {formatRupiah(Math.max(sisaTarget, 0))}</span>
            </div>

            <dl className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3 border-t border-ink/5 pt-5 text-center">
              {[
                { label: "Total Plan", val: formatRupiah(totalPlan), emoji: "📋" },
                { label: "Total Actual", val: formatRupiah(totalActual), emoji: "💳" },
                { label: "Terbayar", val: formatRupiah(totalTerbayar), emoji: "✅" },
                { label: "Sisa Tagihan", val: formatRupiah(sisaTagihan), emoji: "⏳" },
              ].map((d) => (
                <div key={d.label}>
                  <dt className="text-[11px] text-ink-soft">{d.emoji} {d.label}</dt>
                  <dd className="font-serif text-xl tabular-nums">{d.val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Upcoming Payments */}
        <UpcomingPaymentsSection items={items} />

        {/* Category Overview */}
        <CategoryOverview
          allocations={budgetSetup.allocations} items={items} reallocations={budgetSetup.reallocations}
          onReallocate={(kat) => { setReallocateFrom(kat); setShowReallocation(true); }}
        />

        {/* Filter */}
        <div className="flex flex-wrap items-center gap-2 mb-5" role="group" aria-label="Filter status">
          {["Semua", "Belum Dibayar", "DP", "Lunas"].map((s) => (
            <button key={s} type="button" aria-pressed={filterStatus === s} onClick={() => setFilterStatus(s)}
              className={`min-h-9 shrink-0 rounded-full border px-3.5 text-sm transition ${
                filterStatus === s ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white hover:border-ink/30"
              }`}>
              {s === "Semua" ? "Semua" : s === "Lunas" ? "✅ Lunas" : s === "DP" ? "💳 DP" : "⏳ Belum"}
            </button>
          ))}
          <span className="ml-auto text-xs text-ink-soft tabular-nums">{filtered.length} item</span>
        </div>

        {/* Items grouped by category */}
        <div className="flex flex-col gap-8 mb-8">
          {usedCategories.map((cat) => {
            const catItems = filtered.filter((i) => i.kategori === cat);
            if (catItems.length === 0) return null;
            return (
              <section key={cat}>
                <h3 className="mb-3 flex items-center gap-2 px-1 text-xs font-medium tracking-widest text-ink-soft uppercase">
                  💍 {cat}
                  <span className="font-normal normal-case tracking-normal">· {catItems.length}</span>
                </h3>

                {/* Desktop table */}
                <div className="hidden lg:block rounded-3xl border border-ink/5 bg-white overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-ink/5 bg-ink/[0.02]">
                        <th className="text-left px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Item</th>
                        <th className="text-left px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Vendor</th>
                        <th className="text-right px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Plan</th>
                        <th className="text-right px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Actual</th>
                        <th className="text-center px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">DP</th>
                        <th className="text-center px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Pelunasan</th>
                        <th className="text-center px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Status</th>
                        <th className="text-center px-5 py-3 text-[11px] font-medium tracking-widest text-ink-soft uppercase">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {catItems.map((item) => {
                        const urgency = getPaymentUrgency(item);
                        const badge = getPaymentBadge(item);
                        return (
                          <tr key={item.id} className={`border-b border-ink/5 last:border-0 hover:bg-blush/10 transition ${URGENCY_ACCENT[urgency]}`}>
                            <td className="px-5 py-3 font-medium">
                              <div className="flex items-center gap-2">
                                {item.item}
                                {badge && (
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${urgency === "overdue" ? "bg-blush text-ink" : "bg-butter text-ink"}`}>
                                    {badge}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-3 text-ink-soft">{item.vendor}</td>
                            <td className="px-5 py-3 text-right tabular-nums">{formatRupiah(item.budgetPlan)}</td>
                            <td className="px-5 py-3 text-right tabular-nums">{formatRupiah(item.actualCost)}</td>
                            <td className="px-5 py-2.5 text-center">
                              <div className="flex flex-col items-center gap-0.5 text-xs">
                                <span className="tabular-nums">{formatRupiah(item.dp.nominal)}</span>
                                <span className="text-ink-soft">{formatDate(item.dp.jatuhTempo)}</span>
                                <button onClick={() => handleTogglePayment(item.id, "dp")}
                                  className={`mt-0.5 min-h-6 rounded-full px-2.5 text-[10px] font-medium transition ${
                                    item.dp.sudahBayar ? "bg-sage hover:bg-sage/70" : "bg-blush/40 hover:bg-blush"
                                  }`}>
                                  {item.dp.sudahBayar ? "✓ Dibayar" : "○ Belum"}
                                </button>
                              </div>
                            </td>
                            <td className="px-5 py-2.5 text-center">
                              <div className="flex flex-col items-center gap-0.5 text-xs">
                                <span className="tabular-nums">{formatRupiah(item.pelunasan.nominal)}</span>
                                <span className="text-ink-soft">{formatDate(item.pelunasan.jatuhTempo)}</span>
                                <button onClick={() => handleTogglePayment(item.id, "pelunasan")}
                                  className={`mt-0.5 min-h-6 rounded-full px-2.5 text-[10px] font-medium transition ${
                                    item.pelunasan.sudahBayar ? "bg-sage hover:bg-sage/70" : "bg-blush/40 hover:bg-blush"
                                  }`}>
                                  {item.pelunasan.sudahBayar ? "✓ Dibayar" : "○ Belum"}
                                </button>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-center">
                              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[item.statusBayar]}`}>
                                {item.statusBayar === "Lunas" ? "Lunas ✓" : item.statusBayar}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button onClick={() => { setEditItem(item); setShowForm(true); }}
                                  className="grid size-9 place-items-center rounded-full hover:bg-ink/5 transition" title="Edit">✏️</button>
                                <button onClick={() => handleDelete(item.id)}
                                  className="grid size-9 place-items-center rounded-full hover:bg-blush/40 transition" title="Hapus">🗑️</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <ul className="lg:hidden flex flex-col gap-2">
                  {catItems.map((item) => {
                    const urgency = getPaymentUrgency(item);
                    const badge = getPaymentBadge(item);
                    const isOpen = expandedId === item.id;
                    return (
                      <li key={item.id} className={`rounded-2xl border bg-white overflow-hidden transition ${
                        isOpen ? "border-ink/20" : "border-ink/5"
                      } ${URGENCY_ACCENT[urgency]}`}>
                        <button onClick={() => setExpandedId(isOpen ? null : item.id)}
                          className="w-full px-4 py-3 flex items-center justify-between text-left">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium truncate">{item.item}</span>
                              {badge && <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0 ${urgency === "overdue" ? "bg-blush" : "bg-butter"}`}>{badge}</span>}
                            </div>
                            <span className="text-xs text-ink-soft">{item.vendor}</span>
                          </div>
                          <div className="text-right ml-3 shrink-0">
                            <p className="font-serif text-lg tabular-nums">{formatRupiah(item.budgetPlan)}</p>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLE[item.statusBayar]}`}>
                              {item.statusBayar === "Lunas" ? "Lunas ✓" : item.statusBayar}
                            </span>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 border-t border-ink/5 pt-3 flex flex-col gap-3">
                            <dl className="grid grid-cols-2 gap-2 text-xs">
                              <div><dt className="text-ink-soft">Actual Cost</dt><dd className="font-serif text-lg tabular-nums">{formatRupiah(item.actualCost)}</dd></div>
                              <div><dt className="text-ink-soft">Selisih</dt><dd className={`font-serif text-lg tabular-nums ${item.selisih < 0 ? "text-rose-700" : "text-emerald-700"}`}>{formatRupiah(item.selisih)}</dd></div>
                            </dl>

                            <div className="rounded-2xl bg-cream p-3 flex flex-col gap-2">
                              <span className="text-[11px] font-medium tracking-widest text-ink-soft uppercase">Tahapan Pembayaran</span>
                              {(["dp", "pelunasan"] as const).map((stage) => (
                                <div key={stage} className="flex items-center justify-between">
                                  <div className="text-xs">
                                    <span className="text-ink-soft uppercase">{stage === "dp" ? "DP" : "Pelunasan"}</span>
                                    <p className="tabular-nums font-medium">{formatRupiah(item[stage].nominal)}</p>
                                    <p className="text-ink-soft">{formatDate(item[stage].jatuhTempo)}</p>
                                  </div>
                                  <button onClick={() => handleTogglePayment(item.id, stage)}
                                    className={`min-h-8 rounded-full px-3 text-xs font-medium transition ${
                                      item[stage].sudahBayar ? "bg-sage hover:bg-sage/70" : "bg-blush/40 hover:bg-blush"
                                    }`}>
                                    {item[stage].sudahBayar ? "✓ Dibayar" : "○ Tandai Bayar"}
                                  </button>
                                </div>
                              ))}
                            </div>

                            <dl className="grid grid-cols-3 gap-2 text-xs">
                              <div><dt className="text-ink-soft">Terbayar</dt><dd className="font-medium tabular-nums text-emerald-700">{formatRupiah(item.totalTerbayar)}</dd></div>
                              <div><dt className="text-ink-soft">Sisa</dt><dd className={`font-medium tabular-nums ${item.sisaPembayaran > 0 ? "text-amber-700" : "text-ink-soft"}`}>{formatRupiah(item.sisaPembayaran)}</dd></div>
                              <div><dt className="text-ink-soft">Metode</dt><dd className="font-medium">{item.metodeBayar}</dd></div>
                            </dl>

                            {item.catatan && (
                              <div className="rounded-2xl bg-butter/30 px-3 py-2 text-xs">📝 {item.catatan}</div>
                            )}

                            <div className="flex gap-2">
                              <button onClick={() => { setEditItem(item); setShowForm(true); }}
                                className="flex-1 min-h-10 rounded-full border border-ink/10 bg-white text-sm font-medium transition hover:border-ink/30">
                                ✏️ Edit
                              </button>
                              <button onClick={() => handleDelete(item.id)}
                                className="flex-1 min-h-10 rounded-full border border-blush-deep/20 text-sm font-medium text-rose-700 transition hover:bg-blush/30">
                                🗑️ Hapus
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-3xl border border-ink/5 bg-white p-10 text-center">
            <p className="text-5xl">💰</p>
            <p className="mt-3 font-serif text-2xl">Belum ada item budget</p>
            <p className="mt-1 text-sm text-ink-soft">Mulai tambah item untuk melacak pengeluaran pernikahan kamu.</p>
            <button onClick={() => { setEditItem(null); setShowForm(true); }}
              className="mt-5 min-h-10 rounded-full bg-ink text-cream px-6 font-medium transition hover:-translate-y-0.5 hover:shadow-lg">
              + Tambah item pertama
            </button>
          </div>
        )}

        {/* FAB mobile */}
        <button type="button" onClick={() => { setEditItem(null); setShowForm(true); }}
          className="fixed right-5 bottom-[max(80px,env(safe-area-inset-bottom))] z-40 flex h-14 items-center gap-2 rounded-full bg-ink px-6 font-medium text-cream shadow-xl transition active:scale-95 md:hidden">
          <span className="text-xl leading-none">+</span> Item
        </button>
      </div>

      {/* Modals */}
      {showSetup && (
        <BudgetSetupModal setup={budgetSetup} customCategories={customCategories}
          onSave={(s) => { setBudgetSetup(s); setShowSetup(false); }}
          onClose={() => setShowSetup(false)} />
      )}
      {showForm && (
        <BudgetFormModal item={editItem} categories={allCategories}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          onSave={handleSave}
          onAddCategory={(name) => setCustomCategories((prev) => [...prev, name])} />
      )}
      {showReallocation && (
        <ReallocationModal allocations={budgetSetup.allocations} items={items} fromKategori={reallocateFrom}
          onSave={handleReallocation} onClose={() => setShowReallocation(false)} />
      )}
    </div>
  );
}
