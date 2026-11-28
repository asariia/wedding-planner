"use client";

import { dispatch } from "../store";
import { isVisibleTo, itemStatus } from "../logic";
import { DECOR_STATUS_LABEL } from "../constants";
import type { Member, SeserahanBox, SeserahanEvent, SeserahanItem } from "../types";
import { Button, toast } from "./ui";

const DECOR_STYLE = {
  belum: "bg-ink/5 text-ink-soft",
  proses: "bg-butter",
  siap: "bg-sage",
} as const;

export function BoxBoard({
  event, boxes, items, viewer, onOpenBox, onOpenItem,
}: {
  event: SeserahanEvent;
  boxes: SeserahanBox[];
  items: SeserahanItem[];
  viewer: Member;
  onOpenBox: (id: string) => void;
  onOpenItem: (id: string) => void;
}) {
  const loose = items.filter((i) => !i.boxId);

  if (!boxes.length) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center">
        <p className="text-4xl">📦</p>
        <p className="mt-2 font-serif text-2xl">Rangkaian ini belum pakai box</p>
        <p className="mt-1 text-sm text-ink-soft">Item langsung dianggap &quot;Siap&quot; begitu diterima. Mau pakai box?</p>
        <Button variant="primary" className="mt-4" onClick={() => dispatch({ type: "addBox", eventId: event.id })}>+ Tambah box pertama</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => dispatch({ type: "addBox", eventId: event.id })}>+ Box</Button>
        {loose.length > 0 && (
          <Button
            variant="soft"
            onClick={() => {
              dispatch({ type: "autoAssign", eventId: event.id });
              toast(`${loose.length} item dibagi ke box per kategori ✨`);
            }}
          >
            🪄 Bagi otomatis per kategori
          </Button>
        )}
        <span className="text-xs text-ink-soft">{boxes.length} box · biasanya ganjil (5, 7, 9, 11)</span>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {boxes.map((b) => {
          const inside = items.filter((i) => i.boxId === b.id);
          const ready = inside.filter((i) => itemStatus(i, true).key === "siap").length;
          const pct = inside.length ? (ready / inside.length) * 100 : 0;
          return (
            <li key={b.id}>
              <article className={`flex h-full flex-col gap-3 rounded-3xl border bg-white p-4 transition ${b.decorStatus === "siap" ? "border-ink shadow-[3px_3px_0_0_var(--color-ink)]" : "border-ink/5"}`}>
                <button type="button" onClick={() => onOpenBox(b.id)} className="flex items-start justify-between gap-2 text-left">
                  <span>
                    <span className="block font-serif text-2xl leading-none">{b.name}</span>
                    <span className="mt-1 block text-xs text-ink-soft">
                      {inside.length ? `${ready}/${inside.length} item siap` : "Kosong"}
                    </span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DECOR_STYLE[b.decorStatus]}`}>
                    {DECOR_STATUS_LABEL[b.decorStatus]}
                  </span>
                </button>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink/5" aria-hidden>
                  <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${pct}%` }} />
                </div>
                {inside.length ? (
                  <ul className="flex flex-col gap-1 text-sm">
                    {inside.map((it) => {
                      const st = itemStatus(it, true).key;
                      const show = isVisibleTo(it, viewer);
                      return (
                        <li key={it.id}>
                          <button
                            type="button"
                            disabled={!show}
                            onClick={() => onOpenItem(it.id)}
                            className="flex w-full items-center gap-2 rounded-lg px-1 py-0.5 text-left hover:bg-ink/5 disabled:hover:bg-transparent"
                          >
                            <span aria-hidden>{st === "siap" ? "✅" : st === "diterima" ? "📥" : st === "dibeli" ? "🚚" : "🛒"}</span>
                            <span className="truncate">{show ? it.name : "🎁 Item kejutan"}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="rounded-2xl border border-dashed border-ink/15 p-3 text-center text-xs text-ink-soft">Belum ada isi</p>
                )}
                <button
                  type="button"
                  onClick={() => onOpenBox(b.id)}
                  className={`mt-auto rounded-2xl px-3 py-2 text-left text-xs ${b.carrierPic ? "bg-sage/50" : "bg-blush/50"}`}
                >
                  {b.carrierPic ? `🚗 Dibawa ${b.carrierPic}` : "🙋 Belum ada pembawa"}
                </button>
              </article>
            </li>
          );
        })}
      </ul>

      {loose.length > 0 && (
        <section className="rounded-3xl border border-dashed border-ink/20 p-4">
          <h3 className="font-serif text-xl">Belum masuk box <span className="text-ink-soft">· {loose.length}</span></h3>
          <ul className="mt-3 flex flex-col gap-2">
            {loose.map((it) => {
              const show = isVisibleTo(it, viewer);
              return (
                <li key={it.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2">
                  <span className="min-w-0 truncate text-sm">{show ? it.name : "🎁 Item kejutan"}</span>
                  <label className="sr-only" htmlFor={`assign-${it.id}`}>Masukkan {show ? it.name : "item"} ke box</label>
                  <select
                    id={`assign-${it.id}`}
                    disabled={!show}
                    value=""
                    onChange={(e) => {
                      dispatch({ type: "updateItem", id: it.id, patch: { boxId: e.target.value } });
                      toast(`Masuk ${boxes.find((b) => b.id === e.target.value)?.name} 📦`);
                    }}
                    className="h-9 rounded-full border border-ink/10 bg-cream px-3 text-sm"
                  >
                    <option value="" disabled>Taruh di…</option>
                    {boxes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
