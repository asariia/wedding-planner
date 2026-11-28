"use client";

import { useState } from "react";
import { dispatch } from "../store";
import { eventTotals, isVisibleTo, itemStatus, rp } from "../logic";
import {
  DECOR_MODE_LABEL,
  DECOR_STATUS_LABEL,
  EVENT_META,
  EVENT_ORDER,
  PAYER_LABEL,
  PROFILE_GROUPS,
  RELIGION_LABEL,
  SIDE_LABEL,
} from "../constants";
import { NEEDS_VALIDATION } from "../templates";
import type { DecorMode, DecorStatus, Payer, Religion, SeserahanEvent, SeserahanState, Side } from "../types";
import { Button, Field, MoneyInput, Segmented, Sheet, Toggle, inputCls, toast } from "./ui";

// ---------- Box ----------

export function BoxSheet({
  s, event, boxId, onClose, onOpenItem,
}: {
  s: SeserahanState; event: SeserahanEvent; boxId: string; onClose: () => void; onOpenItem: (id: string) => void;
}) {
  const box = s.boxes.find((b) => b.id === boxId);
  const [confirm, setConfirm] = useState(false);
  if (!box) return null;
  const inside = s.items.filter((i) => i.boxId === box.id);
  const notReady = inside.filter((i) => itemStatus(i, true).key !== "siap").length;
  const update = (patch: Partial<typeof box>) => dispatch({ type: "updateBox", id: box.id, patch });
  const perBox = event.decorMode === "per_box" || event.decorMode === "diy";

  function setStatus(v: DecorStatus) {
    if (v === "siap" && notReady > 0 && !confirm) {
      setConfirm(true);
      return;
    }
    setConfirm(false);
    update({ decorStatus: v });
    if (v === "siap") toast(`${box!.name} siap dibawa! 🚗💨`);
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={box.name}
      subtitle={`${EVENT_META[event.type].label} · ${inside.length} item`}
      footer={
        <div className="flex justify-between gap-2">
          <Button variant="danger" onClick={() => { dispatch({ type: "removeBox", id: box.id }); toast("Box dihapus, isinya balik ke 'belum masuk box'"); onClose(); }}>
            Hapus box
          </Button>
          <Button variant="primary" onClick={onClose}>Selesai</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <Field label="Nama box">
          <input id="box-name" className={inputCls} value={box.name} onChange={(e) => update({ name: e.target.value })} />
        </Field>
        <Field label="Status hias">
          <Segmented label="Status hias" value={box.decorStatus} onChange={setStatus}
            options={(["belum", "proses", "siap"] as DecorStatus[]).map((v) => ({ value: v, label: DECOR_STATUS_LABEL[v] }))} />
        </Field>
        {confirm && (
          <div className="flex flex-col gap-2 rounded-2xl bg-butter p-3 text-sm">
            <p>Masih ada {notReady} item belum siap di box ini. Tetap tandai siap dibawa?</p>
            <div className="flex gap-2">
              <Button onClick={() => setConfirm(false)}>Nggak jadi</Button>
              <Button variant="primary" onClick={() => setStatus("siap")}>Tetap tandai</Button>
            </div>
          </div>
        )}
        <Field label="Dibawa oleh (hari H)" hint="Muncul juga di Checklist Hari H.">
          <select id="box-pic" className={inputCls} value={box.carrierPic ?? ""} onChange={(e) => update({ carrierPic: e.target.value || null })}>
            <option value="">Belum ada</option>
            {s.pics.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        {perBox && (
          <div className="grid grid-cols-2 items-end gap-3">
            <Field label="Biaya hias"><MoneyInput id="box-cost" value={box.decorCost} onChange={(v) => update({ decorCost: v })} /></Field>
            <Toggle checked={box.decorPaid} onChange={(v) => update({ decorPaid: v })} label="Lunas" />
          </div>
        )}
        <Field label="Catatan">
          <input id="box-notes" className={inputCls} placeholder="mis. tema sage, pita emas" value={box.notes} onChange={(e) => update({ notes: e.target.value })} />
        </Field>
        <div>
          <h3 className="font-serif text-xl">Isi box</h3>
          {inside.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">Masih kosong. Masukkan item dari detail item atau tombol &quot;Bagi otomatis&quot;.</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-1.5">
              {inside.map((it) => {
                const show = isVisibleTo(it, s.viewer);
                const st = itemStatus(it, true);
                return (
                  <li key={it.id}>
                    <button type="button" disabled={!show} onClick={() => onOpenItem(it.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2 text-left text-sm">
                      <span className="truncate">{show ? it.name : "🎁 Item kejutan"}</span>
                      <span className="text-xs text-ink-soft">{st.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Sheet>
  );
}

// ---------- Pengaturan rangkaian ----------

export function EventSettingsSheet({ open, s, event, onClose }: { open: boolean; s: SeserahanState; event: SeserahanEvent; onClose: () => void }) {
  const [confirmReset, setConfirmReset] = useState(false);
  if (!open) return null;
  const update = (patch: Partial<SeserahanEvent>) => dispatch({ type: "updateEvent", id: event.id, patch });
  const t = eventTotals(event, s.items.filter((i) => i.eventId === event.id), s.boxes.filter((b) => b.eventId === event.id));
  const meta = EVENT_META[event.type];

  return (
    <Sheet open onClose={onClose} title={<>Atur <em className="text-blush-deep">{meta.short.toLowerCase()}</em></>} subtitle={meta.label}
      footer={<Button variant="primary" className="w-full" onClick={onClose}>Selesai</Button>}>
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tanggal">
            <input id="ev-date" type="date" className={inputCls} value={event.date ?? ""} onChange={(e) => update({ date: e.target.value || null })} />
          </Field>
          <Field label="Target budget"><MoneyInput id="ev-target" value={event.targetBudget} onChange={(v) => update({ targetBudget: v })} /></Field>
        </div>
        <Field label="Ditanggung oleh">
          <Segmented label="Ditanggung oleh" value={event.payer} onChange={(payer: Payer) => update({ payer })}
            options={(["pria", "wanita", "bersama"] as Payer[]).map((p) => ({ value: p, label: PAYER_LABEL[p] }))} />
        </Field>
        <Field label="Hias box">
          <Segmented label="Hias box" value={event.decorMode} onChange={(decorMode: DecorMode) => update({ decorMode })}
            options={(["paket", "per_box", "diy", "belum"] as DecorMode[]).map((m) => ({ value: m, label: DECOR_MODE_LABEL[m] }))} />
        </Field>
        {event.decorMode !== "belum" && event.decorMode !== "diy" && (
          <Field label="Vendor hias" hint="Nanti bisa dipilih dari Vendor Hub (kategori Hiasan Seserahan).">
            <input id="ev-vendor" className={inputCls} placeholder="Nama vendor" value={event.decorVendor} onChange={(e) => update({ decorVendor: e.target.value })} />
          </Field>
        )}
        {event.decorMode === "paket" && (
          <div className="grid grid-cols-2 items-end gap-3">
            <Field label="Harga paket"><MoneyInput id="ev-pkg" value={event.decorPackagePrice} onChange={(v) => update({ decorPackagePrice: v })} /></Field>
            <Toggle checked={event.decorPackagePaid} onChange={(v) => update({ decorPackagePaid: v })} label="Lunas" />
          </div>
        )}
        {(event.decorMode === "per_box" || event.decorMode === "diy") && (
          <p className="text-sm text-ink-soft">Biaya hias diisi di masing-masing box.</p>
        )}

        <div className="rounded-3xl bg-butter/70 p-4 text-sm">
          <p className="text-xs font-medium tracking-widest text-ink-soft uppercase">Masuk ke Budget Planner sebagai</p>
          <p className="mt-2 font-medium">{meta.label} · {PAYER_LABEL[event.payer]}</p>
          <p className="mt-1 text-ink-soft tabular-nums">
            Plan {rp(event.targetBudget ?? t.projection)} · Actual {rp(t.projection)} · Terbayar {rp(t.spent)}
          </p>
        </div>

        <div>
          <h3 className="font-serif text-xl">Rangkaian aktif</h3>
          <div className="mt-2 flex flex-col gap-2">
            {EVENT_ORDER.map((type) => {
              const ev = s.events.find((e) => e.type === type);
              if (!ev) return null;
              return (
                <Toggle key={type} checked={ev.isActive} label={`${EVENT_META[type].emoji} ${EVENT_META[type].label}`}
                  hint={ev.isActive ? undefined : "Disembunyikan, data tetap aman"}
                  onChange={(v) => dispatch({ type: "updateEvent", id: ev.id, patch: { isActive: v } })} />
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-dashed border-ink/20 p-4 text-sm">
          <p className="font-medium">Zona coba-coba 🧪</p>
          <p className="mt-1 text-ink-soft">Data masih tersimpan di browser ini saja (belum ada backend).</p>
          {confirmReset ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="w-full">Semua data seserahan akan dihapus. Lanjut?</span>
              <Button onClick={() => setConfirmReset(false)}>Batal</Button>
              <Button variant="primary" className="!bg-rose-600" onClick={() => { dispatch({ type: "resetToSetup" }); onClose(); }}>Ya, mulai dari nol</Button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => setConfirmReset(true)}>Mulai dari nol</Button>
              <Button onClick={() => { dispatch({ type: "loadDemo" }); toast("Data contoh dimuat ✨"); onClose(); }}>Muat data contoh</Button>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}

// ---------- Profil ukuran ----------

export function ProfileSheet({ open, s, initialSide, onClose }: { open: boolean; s: SeserahanState; initialSide: Side; onClose: () => void }) {
  const [side, setSide] = useState<Side>(initialSide);
  if (!open) return null;
  const p = s.profiles[side];
  const update = (patch: Partial<typeof p>) => dispatch({ type: "updateProfile", side, patch });

  return (
    <Sheet open onClose={onClose} title={<>Profil <em className="text-blush-deep">ukuran</em></>} subtitle="Biar nggak salah beli 🙏"
      footer={<Button variant="primary" className="w-full" onClick={onClose}>Selesai</Button>}>
      <div className="flex flex-col gap-5">
        <Segmented label="Penerima" value={side} onChange={setSide}
          options={(["cpw", "cpp"] as Side[]).map((x) => ({
            value: x,
            label: `${x === "cpw" ? "👰" : "🤵"} ${s.profiles[x].name || SIDE_LABEL[x]}`,
          }))} />
        <p className="-mt-2 text-xs text-ink-soft">
          {side === "cpw" ? "Dipakai untuk seserahan Lamaran & Hari H." : "Dipakai untuk Balasan Seserahan."}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nama"><input id="pf-name" className={inputCls} value={p.name} onChange={(e) => update({ name: e.target.value })} /></Field>
          <Field label="Agama" hint="Nanti diambil dari onboarding.">
            <select id="pf-rel" className={inputCls} value={p.religion} onChange={(e) => update({ religion: e.target.value as Religion })}>
              {(Object.keys(RELIGION_LABEL) as Religion[]).map((r) => <option key={r} value={r}>{RELIGION_LABEL[r]}</option>)}
            </select>
          </Field>
        </div>
        {NEEDS_VALIDATION.includes(p.religion) && (
          <p className="rounded-2xl bg-butter px-3 py-2 text-xs">Saran item Prayer Set untuk agama ini masih draft.</p>
        )}
        {PROFILE_GROUPS.map((g) => (
          <fieldset key={g.title} className="flex flex-col gap-3">
            <legend className="mb-2 font-serif text-xl">{g.emoji} {g.title}</legend>
            <div className="grid grid-cols-2 gap-3">
              {g.fields.map((f) => (
                <Field key={f.key} label={f.label}>
                  <input id={`pf-${f.key}`} className={inputCls} placeholder={f.placeholder} value={p.fields[f.key] ?? ""}
                    onChange={(e) => update({ fields: { ...p.fields, [f.key]: e.target.value } })} />
                </Field>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </Sheet>
  );
}
