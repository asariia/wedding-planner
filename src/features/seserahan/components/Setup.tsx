"use client";

import Link from "next/link";
import { useState } from "react";
import { dispatch, type SetupInput } from "../store";
import { rp } from "../logic";
import { CATEGORY_EMOJI, DECOR_MODE_LABEL, EVENT_META, EVENT_ORDER, RELIGION_LABEL } from "../constants";
import { NEEDS_VALIDATION, templateFor } from "../templates";
import type { DecorMode, EventType, Religion, SeserahanState, Side } from "../types";
import { Button, Field, MoneyInput, Segmented, inputCls, toast } from "./ui";

interface EvCfg {
  on: boolean;
  date: string;
  target: number | null;
  boxCount: number;
  decorMode: DecorMode;
}

const BOX_CHOICES = [0, 5, 7, 9, 11];

export function SetupScreen({ state }: { state: SeserahanState }) {
  const [cfg, setCfg] = useState<Record<EventType, EvCfg>>({
    lamaran: { on: false, date: "", target: null, boxCount: 5, decorMode: "belum" },
    hari_h: { on: true, date: "", target: null, boxCount: 9, decorMode: "belum" },
    balasan: { on: false, date: "", target: null, boxCount: 5, decorMode: "belum" },
  });
  const [religion, setReligion] = useState<Record<Side, Religion>>({
    cpw: state.profiles.cpw.religion,
    cpp: state.profiles.cpp.religion,
  });
  const [names, setNames] = useState<Record<Side, string>>({ cpw: state.profiles.cpw.name, cpp: state.profiles.cpp.name });
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  const set = (t: EventType, patch: Partial<EvCfg>) => setCfg((c) => ({ ...c, [t]: { ...c[t], ...patch } }));
  const selected = EVENT_ORDER.filter((t) => cfg[t].on);
  const sides = new Set(selected.map((t) => EVENT_META[t].side));

  function submit() {
    const input: SetupInput = {
      religion,
      names,
      events: selected.map((t) => ({
        type: t,
        date: cfg[t].date || null,
        targetBudget: cfg[t].target,
        boxCount: cfg[t].boxCount,
        decorMode: cfg[t].decorMode,
        templateNames: templateFor(t, religion.cpw, religion.cpp)
          .map((x) => x.category + "|" + x.name)
          .filter((k) => !excluded.has(t + ":" + k)),
      })),
    };
    dispatch({ type: "setup", input });
    toast("Seserahan siap di-track! 🎉");
  }

  return (
    <div className="min-h-dvh pb-32">
      <div className="mx-auto max-w-3xl px-4 pt-8 md:px-6 md:pt-12">
        <Link href="/" className="text-sm text-ink-soft hover:text-ink">← Beranda</Link>
        <p className="mt-6 text-5xl" aria-hidden>🎁</p>
        <h1 className="mt-3 font-serif text-5xl leading-none md:text-6xl">
          Yuk, siapin <em className="text-blush-deep">seserahan</em>
        </h1>
        <p className="mt-3 max-w-xl text-ink-soft">Kurang dari 2 menit. Semua bisa diubah nanti, jadi santai aja.</p>

        {/* 1. Rangkaian */}
        <Step n={1} title="Rangkaian apa aja?">
          <div className="grid gap-3 sm:grid-cols-3">
            {EVENT_ORDER.map((t) => {
              const m = EVENT_META[t];
              const on = cfg[t].on;
              return (
                <button key={t} type="button" aria-pressed={on} onClick={() => set(t, { on: !on })}
                  className={`flex flex-col gap-2 rounded-3xl border p-4 text-left transition ${on ? `${m.bg} border-ink shadow-[4px_4px_0_0_var(--color-ink)]` : "border-ink/10 bg-white hover:-translate-y-0.5"}`}>
                  <span className="flex items-center justify-between text-2xl">
                    <span aria-hidden>{m.emoji}</span>
                    <span className={`grid size-6 place-items-center rounded-full text-xs ${on ? "bg-ink text-cream" : "border border-ink/20"}`}>{on ? "✓" : ""}</span>
                  </span>
                  <span className="font-serif text-2xl leading-none">{m.short}</span>
                  <span className="text-xs text-ink-soft">{m.from} → {m.to}</span>
                </button>
              );
            })}
          </div>
        </Step>

        {/* 2. Detail per rangkaian */}
        {selected.length > 0 && (
          <Step n={2} title="Detail tiap rangkaian">
            <div className="flex flex-col gap-4">
              {selected.map((t) => {
                const c = cfg[t];
                return (
                  <div key={t} className="flex flex-col gap-4 rounded-3xl bg-white p-4 md:p-5">
                    <p className="font-serif text-2xl">{EVENT_META[t].emoji} {EVENT_META[t].label}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Tanggal" hint={t === "lamaran" ? "Nanti otomatis dari menu Lamaran." : "Nanti otomatis dari tanggal nikah."}>
                        <input id={`su-date-${t}`} type="date" className={inputCls} value={c.date} onChange={(e) => set(t, { date: e.target.value })} />
                      </Field>
                      <Field label="Target budget (opsional)">
                        <MoneyInput id={`su-target-${t}`} value={c.target} onChange={(v) => set(t, { target: v })} />
                      </Field>
                    </div>
                    <Field label="Jumlah box / nampan">
                      <Segmented label="Jumlah box" value={String(c.boxCount)} onChange={(v) => set(t, { boxCount: Number(v) })}
                        options={[...new Set([...BOX_CHOICES, c.boxCount])].sort((a, b) => a - b).map((n) => ({ value: String(n), label: n === 0 ? "Tanpa box / belum tahu" : `${n} box` }))} />
                    </Field>
                    {c.boxCount > 0 && (
                      <Field label="Hias box">
                        <Segmented label="Hias box" value={c.decorMode} onChange={(v: DecorMode) => set(t, { decorMode: v })}
                          options={(["paket", "per_box", "diy", "belum"] as DecorMode[]).map((m) => ({ value: m, label: DECOR_MODE_LABEL[m] }))} />
                      </Field>
                    )}
                  </div>
                );
              })}
            </div>
          </Step>
        )}

        {/* 3. Penerima */}
        {selected.length > 0 && (
          <Step n={3} title="Siapa penerimanya?" sub="Isi Prayer Set ngikutin agama penerima, jadi pasangan beda agama juga aman 🤝">
            <div className="grid gap-3 sm:grid-cols-2">
              {(["cpw", "cpp"] as Side[]).filter((x) => sides.has(x)).map((x) => (
                <div key={x} className={`flex flex-col gap-3 rounded-3xl p-4 ${x === "cpw" ? "bg-blush" : "bg-lilac"}`}>
                  <p className="text-sm font-medium">{x === "cpw" ? "👰 Calon pengantin wanita" : "🤵 Calon pengantin pria"}</p>
                  <Field label="Nama">
                    <input id={`su-name-${x}`} className={inputCls} value={names[x]} onChange={(e) => setNames((n) => ({ ...n, [x]: e.target.value }))} />
                  </Field>
                  <Field label="Agama">
                    <select id={`su-rel-${x}`} className={inputCls} value={religion[x]} onChange={(e) => setReligion((r) => ({ ...r, [x]: e.target.value as Religion }))}>
                      {(Object.keys(RELIGION_LABEL) as Religion[]).map((r) => <option key={r} value={r}>{RELIGION_LABEL[r]}</option>)}
                    </select>
                  </Field>
                </div>
              ))}
            </div>
          </Step>
        )}

        {/* 4. Template */}
        {selected.length > 0 && (
          <Step n={4} title="Mulai dari template" sub="Buang centang yang nggak perlu. Harga = estimasi awal, bisa diubah.">
            <div className="flex flex-col gap-4">
              {selected.map((t) => {
                const tpl = templateFor(t, religion.cpw, religion.cpp);
                const included = tpl.filter((x) => !excluded.has(`${t}:${x.category}|${x.name}`));
                const total = included.reduce((s, x) => s + x.qty * x.est, 0);
                const rel = religion[EVENT_META[t].side];
                return (
                  <div key={t} className="rounded-3xl bg-white p-4 md:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-serif text-2xl">{EVENT_META[t].short}</p>
                      <p className="text-sm text-ink-soft tabular-nums">{included.length} item · ±{rp(total)}</p>
                    </div>
                    {t !== "lamaran" && rel === "tidak_diisi" && (
                      <p className="mt-2 rounded-2xl bg-butter px-3 py-2 text-xs">Agama penerima belum diisi, jadi Prayer Set kosong dulu.</p>
                    )}
                    {t !== "lamaran" && NEEDS_VALIDATION.includes(rel) && (
                      <p className="mt-2 rounded-2xl bg-butter px-3 py-2 text-xs">Saran Prayer Set untuk {RELIGION_LABEL[rel]} masih draft, cek lagi ya.</p>
                    )}
                    <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                      {tpl.map((x) => {
                        const k = `${t}:${x.category}|${x.name}`;
                        const on = !excluded.has(k);
                        return (
                          <li key={k}>
                            <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 text-sm transition ${on ? "border-ink/10 bg-cream" : "border-transparent opacity-50"}`}>
                              <input type="checkbox" className="size-4 accent-[var(--color-ink)]" checked={on}
                                onChange={() => setExcluded((e) => { const n = new Set(e); if (on) n.add(k); else n.delete(k); return n; })} />
                              <span aria-hidden>{CATEGORY_EMOJI[x.category] ?? "✨"}</span>
                              <span className="min-w-0 flex-1 truncate">{x.name}{x.qty > 1 ? ` ×${x.qty}` : ""}</span>
                              <span className="text-xs text-ink-soft tabular-nums">{rp(x.est * x.qty)}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Step>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/5 bg-cream/90 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          <Button onClick={() => { dispatch({ type: "loadDemo" }); toast("Data contoh dimuat ✨"); }}>Pakai data contoh aja</Button>
          <Button variant="primary" disabled={!selected.length} onClick={submit}>Bikin seserahan 🎁</Button>
        </div>
      </div>
    </div>
  );
}

function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-serif text-lg text-cream">{n}</span>
        <div>
          <h2 className="font-serif text-3xl leading-tight">{title}</h2>
          {sub && <p className="mt-0.5 text-sm text-ink-soft">{sub}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
