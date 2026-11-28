"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import "../seserahan.css";
import { dispatch, useHydrated, useSeserahan } from "../store";
import {
  daysUntil,
  eventTotals,
  eventWarnings,
  formatDate,
  isVisibleTo,
  itemStatus,
  itemValue,
  needsOptionChoice,
  qtyBought,
  qtyReceived,
  rp,
  rpShort,
  type EventTotals,
} from "../logic";
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  EVENT_META,
  EVENT_ORDER,
  PAYER_LABEL,
  STATUS_STYLE,
} from "../constants";
import type { Member, SeserahanBox, SeserahanEvent, SeserahanItem, SeserahanState } from "../types";
import { Button, Pill, Toaster, toast } from "./ui";
import { BoxBoard } from "./BoxBoard";
import { ItemSheet } from "./ItemSheet";
import { BoxSheet, EventSettingsSheet, ProfileSheet } from "./Sheets";
import { SetupScreen } from "./Setup";

type View = "list" | "box";
type Filter = "all" | "todo" | "shipping" | "ready" | "surprise";
type Open =
  | { kind: "none" }
  | { kind: "item"; id: string | null; boxId?: string | null }
  | { kind: "box"; id: string }
  | { kind: "settings" }
  | { kind: "profile" };

export function SeserahanApp() {
  const hydrated = useHydrated();
  const s = useSeserahan();

  if (!hydrated) return <Skeleton />;
  if (!s.setupDone) return (<><SetupScreen state={s} /><Toaster /></>);
  return <Tracker s={s} />;
}

function Tracker({ s }: { s: SeserahanState }) {
  const active = s.events.filter((e) => e.isActive);
  const [eventId, setEventId] = useState<string | null>(null);
  const event = active.find((e) => e.id === eventId) ?? pickDefault(active);
  const [view, setView] = useState<View>("list");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Open>({ kind: "none" });
  const close = useCallback(() => setOpen({ kind: "none" }), [setOpen]);

  if (!event) {
    return (
      <Shell s={s} onProfile={() => setOpen({ kind: "profile" })}>
        <div className="rounded-3xl bg-white p-10 text-center">
          <p className="text-4xl">🫥</p>
          <p className="mt-3 font-serif text-2xl">Belum ada rangkaian yang aktif</p>
          <Button variant="primary" className="mt-5" onClick={() => dispatch({ type: "resetToSetup" })}>Atur ulang seserahan</Button>
        </div>
      </Shell>
    );
  }

  const boxes = s.boxes.filter((b) => b.eventId === event.id).sort((a, b) => a.order - b.order);
  const allItems = s.items.filter((i) => i.eventId === event.id);
  const totals = eventTotals(event, allItems, boxes);
  const warnings = eventWarnings(event, allItems, boxes);

  return (
    <Shell s={s} onProfile={() => setOpen({ kind: "profile" })}>
      <EventTabs s={s} events={active} current={event.id} onPick={(id) => { setEventId(id); setFilter("all"); }} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:order-2">
          <Summary event={event} totals={totals} onSettings={() => setOpen({ kind: "settings" })} />
          {warnings.length > 0 && (
            <ul className="flex flex-col gap-2" aria-label="Peringatan">
              {warnings.map((w) => (
                <li key={w.id} className={`flex gap-2 rounded-2xl px-4 py-3 text-sm ${w.tone === "bad" ? "bg-rose-100 text-rose-900" : "bg-butter text-ink"}`}>
                  <span aria-hidden>{w.tone === "bad" ? "🚨" : "⏰"}</span>
                  <span>{w.text}</span>
                </li>
              ))}
            </ul>
          )}
          <PayerBreakdown s={s} />
        </aside>

        <section className="min-w-0 lg:order-1">
          <Toolbar view={view} setView={setView} filter={filter} setFilter={setFilter} hasSurprise={allItems.some((i) => i.isSurprise && i.createdBy === s.viewer)} onAdd={() => setOpen({ kind: "item", id: null })} />
          {view === "list" ? (
            <ItemList
              s={s}
              items={allItems}
              boxes={boxes}
              filter={filter}
              eventType={event.type}
              onOpen={(id) => setOpen({ kind: "item", id })}
            />
          ) : (
            <BoxBoard
              event={event}
              boxes={boxes}
              items={allItems}
              viewer={s.viewer}
              onOpenBox={(id) => setOpen({ kind: "box", id })}
              onOpenItem={(id) => setOpen({ kind: "item", id })}
            />
          )}
        </section>
      </div>

      {/* FAB mobile */}
      <button
        type="button"
        onClick={() => setOpen({ kind: "item", id: null })}
        className="fixed right-5 bottom-[max(20px,env(safe-area-inset-bottom))] z-40 flex h-14 items-center gap-2 rounded-full bg-ink px-6 font-medium text-cream shadow-xl transition active:scale-95 md:hidden"
      >
        <span className="text-xl leading-none">+</span> Item
      </button>

      <ItemSheet
        open={open.kind === "item"}
        itemId={open.kind === "item" ? open.id : null}
        key={open.kind === "item" ? open.id ?? "new" : "closed"}
        s={s}
        event={event}
        boxes={boxes}
        onClose={close}
        onCreated={(id) => setOpen({ kind: "item", id })}
      />
      {open.kind === "box" && (
        <BoxSheet s={s} event={event} boxId={open.id} onClose={close} onOpenItem={(id) => setOpen({ kind: "item", id })} />
      )}
      <EventSettingsSheet open={open.kind === "settings"} s={s} event={event} onClose={close} />
      <ProfileSheet open={open.kind === "profile"} s={s} initialSide={EVENT_META[event.type].side} onClose={close} />
    </Shell>
  );
}

function pickDefault(active: SeserahanEvent[]) {
  // rangkaian terdekat yang belum lewat; fallback yang pertama
  const upcoming = active
    .map((e) => ({ e, h: daysUntil(e.date) }))
    .filter((x) => x.h !== null && x.h >= 0)
    .sort((a, b) => a.h! - b.h!);
  return upcoming[0]?.e ?? active[0] ?? null;
}

// ---------- Shell & header ----------

function Shell({ s, onProfile, children }: { s: SeserahanState; onProfile: () => void; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh pb-28 md:pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-5 md:px-6 md:pt-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/" className="text-sm text-ink-soft transition hover:text-ink">← Beranda</Link>
            <h1 className="mt-1 font-serif text-5xl leading-none md:text-6xl">
              Seserahan <em className="text-blush-deep">tracker</em>
            </h1>
            <p className="mt-2 text-sm text-ink-soft">Dari wishlist sampai box siap dibawa. Nggak ada yang ketinggalan.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewerSwitch viewer={s.viewer} />
            <Button onClick={onProfile}>📏 Ukuran</Button>
          </div>
        </header>
        <div className="mt-6">{children}</div>
      </div>
      <Toaster />
    </div>
  );
}

function ViewerSwitch({ viewer }: { viewer: Member }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-white p-1 text-sm" title="Simulasi login (sementara sebelum ada auth)">
      <span className="hidden pl-2 text-xs text-ink-soft sm:inline">Lihat sebagai</span>
      {(["bride", "groom"] as Member[]).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={viewer === m}
          onClick={() => dispatch({ type: "setViewer", viewer: m })}
          className={`min-h-9 rounded-full px-3 transition ${viewer === m ? "bg-ink text-cream" : "hover:bg-ink/5"}`}
        >
          {m === "bride" ? "👰 Bride" : "🤵 Groom"}
        </button>
      ))}
    </div>
  );
}

// ---------- Rangkaian tabs ----------

function EventTabs({ s, events, current, onPick }: { s: SeserahanState; events: SeserahanEvent[]; current: string; onPick: (id: string) => void }) {
  const sorted = [...events].sort((a, b) => EVENT_ORDER.indexOf(a.type) - EVENT_ORDER.indexOf(b.type));
  return (
    <nav aria-label="Rangkaian" className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
      {sorted.map((e) => {
        const meta = EVENT_META[e.type];
        const items = s.items.filter((i) => i.eventId === e.id);
        const t = eventTotals(e, items, s.boxes.filter((b) => b.eventId === e.id));
        const pct = t.itemsTotal ? Math.round((t.itemsReady / t.itemsTotal) * 100) : 0;
        const on = e.id === current;
        return (
          <button
            key={e.id}
            type="button"
            onClick={() => onPick(e.id)}
            aria-current={on ? "true" : undefined}
            className={`relative flex min-w-[220px] snap-start flex-col gap-3 rounded-3xl border p-4 text-left transition md:min-w-0 ${
              on ? `${meta.bg} border-ink shadow-[4px_4px_0_0_var(--color-ink)]` : "border-ink/5 bg-white hover:-translate-y-0.5"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-2xl" aria-hidden>{meta.emoji}</span>
              <HChip date={e.date} />
            </div>
            <div>
              <p className="font-serif text-2xl leading-none">{meta.short}</p>
              <p className="mt-1 text-xs text-ink-soft">{meta.from} → {meta.to} · {formatDate(e.date)}</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${pct}%` }} />
              </div>
              <span className="tabular-nums">{pct}%</span>
            </div>
          </button>
        );
      })}
    </nav>
  );
}

export function HChip({ date }: { date: string | null }) {
  const h = daysUntil(date);
  if (h === null) return <Pill className="bg-ink/5 text-ink-soft">Tanggal?</Pill>;
  if (h < 0) return <Pill className="bg-sage">Udah lewat ✓</Pill>;
  if (h === 0) return <Pill className="bg-blush-deep text-white animate-[wiggle_1s_ease-in-out_infinite]">Hari ini!</Pill>;
  return (
    <span className={`rotate-3 rounded-lg px-2 py-0.5 font-serif text-lg leading-tight ${h <= 7 ? "bg-blush-deep text-white" : "bg-ink text-cream"}`}>
      H-{h}
    </span>
  );
}

// ---------- Summary ----------

function Summary({ event, totals: t, onSettings }: { event: SeserahanEvent; totals: EventTotals; onSettings: () => void }) {
  const spentW = t.target ? Math.min(t.spent / t.target, 1) * 100 : 0;
  const projW = t.target ? Math.min(Math.max(t.projection - t.spent, 0) / t.target, 1 - spentW / 100) * 100 : 0;
  const mood =
    t.level === "over" ? { text: `Over ${rp(-(t.remaining ?? 0))} 🫠`, cls: "text-rose-700" }
    : t.level === "near" ? { text: `Hampir mentok, sisa ${rp(t.remaining ?? 0)} 👀`, cls: "text-amber-700" }
    : t.level === "ok" ? { text: `Aman, sisa ${rp(t.remaining ?? 0)} ✨`, cls: "text-emerald-700" }
    : { text: "Belum pasang target", cls: "text-ink-soft" };

  return (
    <div className="rounded-3xl border border-ink/5 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-widest text-ink-soft uppercase">Budget · {PAYER_LABEL[event.payer]}</p>
        <button type="button" onClick={onSettings} className="rounded-full px-2 py-1 text-xs text-ink-soft underline-offset-2 hover:text-ink hover:underline">
          Atur ⚙️
        </button>
      </div>
      <p className="mt-2 font-serif text-4xl leading-none tabular-nums">
        {rp(t.projection)}
      </p>
      <p className="mt-1 text-xs text-ink-soft">proyeksi total{t.target ? ` dari target ${rp(t.target)}` : ""}</p>

      {t.target ? (
        <div className="mt-4">
          <div className="flex h-3 overflow-hidden rounded-full bg-ink/5" aria-hidden>
            <div className="h-full bg-ink transition-all" style={{ width: `${spentW}%` }} />
            <div className={`h-full transition-all ${t.level === "over" ? "bg-rose-400" : t.level === "near" ? "bg-amber-300" : "bg-blush"}`} style={{ width: `${projW}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-x-3 text-xs text-ink-soft">
            <span><b className="inline-block size-2 rounded-full bg-ink" /> terpakai</span>
            <span><b className="inline-block size-2 rounded-full bg-blush" /> rencana sisa</span>
          </div>
        </div>
      ) : null}
      <p className={`mt-3 text-sm font-medium ${mood.cls}`}>{mood.text}</p>

      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-ink/5 pt-4 text-center">
        <Stat label="Terpakai" value={rpShort(t.spent)} />
        <Stat label="Item siap" value={`${t.itemsReady}/${t.itemsTotal}`} />
        <Stat label="Box siap" value={t.boxesTotal ? `${t.boxesReady}/${t.boxesTotal}` : "—"} />
      </dl>
      {t.decor > 0 && <p className="mt-3 text-center text-xs text-ink-soft">termasuk biaya hias {rp(t.decor)}</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] text-ink-soft">{label}</dt>
      <dd className="font-serif text-xl tabular-nums">{value}</dd>
    </div>
  );
}

function PayerBreakdown({ s }: { s: SeserahanState }) {
  const rows = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of s.events.filter((x) => x.isActive)) {
      const t = eventTotals(e, s.items.filter((i) => i.eventId === e.id), s.boxes.filter((b) => b.eventId === e.id));
      m.set(e.payer, (m.get(e.payer) ?? 0) + t.projection);
    }
    return [...m.entries()];
  }, [s]);
  if (rows.length < 2) return null;
  return (
    <div className="hidden rounded-3xl border border-ink/5 bg-white/60 p-4 text-sm lg:block">
      <p className="text-xs font-medium tracking-widest text-ink-soft uppercase">Semua rangkaian · per pihak</p>
      <ul className="mt-2 flex flex-col gap-1">
        {rows.map(([payer, total]) => (
          <li key={payer} className="flex justify-between gap-2">
            <span>{PAYER_LABEL[payer as SeserahanEvent["payer"]]}</span>
            <span className="tabular-nums">{rp(total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Toolbar ----------

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "todo", label: "🛒 Belum lengkap" },
  { value: "shipping", label: "📦 Nunggu kiriman" },
  { value: "ready", label: "✅ Siap" },
  { value: "surprise", label: "🤫 Kejutanku" },
];

function Toolbar({
  view, setView, filter, setFilter, hasSurprise, onAdd,
}: {
  view: View; setView: (v: View) => void; filter: Filter; setFilter: (f: Filter) => void; hasSurprise: boolean; onAdd: () => void;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex rounded-full bg-white p-1" role="group" aria-label="Tampilan">
          {([["list", "🛍️", "Daftar belanja", "Belanja"], ["box", "🎁", "Susunan box", "Box"]] as const).map(([v, emoji, long, short]) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`min-h-10 rounded-full px-4 text-sm whitespace-nowrap transition ${view === v ? "bg-ink text-cream" : "hover:bg-ink/5"}`}
            >
              {emoji} <span className="sm:hidden">{short}</span><span className="hidden sm:inline">{long}</span>
            </button>
          ))}
        </div>
        <div className="hidden md:block">
          <Button variant="primary" onClick={onAdd}>+ Tambah item</Button>
        </div>
      </div>
      {view === "list" && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter">
          {FILTERS.filter((f) => f.value !== "surprise" || hasSurprise).map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`min-h-9 shrink-0 rounded-full border px-3.5 text-sm transition ${
                filter === f.value ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white hover:border-ink/30"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Item list ----------

function ItemList({
  s, items, boxes, filter, eventType, onOpen,
}: {
  s: SeserahanState; items: SeserahanItem[]; boxes: SeserahanBox[]; filter: Filter; eventType: SeserahanEvent["type"]; onOpen: (id: string) => void;
}) {
  const hasBoxes = boxes.length > 0;
  const hidden = items.filter((i) => !isVisibleTo(i, s.viewer));
  const visible = items.filter((i) => isVisibleTo(i, s.viewer)).filter((i) => {
    const k = itemStatus(i, hasBoxes).key;
    if (filter === "todo") return k === "rencana" || k === "sebagian";
    if (filter === "shipping") return qtyReceived(i) < qtyBought(i);
    if (filter === "ready") return k === "siap";
    if (filter === "surprise") return i.isSurprise;
    return true;
  });

  const order = CATEGORIES[eventType];
  const cats = [...new Set(visible.map((i) => i.category))].sort(
    (a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)),
  );

  return (
    <div className="flex flex-col gap-6">
      {hidden.length > 0 && filter === "all" && (
        <div className="flex items-center gap-3 rounded-3xl border border-dashed border-ink/20 bg-lilac/60 px-5 py-4">
          <span className="text-3xl" aria-hidden>🎁</span>
          <div className="min-w-0 text-sm">
            <p className="font-medium">{hidden.length} item kejutan dari pasanganmu</p>
            <p className="text-ink-soft">{rp(hidden.reduce((sum, i) => sum + itemValue(i), 0))} · ikut dihitung di budget, isinya rahasia 🤫</p>
          </div>
        </div>
      )}

      {cats.length === 0 && (
        <div className="rounded-3xl bg-white p-10 text-center">
          <p className="text-4xl">🎉</p>
          <p className="mt-2 font-serif text-2xl">Nggak ada yang nyangkut di sini</p>
          <p className="mt-1 text-sm text-ink-soft">Coba filter lain atau tambah item baru.</p>
        </div>
      )}

      {cats.map((cat) => {
        const list = visible.filter((i) => i.category === cat);
        return (
          <div key={cat}>
            <h3 className="mb-2 flex items-center gap-2 px-1 text-xs font-medium tracking-widest text-ink-soft uppercase">
              <span className="text-base" aria-hidden>{CATEGORY_EMOJI[cat] ?? "✨"}</span>
              {cat}
              <span className="font-normal normal-case tracking-normal">· {list.length}</span>
            </h3>
            <ul className="flex flex-col gap-2">
              {list.map((it) => (
                <ItemRow key={it.id} item={it} boxes={boxes} onOpen={() => onOpen(it.id)} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function ItemRow({ item, boxes, onOpen }: { item: SeserahanItem; boxes: SeserahanBox[]; onOpen: () => void }) {
  const st = itemStatus(item, boxes.length > 0);
  const box = boxes.find((b) => b.id === item.boxId);
  const bought = qtyBought(item);
  const action = nextAction(item, st.key, !!box, onOpen);

  return (
    <li className={`group flex items-center gap-3 rounded-2xl border bg-white p-3 pl-4 transition hover:border-ink/20 md:gap-4 ${item.isSurprise ? "border-dashed border-ink/25" : "border-ink/5"}`}>
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-left md:flex-row md:items-center md:gap-4">
        <span className="min-w-0 md:flex-1">
          <span className="flex items-center gap-1.5">
            {item.priority === "tinggi" && <span title="Prioritas tinggi" className="text-xs">🔥</span>}
            <span className="truncate font-medium">{item.name}</span>
            {item.isSurprise && <span title="Kejutan">🤫</span>}
          </span>
          <span className="mt-0.5 block truncate text-xs text-ink-soft">
            {item.qty > 1 ? `${item.qty} pcs · ` : ""}
            {box ? `📦 ${box.name}` : boxes.length ? "Belum masuk box" : ""}
            {item.options.length > 0 && ` · ${item.options.length} opsi`}
            {needsOptionChoice(item) && bought === 0 && " (belum dipilih)"}
          </span>
        </span>
        <span className="flex items-center gap-2 md:w-[260px] md:justify-between">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_STYLE[st.key]}`}>{st.label}</span>
          <span className="text-right text-sm tabular-nums">
            {rpShort(itemValue(item))}
            <span className="block text-[10px] text-ink-soft">{bought ? "dibayar+sisa" : "estimasi"}</span>
          </span>
        </span>
      </button>
      <span className="flex shrink-0 justify-end md:w-[132px]">
        {action ? (
          <button
            type="button"
            onClick={action.run}
            className="min-h-9 rounded-full bg-ink/5 px-3 text-xs font-medium whitespace-nowrap transition hover:bg-ink hover:text-cream"
          >
            {action.label}
          </button>
        ) : (
          <span className="grid size-9 place-items-center rounded-full bg-sage text-sm" role="img" aria-label="Selesai">✓</span>
        )}
      </span>
    </li>
  );
}

function nextAction(item: SeserahanItem, key: string, hasBox: boolean, open: () => void): { label: string; run: () => void } | null {
  if (key === "rencana" && needsOptionChoice(item)) return { label: "🤔 Pilih produk", run: open };
  if (key === "rencana" || key === "sebagian")
    return { label: "🛍️ Udah beli", run: () => { dispatch({ type: "buyRemaining", itemId: item.id, received: false }); toast("Checkout! Tinggal nunggu paket 🛍️"); } };
  if (key === "dibeli")
    return { label: "📦 Udah sampai", run: () => { dispatch({ type: "receiveAll", itemId: item.id }); toast("Paket sampai, cek ukurannya ya 📦"); } };
  if (key === "diterima" && hasBox)
    return { label: "🎁 Masuk box", run: () => { dispatch({ type: "togglePacked", itemId: item.id }); toast("Masuk box! 🎁"); } };
  if (key === "diterima") return { label: "📦 Pilih box", run: open };
  return null;
}

// ---------- Skeleton ----------

function Skeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 pt-8 md:px-6" aria-busy="true" aria-label="Memuat">
      <div className="h-14 w-72 rounded-2xl bg-ink/5" />
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-36 rounded-3xl bg-ink/5" />)}
      </div>
      <div className="mt-6 h-96 rounded-3xl bg-ink/5" />
    </div>
  );
}
