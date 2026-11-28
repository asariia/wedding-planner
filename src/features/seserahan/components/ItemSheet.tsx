"use client";

import { useState } from "react";
import { dispatch, newItem } from "../store";
import {
  canBePacked,
  formatDate,
  isVisibleTo,
  itemActual,
  itemEstimate,
  itemStatus,
  itemValue,
  needsOptionChoice,
  nextId,
  qtyBought,
  qtyReceived,
  rp,
  todayISO,
  unitPlan,
} from "../logic";
import { CATEGORIES, CATEGORY_EMOJI, EVENT_META, PRIORITY_LABEL, PROFILE_GROUPS, STATUS_STYLE } from "../constants";
import type { ItemOption, Priority, PurchaseStatus, SeserahanBox, SeserahanEvent, SeserahanItem, SeserahanState } from "../types";
import { Button, Field, MoneyInput, Segmented, Sheet, Stepper, Toggle, inputCls, toast } from "./ui";

export function ItemSheet({
  open, itemId, s, event, boxes, onClose, onCreated,
}: {
  open: boolean;
  itemId: string | null;
  s: SeserahanState;
  event: SeserahanEvent;
  boxes: SeserahanBox[];
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const item = itemId ? s.items.find((i) => i.id === itemId) ?? null : null;
  if (!open) return null;
  if (item && !isVisibleTo(item, s.viewer)) return null;
  return item ? (
    <ItemDetail s={s} item={item} event={event} boxes={boxes} onClose={onClose} />
  ) : (
    <NewItem s={s} event={event} boxes={boxes} onClose={onClose} onCreated={onCreated} />
  );
}

function categoriesFor(s: SeserahanState, event: SeserahanEvent) {
  const custom = s.items.filter((i) => i.eventId === event.id).map((i) => i.category);
  return [...new Set([...CATEGORIES[event.type], ...custom])];
}

// ---------- Tambah item ----------

function NewItem({
  s, event, boxes, onClose, onCreated,
}: {
  s: SeserahanState; event: SeserahanEvent; boxes: SeserahanBox[]; onClose: () => void; onCreated: (id: string) => void;
}) {
  const cats = categoriesFor(s, event);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(cats[0]);
  const [customCat, setCustomCat] = useState("");
  const [qty, setQty] = useState(1);
  const [est, setEst] = useState<number | null>(null);
  const [priority, setPriority] = useState<Priority>("sedang");
  const [boxId, setBoxId] = useState("");
  const [surprise, setSurprise] = useState(false);

  const finalCat = category === "__new" ? customCat.trim() : category;
  const valid = name.trim() && finalCat;

  function submit() {
    if (!valid) return;
    const it = newItem(
      event.id,
      { name: name.trim(), category: finalCat, qty, estUnitPrice: est, priority, boxId: boxId || null, isSurprise: surprise },
      s.viewer,
    );
    dispatch({ type: "saveItem", item: it });
    toast(surprise ? "Item kejutan aman tersimpan 🤫" : "Item ditambahin ✨");
    onCreated(it.id);
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={<>Tambah <em className="text-blush-deep">item</em></>}
      subtitle={EVENT_META[event.type].label}
      footer={<Button variant="primary" className="w-full" disabled={!valid} onClick={submit}>Tambah ke daftar</Button>}
    >
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <Field label="Nama item">
          <input id="new-name" autoFocus className={inputCls} placeholder="mis. Sepatu flat" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Kategori">
          <div className="flex flex-wrap gap-1.5">
            {cats.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
                className={`min-h-9 rounded-full border px-3 text-sm transition ${category === c ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white"}`}>
                {CATEGORY_EMOJI[c] ?? "✨"} {c}
              </button>
            ))}
            <button type="button" aria-pressed={category === "__new"} onClick={() => setCategory("__new")}
              className={`min-h-9 rounded-full border border-dashed px-3 text-sm ${category === "__new" ? "border-ink bg-ink text-cream" : "border-ink/30"}`}>
              + Kategori baru
            </button>
          </div>
          {category === "__new" && (
            <input id="new-cat" className={inputCls + " mt-2"} placeholder="Nama kategori" value={customCat} onChange={(e) => setCustomCat(e.target.value)} />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Qty"><Stepper value={qty} onChange={setQty} /></Field>
          <Field label="Estimasi / pcs"><MoneyInput id="new-est" value={est} onChange={setEst} /></Field>
        </div>
        <Field label="Prioritas">
          <Segmented label="Prioritas" value={priority} onChange={setPriority}
            options={(["tinggi", "sedang", "rendah"] as Priority[]).map((p) => ({ value: p, label: (p === "tinggi" ? "🔥 " : "") + PRIORITY_LABEL[p] }))} />
        </Field>
        {boxes.length > 0 && (
          <Field label="Box (opsional)">
            <select id="new-box" className={inputCls} value={boxId} onChange={(e) => setBoxId(e.target.value)}>
              <option value="">Nanti aja</option>
              {boxes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </Field>
        )}
        <Toggle checked={surprise} onChange={setSurprise} label="🤫 Kejutan buat pasangan" hint="Pasangan cuma lihat '1 item kejutan' + harganya ikut total." />
      </form>
    </Sheet>
  );
}

// ---------- Detail item ----------

function ItemDetail({ s, item, event, boxes, onClose }: { s: SeserahanState; item: SeserahanItem; event: SeserahanEvent; boxes: SeserahanBox[]; onClose: () => void }) {
  const st = itemStatus(item, boxes.length > 0);
  const bought = qtyBought(item);
  const received = qtyReceived(item);
  const update = (patch: Partial<SeserahanItem>) => dispatch({ type: "updateItem", id: item.id, patch });
  const isOwner = item.createdBy === s.viewer;
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <Sheet
      open
      onClose={onClose}
      title={item.name || "Tanpa nama"}
      subtitle={<span className="inline-flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[st.key]}`}>{st.label}</span>
        <span>{CATEGORY_EMOJI[item.category] ?? "✨"} {item.category}</span>
      </span>}
      footer={
        confirmDelete ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm">Yakin hapus item ini?</span>
            <div className="flex gap-2">
              <Button onClick={() => setConfirmDelete(false)}>Batal</Button>
              <Button variant="primary" className="!bg-rose-600" onClick={() => { dispatch({ type: "removeItem", id: item.id }); toast("Item dihapus 🗑️"); onClose(); }}>Hapus</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Hapus item</Button>
            <Button variant="primary" onClick={onClose}>Selesai</Button>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {/* Angka */}
        <div className="grid grid-cols-3 gap-2 rounded-3xl bg-white p-4 text-center">
          <Mini label="Nilai" value={rp(itemValue(item))} />
          <Mini label="Dibayar" value={rp(itemActual(item))} />
          <Mini label="Dibeli" value={`${bought}/${item.qty}`} />
        </div>
        {bought >= item.qty && item.estUnitPrice ? (
          <p className="-mt-4 text-center text-xs text-ink-soft">
            {itemEstimate(item) - itemActual(item) >= 0
              ? `Hemat ${rp(itemEstimate(item) - itemActual(item))} dari estimasi 🥳`
              : `Lebih ${rp(itemActual(item) - itemEstimate(item))} dari estimasi`}
          </p>
        ) : null}

        <SizePeek s={s} event={event} />

        {/* Detail */}
        <Section title="Detail">
          <Field label="Nama item">
            <input id="it-name" className={inputCls} value={item.name} onChange={(e) => update({ name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Qty dibutuhkan"><Stepper value={item.qty} onChange={(qty) => update({ qty })} /></Field>
            <Field label="Estimasi / pcs"><MoneyInput id="it-est" value={item.estUnitPrice} onChange={(v) => update({ estUnitPrice: v })} /></Field>
          </div>
          <Field label="Kategori">
            <select id="it-cat" className={inputCls} value={item.category} onChange={(e) => update({ category: e.target.value })}>
              {categoriesFor(s, event).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Prioritas">
            <Segmented label="Prioritas" value={item.priority} onChange={(priority) => update({ priority })}
              options={(["tinggi", "sedang", "rendah"] as Priority[]).map((p) => ({ value: p, label: (p === "tinggi" ? "🔥 " : "") + PRIORITY_LABEL[p] }))} />
          </Field>
          <Field label="Catatan">
            <textarea id="it-notes" rows={2} className={inputCls + " h-auto py-2.5"} placeholder="mis. warna sage, jangan yang glossy" value={item.notes} onChange={(e) => update({ notes: e.target.value })} />
          </Field>
          {isOwner ? (
            <Toggle checked={item.isSurprise} onChange={(v) => update({ isSurprise: v })} label="🤫 Kejutan buat pasangan" hint="Hanya kamu yang bisa lihat detailnya." />
          ) : null}
        </Section>

        <Options item={item} />
        <Purchases s={s} item={item} />

        {/* Box */}
        {boxes.length > 0 && (
          <Section title="Box">
            <select
              id="it-box"
              aria-label="Box"
              className={inputCls}
              value={item.boxId ?? ""}
              onChange={(e) => update({ boxId: e.target.value || null })}
            >
              <option value="">Belum masuk box</option>
              {boxes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <Toggle
              checked={item.packed}
              onChange={(v) => {
                if (v && !canBePacked(item)) {
                  toast(item.boxId ? "Tunggu semua barang diterima dulu ya 📦" : "Pilih box-nya dulu 📦");
                  return;
                }
                update({ packed: v });
                if (v) toast("Masuk box! 🎁");
              }}
              label="Sudah masuk box"
              hint={canBePacked(item) ? "Barang lengkap & box sudah dipilih." : `Butuh: ${received < item.qty ? `diterima ${received}/${item.qty}` : ""}${received < item.qty && !item.boxId ? " + " : ""}${!item.boxId ? "pilih box" : ""}`}
            />
          </Section>
        )}
      </div>
    </Sheet>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] text-ink-soft">{label}</p>
      <p className="truncate font-serif text-lg tabular-nums">{value}</p>
    </div>
  );
}

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-serif text-xl">{title}</h3>
        {aside && <span className="text-xs text-ink-soft">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function SizePeek({ s, event }: { s: SeserahanState; event: SeserahanEvent }) {
  const side = EVENT_META[event.type].side;
  const p = s.profiles[side];
  const all = PROFILE_GROUPS.flatMap((g) => g.fields);
  const filled = all.filter((f) => p.fields[f.key]);
  if (!filled.length) return null;
  return (
    <details className="rounded-3xl bg-lilac/60 px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium">📏 Contekan ukuran {p.name || (side === "cpw" ? "CPW" : "CPP")}</summary>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {filled.map((f) => (
          <span key={f.key} className="rounded-full bg-white px-2.5 py-1 text-xs">{f.label}: <b>{p.fields[f.key]}</b></span>
        ))}
      </div>
    </details>
  );
}

// ---------- Opsi produk ----------

function Options({ item }: { item: SeserahanItem }) {
  const [adding, setAdding] = useState(false);
  const setOptions = (options: ItemOption[]) => dispatch({ type: "updateItem", id: item.id, patch: { options } });

  return (
    <Section title="Opsi produk" aside={`${item.options.length}/3`}>
      {needsOptionChoice(item) && (
        <p className="rounded-2xl bg-butter px-3 py-2 text-sm">🤔 Pilih satu dulu sebelum checkout.</p>
      )}
      {item.options.length === 0 && !adding && (
        <p className="text-sm text-ink-soft">Masih galau? Simpan sampai 3 kandidat produk buat dibandingin.</p>
      )}
      <ul className="flex flex-col gap-2">
        {item.options.map((o) => (
          <li key={o.id} className={`rounded-2xl border p-3 ${o.isChosen ? "border-ink bg-white shadow-[3px_3px_0_0_var(--color-ink)]" : "border-ink/10 bg-white"}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{o.label}</p>
                <p className="text-sm tabular-nums">{o.unitPrice !== null ? rp(o.unitPrice) : "Harga?"} <span className="text-ink-soft">/ pcs</span></p>
                {o.notes && <p className="mt-0.5 text-xs text-ink-soft">{o.notes}</p>}
                {o.url && (
                  <a href={o.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block max-w-full truncate text-xs text-blush-deep underline">
                    Buka link ↗
                  </a>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <button
                  type="button"
                  aria-pressed={o.isChosen}
                  onClick={() => setOptions(item.options.map((x) => ({ ...x, isChosen: x.id === o.id ? !o.isChosen : false })))}
                  className={`min-h-8 rounded-full px-3 text-xs font-medium ${o.isChosen ? "bg-ink text-cream" : "bg-ink/5"}`}
                >
                  {o.isChosen ? "💖 Dipilih" : "Pilih ini"}
                </button>
                <button type="button" className="text-xs text-ink-soft hover:text-rose-700" onClick={() => setOptions(item.options.filter((x) => x.id !== o.id))}>
                  Hapus
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {adding ? (
        <OptionForm
          onCancel={() => setAdding(false)}
          onSave={(o) => { setOptions([...item.options, o]); setAdding(false); }}
        />
      ) : item.options.length < 3 ? (
        <Button variant="soft" onClick={() => setAdding(true)}>+ Tambah opsi</Button>
      ) : null}
    </Section>
  );
}

function OptionForm({ onSave, onCancel }: { onSave: (o: ItemOption) => void; onCancel: () => void }) {
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-ink/20 p-3">
      <input id="opt-label" autoFocus className={inputCls} placeholder="Nama / brand" value={label} onChange={(e) => setLabel(e.target.value)} />
      <input id="opt-url" className={inputCls} placeholder="Link belanja (opsional)" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} />
      <MoneyInput id="opt-price" value={price} onChange={setPrice} placeholder="Harga / pcs" />
      <input id="opt-notes" className={inputCls} placeholder="Catatan (mis. PO 7 hari)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex justify-end gap-2">
        <Button onClick={onCancel}>Batal</Button>
        <Button variant="primary" disabled={!label.trim()} onClick={() => onSave({ id: nextId(), label: label.trim(), url: url.trim(), unitPrice: price, notes: notes.trim(), isChosen: false })}>
          Simpan opsi
        </Button>
      </div>
    </div>
  );
}

// ---------- Pembelian ----------

const P_STATUS: { value: PurchaseStatus; label: string }[] = [
  { value: "dibeli", label: "🚚 Dibeli" },
  { value: "diterima", label: "📥 Diterima" },
  { value: "dibatalkan", label: "↩️ Batal" },
];

function Purchases({ s, item }: { s: SeserahanState; item: SeserahanItem }) {
  const [adding, setAdding] = useState(false);
  const remaining = Math.max(item.qty - qtyBought(item), 0);
  const blocked = needsOptionChoice(item);

  return (
    <Section title="Pembelian" aside={`${qtyBought(item)} dibeli · ${qtyReceived(item)} diterima`}>
      {item.purchases.length === 0 && !adding && (
        <p className="text-sm text-ink-soft">Belum ada yang dibeli. Beli bertahap juga bisa, catat satu-satu.</p>
      )}
      <ul className="flex flex-col gap-2">
        {item.purchases.map((p) => (
          <li key={p.id} className={`flex flex-col gap-2 rounded-2xl bg-white p-3 ${p.status === "dibatalkan" ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between gap-2 text-sm">
              <div className="min-w-0">
                <p className={`font-medium tabular-nums ${p.status === "dibatalkan" ? "line-through" : ""}`}>{p.qty} pcs · {rp(p.totalPrice)}</p>
                <p className="truncate text-xs text-ink-soft">
                  {formatDate(p.purchasedAt)}
                  {p.optionId && ` · ${item.options.find((o) => o.id === p.optionId)?.label ?? ""}`}
                  {p.store && ` · ${p.store}`}
                  {p.buyerPic && ` · oleh ${p.buyerPic}`}
                </p>
              </div>
              <button type="button" className="text-xs text-ink-soft hover:text-rose-700" onClick={() => dispatch({ type: "removePurchase", itemId: item.id, purchaseId: p.id })}>
                Hapus
              </button>
            </div>
            <Segmented
              label="Status pembelian"
              value={p.status}
              onChange={(status) => {
                dispatch({ type: "setPurchaseStatus", itemId: item.id, purchaseId: p.id, status });
                if (status === "diterima") toast("Paket sampai 📦");
              }}
              options={P_STATUS}
            />
          </li>
        ))}
      </ul>

      {adding ? (
        <PurchaseForm s={s} item={item} remaining={remaining} onDone={() => setAdding(false)} />
      ) : remaining > 0 ? (
        blocked ? (
          <p className="rounded-2xl bg-butter px-3 py-2 text-sm">Pilih salah satu opsi produk dulu ya, baru bisa dicatat belinya.</p>
        ) : (
          <div className="flex flex-wrap gap-2 [&>button]:whitespace-nowrap">
            <Button variant="primary" onClick={() => { dispatch({ type: "buyRemaining", itemId: item.id, received: false }); toast("Checkout! 🛍️"); }}>
              🛍️ {remaining < item.qty ? `Beli sisa ${remaining}` : "Udah beli"}
            </Button>
            <Button onClick={() => { dispatch({ type: "buyRemaining", itemId: item.id, received: true }); toast("Beli langsung, udah di tangan 🙌"); }}>
              🏬 Beli di toko
            </Button>
            <Button variant="soft" onClick={() => setAdding(true)}>✍️ Catat detail</Button>
          </div>
        )
      ) : (
        <Button variant="soft" onClick={() => setAdding(true)}>+ Catat pembelian lain</Button>
      )}
      {remaining > 0 && !blocked && (
        <p className="text-xs text-ink-soft">Tombol cepat pakai harga {rp(unitPlan(item))}/pcs. Pakai &quot;Catat detail&quot; untuk harga asli, ongkir, toko, atau beli sebagian.</p>
      )}
    </Section>
  );
}

function PurchaseForm({ s, item, remaining, onDone }: { s: SeserahanState; item: SeserahanItem; remaining: number; onDone: () => void }) {
  const chosen = item.options.find((o) => o.isChosen);
  const [qty, setQty] = useState(Math.max(remaining, 1));
  const [optionId, setOptionId] = useState<string>(chosen?.id ?? item.options[0]?.id ?? "");
  const unit = item.options.find((o) => o.id === optionId)?.unitPrice ?? item.estUnitPrice ?? 0;
  const [price, setPrice] = useState<number | null>(null);
  const [store, setStore] = useState("");
  const [pic, setPic] = useState("");
  const [date, setDate] = useState(todayISO());
  const [received, setReceived] = useState(false);
  const total = price ?? unit * qty;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-ink/20 p-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Qty"><Stepper value={qty} onChange={setQty} /></Field>
        <Field label="Total bayar" hint="termasuk ongkir">
          <MoneyInput id="p-price" value={price} onChange={setPrice} placeholder={(unit * qty).toLocaleString("id-ID")} />
        </Field>
      </div>
      {item.options.length > 0 && (
        <Field label="Produk yang dibeli">
          <select id="p-opt" className={inputCls} value={optionId} onChange={(e) => setOptionId(e.target.value)}>
            {item.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </Field>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tanggal"><input id="p-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Dibeli oleh">
          <select id="p-pic" className={inputCls} value={pic} onChange={(e) => setPic(e.target.value)}>
            <option value="">—</option>
            {s.pics.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Toko / link"><input id="p-store" className={inputCls} placeholder="mis. Toko X, Shopee" value={store} onChange={(e) => setStore(e.target.value)} /></Field>
      <Toggle checked={received} onChange={setReceived} label="Barang sudah di tangan" />
      <div className="flex justify-end gap-2">
        <Button onClick={onDone}>Batal</Button>
        <Button
          variant="primary"
          onClick={() => {
            dispatch({
              type: "addPurchase",
              itemId: item.id,
              purchase: { qty, totalPrice: total, purchasedAt: date, optionId: optionId || null, store: store.trim(), buyerPic: pic || null, status: received ? "diterima" : "dibeli" },
            });
            toast(qty < remaining ? `Sebagian kebeli, sisa ${remaining - qty} lagi 💪` : "Tercatat! 🛍️");
            onDone();
          }}
        >
          Simpan · {rp(total)}
        </Button>
      </div>
    </div>
  );
}
