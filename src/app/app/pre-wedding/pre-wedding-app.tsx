"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatRupiah } from "@/lib/format";
import {
  ADAT,
  AGAMA,
  EVENTS,
  PAY_LABEL,
  STATUS_LABEL,
  dotState,
  sampleNeeds,
  type DotState,
  type EventId,
  type Need,
  type Pay,
  type Status,
} from "./data";

const TOTAL_TARGET = 24; // contoh: total kebutuhan di mockup. Nanti dihitung dari daftar sungguhan.
const BASE_DONE = 2; // contoh: kebutuhan lain yang sudah selesai di luar data contoh ini.

const DOT_CLASS: Record<DotState, string> = {
  todo: "bg-ink-lighter/60",
  go: "bg-warning",
  ok: "bg-success",
};

const REMINDER_STYLE = {
  ask: { icon: "💬", label: "Tanyakan", cls: "bg-lilac-light" },
  warn: { icon: "⚠️", label: "Hati-hati", cls: "bg-butter-light" },
  tip: { icon: "💡", label: "Tips", cls: "bg-sage-light" },
} as const;

const chip = "inline-flex min-h-11 items-center rounded-xl border px-3.5 text-sm transition-colors";

function Dot({ state }: { state: DotState }) {
  const label = { todo: "Belum mulai", go: "Berjalan", ok: "Selesai dan lunas" }[state];
  return <span role="img" aria-label={label} className={`inline-block size-3.5 shrink-0 rounded-full ${DOT_CLASS[state]}`} />;
}

function hLabel(d: number | null) {
  return d === null ? "Selesai" : `H-${d}`;
}

type Answers = {
  events: EventId[];
  agama: string[];
  adat: string[];
  guests: string;
  budget: string;
  city: string;
  date: string;
};

export default function PreWeddingApp() {
  const [answers, setAnswers] = useState<Answers>({
    events: ["foto", "lamaran", "pengajian", "siraman", "akad", "resepsi"],
    agama: ["Islam"],
    adat: ["Jawa"],
    guests: "300",
    budget: "150000000",
    city: "Yogyakarta",
    date: "",
  });
  const [step, setStep] = useState<"setup" | "list">("setup");
  const [needs, setNeeds] = useState<Need[]>(sampleNeeds);
  const [view, setView] = useState<"kartu" | "tabel">("kartu");
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Aturan penyesuaian (spec bagian 5): kebutuhan tampil bila acaranya dipilih dan adat yang disyaratkan dipilih.
  const visible = useMemo(
    () => needs.filter((n) => answers.events.includes(n.event) && (!n.adat || answers.adat.includes(n.adat))),
    [needs, answers.events, answers.adat],
  );

  const doneCount = BASE_DONE + visible.filter((n) => n.status === "selesai").length;
  const totalEstimate = visible.reduce((s, n) => s + n.estimate, 0);
  const budget = Number(answers.budget) || 0;
  const weekItems = [...visible]
    .filter((n) => n.status !== "selesai" && n.daysLeft !== null)
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))
    .slice(0, 3);

  function update(id: string, patch: Partial<Need>) {
    setNeeds((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }

  function markDone(n: Need) {
    update(n.id, { status: "selesai", daysLeft: null });
    setToast(`Hore! ${doneCount + 1} kebutuhan beres 🎉`);
    setTimeout(() => setToast(null), 2200);
  }

  const open = needs.find((n) => n.id === openId) ?? null;

  if (step === "setup") {
    return <Setup answers={answers} setAnswers={setAnswers} onDone={() => setStep("list")} />;
  }

  if (open) {
    return (
      <Detail
        need={open}
        onBack={() => setOpenId(null)}
        onChange={(patch) => update(open.id, patch)}
        onDone={() => markDone(open)}
      />
    );
  }

  const groups = EVENTS.filter((e) => visible.some((n) => n.event === e.id));

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6">
      {/* Hero */}
      <section className="flex flex-col items-center gap-5 rounded-3xl bg-gradient-to-br from-blush to-butter p-5 text-center sm:flex-row sm:text-left">
        <div
          className="grid size-26 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(var(--color-blush-deep) ${Math.round((doneCount / TOTAL_TARGET) * 100)}%, rgba(255,255,255,.7) 0)` }}
        >
          <div className="grid size-20 place-items-center rounded-full bg-card leading-tight">
            <span>
              <b className="font-serif text-2xl font-normal">{doneCount}</b>
              <br />
              <small className="text-[11px] text-ink-light">dari {TOTAL_TARGET}</small>
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-2xl">Pre-Wedding Checklist</h1>
          <p className="text-sm text-ink-light">
            {answers.agama.concat(answers.adat).join(" + ")} · {answers.guests} tamu · {answers.city}
          </p>
          {budget > 0 && (
            <>
              <div className="my-2.5 h-2 overflow-hidden rounded-full bg-white/75">
                <div className="h-full rounded-full bg-blush-deep" style={{ width: `${Math.min(100, (totalEstimate / budget) * 100)}%` }} />
              </div>
              <p className="text-sm text-ink-light">
                Estimasi {formatRupiah(totalEstimate)} dari budget {formatRupiah(budget)}
              </p>
            </>
          )}
          <p className="mt-2 text-sm">
            {doneCount} kebutuhan beres, tinggal {TOTAL_TARGET - doneCount} lagi 🎉
          </p>
        </div>
      </section>

      <p className="mt-3 rounded-xl bg-butter-light px-3 py-2 text-xs text-ink-light">
        Data contoh. Belum tersimpan dan belum terhubung ke database.{" "}
        <Link href="/app/pre-wedding/referensi" className="font-medium underline">
          Buka Referensi
        </Link>
      </p>

      {/* Minggu ini */}
      {weekItems.length > 0 && (
        <section>
          <div className="mb-2.5 mt-6 flex items-baseline justify-between">
            <h2 className="font-serif text-xl">Minggu ini</h2>
            <span className="text-xs text-ink-light">{weekItems.length} terdekat</span>
          </div>
          <div className="grid gap-2">
            {weekItems.map((n) => (
              <Row key={n.id} need={n} onOpen={() => setOpenId(n.id)} />
            ))}
          </div>
        </section>
      )}

      {/* Semua kebutuhan */}
      <div className="mb-1 mt-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl">Semua kebutuhan</h2>
        <div className="inline-flex overflow-hidden rounded-xl border border-border bg-card" role="group" aria-label="Pilihan tampilan">
          {(["kartu", "tabel"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`min-h-11 px-4 text-sm ${view === v ? "bg-blush font-semibold" : ""}`}
            >
              {v === "kartu" ? "Kartu" : "Tabel"}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-2 flex flex-wrap gap-3.5 text-xs text-ink-light">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-ink-lighter/60" />Belum mulai</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-warning" />Berjalan</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-success" />Selesai &amp; lunas</span>
      </div>

      {view === "kartu" ? (
        groups.map((g, i) => {
          const list = visible.filter((n) => n.event === g.id);
          const done = list.filter((n) => n.status === "selesai").length;
          return (
            <details key={g.id} className="group mt-3" open={i === 0}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-1 py-2 [&::-webkit-details-marker]:hidden">
                <h3 className="flex-1 font-serif text-xl">
                  {g.emoji} {g.label}
                </h3>
                {list.some((n) => n.adat) && (
                  <span className="rounded-full bg-lilac px-2.5 py-0.5 text-xs">Karena adat {list.find((n) => n.adat)?.adat}</span>
                )}
                <span className="text-sm text-ink-light">
                  {done}/{list.length}
                </span>
                <span aria-hidden className="text-ink-light -rotate-90 transition-transform group-open:rotate-0">▾</span>
              </summary>
              <div className="grid gap-2">
                {list.map((n) => (
                  <Row key={n.id} need={n} onOpen={() => setOpenId(n.id)} />
                ))}
              </div>
            </details>
          );
        })
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead>
              <tr className="bg-cream text-left text-xs text-ink-light">
                <th className="px-3 py-2.5">Kebutuhan</th>
                <th className="px-3 py-2.5">Cari di</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Estimasi</th>
                <th className="px-3 py-2.5 text-right">Terbayar</th>
                <th className="px-3 py-2.5">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <TableGroup key={g.id} title={`${g.emoji} ${g.label}`} rows={visible.filter((n) => n.event === g.id)} onOpen={setOpenId} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div
        role="status"
        className={`fixed bottom-24 left-1/2 max-w-[90vw] -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 text-center text-sm text-white transition-all duration-300 lg:bottom-8 ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-5 opacity-0"
        }`}
      >
        {toast}
      </div>
    </div>
  );
}

function Row({ need, onOpen }: { need: Need; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-3 text-left hover:bg-blush-light/40"
    >
      <Dot state={dotState(need)} />
      <span className="min-w-0 flex-1 truncate font-semibold">{need.name}</span>
      <span className="whitespace-nowrap text-right text-sm">
        {formatRupiah(need.estimate)}
        <small className="block text-xs text-ink-light">{need.pay === "lunas" ? "Lunas" : hLabel(need.daysLeft)}</small>
      </span>
    </button>
  );
}

function TableGroup({ title, rows, onOpen }: { title: string; rows: Need[]; onOpen: (id: string) => void }) {
  return (
    <>
      <tr>
        <td colSpan={6} className="bg-lilac px-3 py-2 font-serif text-base">
          {title}
        </td>
      </tr>
      {rows.map((n) => (
        <tr key={n.id} className="border-t border-border">
          <td className="px-3 py-3">
            <button type="button" onClick={() => onOpen(n.id)} className="flex items-center gap-2 text-left font-semibold">
              <Dot state={dotState(n)} />
              {n.name}
            </button>
          </td>
          <td className="px-3 py-3">{n.searchIn}</td>
          <td className="px-3 py-3">
            {STATUS_LABEL[n.status]} · {PAY_LABEL[n.pay]}
          </td>
          <td className="whitespace-nowrap px-3 py-3 text-right">{formatRupiah(n.estimate)}</td>
          <td className="whitespace-nowrap px-3 py-3 text-right">{formatRupiah(n.paid)}</td>
          <td className="px-3 py-3">{hLabel(n.daysLeft)}</td>
        </tr>
      ))}
    </>
  );
}

function Detail({
  need,
  onBack,
  onChange,
  onDone,
}: {
  need: Need;
  onBack: () => void;
  onChange: (patch: Partial<Need>) => void;
  onDone: () => void;
}) {
  const event = EVENTS.find((e) => e.id === need.event);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6">
      <button type="button" onClick={onBack} className="min-h-11 text-sm text-ink-light">
        ← {event?.emoji} {event?.label}
      </button>
      <h1 className="mt-1 font-serif text-3xl">{need.name}</h1>
      <p className="mb-4 mt-2 flex items-center gap-2 text-sm">
        <Dot state={dotState(need)} />
        {STATUS_LABEL[need.status]} · {PAY_LABEL[need.pay]} · {hLabel(need.daysLeft)}
      </p>

      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm text-ink-light">Estimasi</span>
          <b className="font-serif text-2xl font-normal">{formatRupiah(need.estimate)}</b>
        </div>
        <p className="text-xs text-ink-light">Kisaran contoh. Angka asli menyusul setelah data default disiapkan tim.</p>

        <fieldset className="mt-4">
          <legend className="mb-2 font-semibold">Status</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={need.status === s}
                onClick={() => onChange({ status: s })}
                className={`${chip} ${need.status === s ? "border-blush-deep bg-blush" : "border-border bg-card"}`}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-4">
          <legend className="mb-2 font-semibold">Pembayaran</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PAY_LABEL) as Pay[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={need.pay === p}
                onClick={() => onChange({ pay: p, paid: p === "lunas" ? need.estimate : p === "belum" ? 0 : need.paid })}
                className={`${chip} ${need.pay === p ? "border-blush-deep bg-blush" : "border-border bg-card"}`}
              >
                {PAY_LABEL[p]}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-light">Terbayar: {formatRupiah(need.paid)}</p>
        </fieldset>

        {need.status !== "selesai" && (
          <button type="button" onClick={onDone} className="mt-4 min-h-11 rounded-xl bg-blush-deep px-5 font-medium text-white">
            Tandai selesai
          </button>
        )}
      </section>

      <div className="mb-2.5 mt-6 flex items-baseline justify-between">
        <h2 className="font-serif text-xl">Cari di mana?</h2>
        <span className="text-xs text-ink-light">Jenis: {need.searchIn}</span>
      </div>
      {need.recs.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-ink-light">Belum ada rekomendasi untuk kebutuhan ini.</p>
      ) : (
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
          {need.recs.map((r) => (
            <div key={r.name} className="grid w-56 shrink-0 snap-start gap-2 rounded-2xl border border-border bg-card p-3.5">
              <span className={`grid size-11 place-items-center rounded-full text-xl ${r.source === "kamu" ? "bg-butter" : "bg-lilac"}`}>
                {r.source === "kamu" ? "⭐" : "📷"}
              </span>
              <div>
                <b className="block">{r.name}</b>
                <span className="text-xs text-ink-light">
                  {r.source === "tim" ? "Rekomendasi tim" : "Disimpan kamu"} · {r.platform}
                </span>
              </div>
              <a href={r.url} target="_blank" rel="noreferrer" className="grid min-h-10 place-items-center rounded-xl bg-blush-deep text-sm text-white">
                Buka {r.platform}
              </a>
            </div>
          ))}
        </div>
      )}

      {need.reminders.length > 0 && (
        <>
          <h2 className="mb-2.5 mt-6 font-serif text-xl">Pengingat untuk kebutuhan ini</h2>
          <div className="grid gap-2">
            {need.reminders.map((r) => {
              const s = REMINDER_STYLE[r.kind];
              return (
                <div key={r.text} className={`flex items-start gap-3 rounded-2xl px-3.5 py-3 text-sm ${s.cls}`}>
                  <span aria-hidden className="text-lg leading-snug">{s.icon}</span>
                  <div>
                    <b className="mb-0.5 block text-xs uppercase tracking-wide">{s.label}</b>
                    {r.text}
                  </div>
                </div>
              );
            })}
          </div>
          {need.guide && (
            <Link href={`/app/pre-wedding/referensi/${need.guide}`} className="inline-flex min-h-11 items-center text-sm text-blush-deep">
              Baca panduan lengkap →
            </Link>
          )}
        </>
      )}

      <section className="mt-4 rounded-2xl border border-border bg-card p-4">
        <label htmlFor="catatan" className="font-serif text-xl">
          Catatan kamu
        </label>
        <textarea
          id="catatan"
          value={need.note}
          onChange={(e) => onChange({ note: e.target.value })}
          placeholder="Tulis catatanmu sendiri di sini"
          rows={3}
          className="mt-2 w-full rounded-xl border border-border bg-card p-3 text-sm"
        />
      </section>
    </div>
  );
}

function Setup({
  answers,
  setAnswers,
  onDone,
}: {
  answers: Answers;
  setAnswers: (a: Answers) => void;
  onDone: () => void;
}) {
  const toggle = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const field = "min-h-11 w-full rounded-xl border border-border bg-card px-3 text-base";
  const valid = answers.events.length > 0 && answers.agama.length > 0 && Number(answers.guests) > 0 && answers.city.trim() !== "";

  return (
    <div className="mx-auto max-w-xl px-4 pb-16 pt-6">
      <div className="rounded-3xl border border-border bg-card p-5">
        <h1 className="font-serif text-3xl">Ceritakan rencana pernikahanmu</h1>
        <p className="mt-1.5 text-sm text-ink-light">Jawabanmu dipakai untuk menyusun daftar kebutuhan yang cocok. Semuanya bisa diubah nanti.</p>

        <fieldset className="mt-5">
          <legend className="mb-2 font-semibold">1. Acara apa saja yang akan diadakan? <span className="font-normal text-ink-light">(pilih beberapa)</span></legend>
          <div className="flex flex-wrap gap-2">
            {EVENTS.map((e) => (
              <button
                key={e.id}
                type="button"
                aria-pressed={answers.events.includes(e.id)}
                onClick={() => setAnswers({ ...answers, events: toggle(answers.events, e.id) })}
                className={`${chip} ${answers.events.includes(e.id) ? "border-blush-deep bg-blush" : "border-border bg-card"}`}
              >
                {e.emoji} {e.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="mb-2 font-semibold">2. Agama dan adat <span className="font-normal text-ink-light">(boleh lebih dari satu)</span></legend>
          <div className="flex flex-wrap gap-2">
            {AGAMA.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={answers.agama.includes(a)}
                onClick={() => setAnswers({ ...answers, agama: toggle(answers.agama, a) })}
                className={`${chip} ${answers.agama.includes(a) ? "border-blush-deep bg-blush" : "border-border bg-card"}`}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {ADAT.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={answers.adat.includes(a)}
                onClick={() => setAnswers({ ...answers, adat: toggle(answers.adat, a) })}
                className={`${chip} ${answers.adat.includes(a) ? "border-blush-deep bg-blush" : "border-border bg-card"}`}
              >
                {a}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <label htmlFor="guests" className="mb-2 block font-semibold">3. Perkiraan jumlah tamu</label>
          <input id="guests" inputMode="numeric" className={field} value={answers.guests} onChange={(e) => setAnswers({ ...answers, guests: e.target.value.replace(/\D/g, "") })} />
        </div>
        <div className="mt-5">
          <label htmlFor="budget" className="mb-2 block font-semibold">4. Total budget (Rp) <span className="font-normal text-ink-light">(boleh dilewati)</span></label>
          <input id="budget" inputMode="numeric" className={field} value={answers.budget} onChange={(e) => setAnswers({ ...answers, budget: e.target.value.replace(/\D/g, "") })} />
        </div>
        <div className="mt-5">
          <label htmlFor="city" className="mb-2 block font-semibold">5. Kota atau daerah</label>
          <input id="city" className={field} value={answers.city} onChange={(e) => setAnswers({ ...answers, city: e.target.value })} />
        </div>
        <div className="mt-5">
          <label htmlFor="date" className="mb-2 block font-semibold">6. Tanggal pernikahan <span className="font-normal text-ink-light">(kosongkan bila belum tahu)</span></label>
          <input id="date" type="date" className={`${field} max-w-56`} value={answers.date} onChange={(e) => setAnswers({ ...answers, date: e.target.value })} />
        </div>

        <button
          type="button"
          disabled={!valid}
          onClick={onDone}
          className="mt-6 min-h-11 w-full rounded-xl bg-blush-deep px-5 font-medium text-white disabled:opacity-50"
        >
          Susun daftar saya
        </button>
      </div>
    </div>
  );
}
