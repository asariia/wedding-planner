"use client";

// Store sementara: state di client + localStorage.
// Backend belum diputuskan (SPEC §12) — ganti implementasi di file ini saja, komponen tidak perlu berubah.
import { useSyncExternalStore } from "react";
import { canBePacked, nextId, qtyBought, todayISO, toISO } from "./logic";
import { EVENT_META, EVENT_ORDER } from "./constants";
import { templateFor } from "./templates";
import type {
  DecorMode,
  EventType,
  ItemOption,
  Member,
  Purchase,
  PurchaseStatus,
  RecipientProfile,
  Religion,
  SeserahanBox,
  SeserahanEvent,
  SeserahanItem,
  SeserahanState,
  Side,
} from "./types";

const KEY = "wp.seserahan.v1";
const VERSION = 1;

// ---------- builders ----------

export interface SetupInput {
  events: {
    type: EventType;
    date: string | null;
    targetBudget: number | null;
    boxCount: number;
    decorMode: DecorMode;
    templateNames: string[]; // nama item template yang dicentang
  }[];
  religion: Record<Side, Religion>;
  names: Record<Side, string>;
}

function makeBoxes(eventId: string, count: number): SeserahanBox[] {
  return Array.from({ length: count }, (_, i) => ({
    id: nextId(),
    eventId,
    order: i + 1,
    name: `Box ${i + 1}`,
    decorCost: null,
    decorPaid: false,
    decorStatus: "belum",
    carrierPic: null,
    notes: "",
  }));
}

function emptyProfile(side: Side, name: string, religion: Religion): RecipientProfile {
  return { side, name, religion, fields: {} };
}

export function buildFromSetup(input: SetupInput, prev?: SeserahanState): SeserahanState {
  const events: SeserahanEvent[] = [];
  const boxes: SeserahanBox[] = [];
  const items: SeserahanItem[] = [];

  for (const type of EVENT_ORDER) {
    const cfg = input.events.find((e) => e.type === type);
    const id = nextId();
    events.push({
      id,
      type,
      isActive: !!cfg,
      date: cfg?.date ?? null,
      payer: EVENT_META[type].payer,
      targetBudget: cfg?.targetBudget ?? null,
      decorMode: cfg?.decorMode ?? "belum",
      decorVendor: "",
      decorPackagePrice: null,
      decorPackagePaid: false,
    });
    if (!cfg) continue;
    boxes.push(...makeBoxes(id, cfg.boxCount));
    const tpl = templateFor(type, input.religion.cpw, input.religion.cpp);
    for (const t of tpl) {
      if (!cfg.templateNames.includes(t.category + "|" + t.name)) continue;
      items.push(newItem(id, { category: t.category, name: t.name, qty: t.qty, estUnitPrice: t.est }, "bride"));
    }
  }

  return {
    version: VERSION,
    setupDone: true,
    viewer: prev?.viewer ?? "bride",
    pics: prev?.pics ?? DEFAULT_PICS,
    events,
    boxes,
    items,
    profiles: {
      cpw: { ...(prev?.profiles.cpw ?? emptyProfile("cpw", "", "tidak_diisi")), name: input.names.cpw, religion: input.religion.cpw },
      cpp: { ...(prev?.profiles.cpp ?? emptyProfile("cpp", "", "tidak_diisi")), name: input.names.cpp, religion: input.religion.cpp },
    },
  };
}

export function newItem(
  eventId: string,
  p: Partial<SeserahanItem> & Pick<SeserahanItem, "category" | "name">,
  createdBy: Member,
): SeserahanItem {
  return {
    id: nextId(),
    eventId,
    boxId: null,
    qty: 1,
    priority: "sedang",
    estUnitPrice: null,
    packed: false,
    isSurprise: false,
    createdBy,
    notes: "",
    options: [],
    purchases: [],
    ...p,
  };
}

const DEFAULT_PICS = ["Mama", "Papa", "Om Budi", "Tante Sari", "Kak Rina", "Dimas"];

function plusDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISO(d);
}

function emptyState(): SeserahanState {
  return {
    version: VERSION,
    setupDone: false,
    viewer: "bride",
    pics: DEFAULT_PICS,
    events: [],
    boxes: [],
    items: [],
    profiles: {
      cpw: emptyProfile("cpw", "", "tidak_diisi"),
      cpp: emptyProfile("cpp", "", "tidak_diisi"),
    },
  };
}

/** Data contoh supaya UI bisa langsung dicoba. */
export function demoState(): SeserahanState {
  const all = (t: EventType) =>
    templateFor(t, "katolik", "islam").map((x) => x.category + "|" + x.name);
  const s = buildFromSetup({
    events: [
      { type: "lamaran", date: plusDays(-21), targetBudget: 2_000_000, boxCount: 3, decorMode: "diy", templateNames: all("lamaran") },
      { type: "hari_h", date: plusDays(10), targetBudget: 12_000_000, boxCount: 7, decorMode: "paket", templateNames: all("hari_h") },
      { type: "balasan", date: plusDays(10), targetBudget: 4_000_000, boxCount: 5, decorMode: "belum", templateNames: all("balasan") },
    ],
    religion: { cpw: "katolik", cpp: "islam" },
    names: { cpw: "Nadia", cpp: "Raka" },
  });
  s.profiles.cpw.fields = { top: "M", shoe: "38", underwear: "34B / M", shade: "Cushion 21N", favColors: "Sage, cream", skinType: "Kombinasi" };
  s.profiles.cpp.fields = { top: "L", shoe: "42", favColors: "Navy" };

  const ev = (t: EventType) => s.events.find((e) => e.type === t)!;
  const boxesOf = (t: EventType) => s.boxes.filter((b) => b.eventId === ev(t).id);
  const item = (t: EventType, name: string) => s.items.find((i) => i.eventId === ev(t).id && i.name === name)!;
  const buy = (it: SeserahanItem, qty: number, price: number, status: PurchaseStatus, daysAgo = 5) =>
    it.purchases.push({ id: nextId(), qty, totalPrice: price, purchasedAt: plusDays(-daysAgo), optionId: null, store: "", buyerPic: null, status });

  // Lamaran: semua beres
  const lb = boxesOf("lamaran");
  s.items.filter((i) => i.eventId === ev("lamaran").id).forEach((it, idx) => {
    buy(it, it.qty, (it.estUnitPrice ?? 0) * it.qty, "diterima", 25);
    it.boxId = lb[idx % lb.length].id;
    it.packed = true;
  });
  lb.forEach((b) => { b.decorStatus = "siap"; b.decorCost = 60_000; b.decorPaid = true; b.carrierPic = "Om Budi"; });

  // Hari H: campur
  const hb = boxesOf("hari_h");
  const h = ev("hari_h");
  h.decorVendor = "Hantaran by Laras";
  h.decorPackagePrice = 1_800_000;
  const assign = (name: string, box: number) => { item("hari_h", name).boxId = hb[box].id; };
  assign("Alkitab", 0); assign("Rosario", 0);
  assign("Make up set", 1); assign("Kuas & spons", 1); assign("Skincare set", 1);
  assign("Dress / gamis", 2); assign("Kain batik / songket", 2);
  assign("Tas", 3); assign("Dompet", 3); assign("Jam tangan", 3);
  assign("Set pakaian dalam", 4);

  buy(item("hari_h", "Alkitab"), 1, 230_000, "diterima"); item("hari_h", "Alkitab").packed = true;
  buy(item("hari_h", "Rosario"), 1, 95_000, "diterima"); item("hari_h", "Rosario").packed = true;
  buy(item("hari_h", "Make up set"), 1, 1_120_000, "diterima");
  buy(item("hari_h", "Dress / gamis"), 1, 850_000, "dibeli", 2);
  buy(item("hari_h", "Tas"), 1, 950_000, "diterima"); item("hari_h", "Tas").packed = true;
  buy(item("hari_h", "Set pakaian dalam"), 2, 260_000, "diterima");
  const jam = item("hari_h", "Jam tangan");
  jam.isSurprise = true; jam.createdBy = "groom";
  buy(jam, 1, 1_250_000, "diterima"); jam.packed = true;
  const skin = item("hari_h", "Skincare set");
  skin.priority = "tinggi";
  skin.options = [
    { id: nextId(), label: "Set hydrating 5 step", url: "https://example.com", unitPrice: 780_000, notes: "Cocok kulit kombinasi", isChosen: false },
    { id: nextId(), label: "Set brightening", url: "https://example.com", unitPrice: 920_000, notes: "Ada niacinamide", isChosen: false },
    { id: nextId(), label: "Set travel size", url: "", unitPrice: 450_000, notes: "Lucu tapi kecil", isChosen: false },
  ];
  item("hari_h", "Sepatu").options = [
    { id: nextId(), label: "Flat shoes cream", url: "https://example.com", unitPrice: 550_000, notes: "Size 38 ada", isChosen: true },
  ];
  hb[0].decorStatus = "siap"; hb[0].carrierPic = "Kak Rina";
  hb[3].decorStatus = "proses";

  // Balasan: baru mulai
  buy(item("balasan", "Kemeja / batik"), 1, 425_000, "dibeli", 1);

  s.items.forEach(normalizeItem);
  return s;
}

// ---------- reducer ----------

export type Action =
  | { type: "setViewer"; viewer: Member }
  | { type: "setup"; input: SetupInput }
  | { type: "resetToSetup" }
  | { type: "loadDemo" }
  | { type: "updateEvent"; id: string; patch: Partial<SeserahanEvent> }
  | { type: "addBox"; eventId: string }
  | { type: "updateBox"; id: string; patch: Partial<SeserahanBox> }
  | { type: "removeBox"; id: string }
  | { type: "autoAssign"; eventId: string }
  | { type: "saveItem"; item: SeserahanItem }
  | { type: "removeItem"; id: string }
  | { type: "updateItem"; id: string; patch: Partial<SeserahanItem> }
  | { type: "addPurchase"; itemId: string; purchase: Omit<Purchase, "id"> }
  | { type: "setPurchaseStatus"; itemId: string; purchaseId: string; status: PurchaseStatus }
  | { type: "removePurchase"; itemId: string; purchaseId: string }
  | { type: "buyRemaining"; itemId: string; received: boolean }
  | { type: "receiveAll"; itemId: string }
  | { type: "togglePacked"; itemId: string }
  | { type: "updateProfile"; side: Side; patch: Partial<RecipientProfile> };

function normalizeItem(it: SeserahanItem) {
  if (it.packed && !canBePacked(it)) it.packed = false;
  return it;
}

function mapItem(s: SeserahanState, id: string, fn: (it: SeserahanItem) => SeserahanItem): SeserahanState {
  return { ...s, items: s.items.map((it) => (it.id === id ? normalizeItem(fn({ ...it })) : it)) };
}

function chooseOption(options: ItemOption[], optionId: string | null) {
  if (!optionId) return options;
  return options.map((o) => ({ ...o, isChosen: o.id === optionId }));
}

export function reducer(s: SeserahanState, a: Action): SeserahanState {
  switch (a.type) {
    case "setViewer":
      return { ...s, viewer: a.viewer };
    case "setup":
      return buildFromSetup(a.input, s);
    case "resetToSetup":
      return { ...emptyState(), viewer: s.viewer, pics: s.pics, profiles: s.profiles };
    case "loadDemo":
      return demoState();
    case "updateEvent":
      return { ...s, events: s.events.map((e) => (e.id === a.id ? { ...e, ...a.patch } : e)) };
    case "addBox": {
      const mine = s.boxes.filter((b) => b.eventId === a.eventId);
      const order = mine.reduce((m, b) => Math.max(m, b.order), 0) + 1;
      return { ...s, boxes: [...s.boxes, { ...makeBoxes(a.eventId, 1)[0], order, name: `Box ${order}` }] };
    }
    case "updateBox":
      return { ...s, boxes: s.boxes.map((b) => (b.id === a.id ? { ...b, ...a.patch } : b)) };
    case "removeBox":
      return {
        ...s,
        boxes: s.boxes.filter((b) => b.id !== a.id),
        items: s.items.map((it) => (it.boxId === a.id ? { ...it, boxId: null, packed: false } : it)),
      };
    case "autoAssign": {
      // Bagi item tanpa box ke box berdasarkan kategori (spec §6.3)
      const boxes = s.boxes.filter((b) => b.eventId === a.eventId).sort((x, y) => x.order - y.order);
      if (!boxes.length) return s;
      const used = new Map<string, number>();
      s.items.filter((i) => i.eventId === a.eventId && i.boxId).forEach((i) => used.set(i.boxId!, (used.get(i.boxId!) ?? 0) + 1));
      const catBox = new Map<string, string>();
      s.items.filter((i) => i.eventId === a.eventId && i.boxId).forEach((i) => { if (!catBox.has(i.category)) catBox.set(i.category, i.boxId!); });
      const emptiest = () => boxes.reduce((best, b) => ((used.get(b.id) ?? 0) < (used.get(best.id) ?? 0) ? b : best), boxes[0]);
      const items = s.items.map((it) => {
        if (it.eventId !== a.eventId || it.boxId) return it;
        let boxId = catBox.get(it.category);
        if (!boxId) {
          boxId = emptiest().id;
          catBox.set(it.category, boxId);
        }
        used.set(boxId, (used.get(boxId) ?? 0) + 1);
        return { ...it, boxId };
      });
      return { ...s, items };
    }
    case "saveItem": {
      const exists = s.items.some((i) => i.id === a.item.id);
      const item = normalizeItem({ ...a.item });
      return { ...s, items: exists ? s.items.map((i) => (i.id === item.id ? item : i)) : [...s.items, item] };
    }
    case "removeItem":
      return { ...s, items: s.items.filter((i) => i.id !== a.id) };
    case "updateItem":
      return mapItem(s, a.id, (it) => ({ ...it, ...a.patch }));
    case "addPurchase":
      return mapItem(s, a.itemId, (it) => ({
        ...it,
        options: chooseOption(it.options, a.purchase.optionId),
        purchases: [...it.purchases, { ...a.purchase, id: nextId() }],
      }));
    case "setPurchaseStatus":
      return mapItem(s, a.itemId, (it) => ({
        ...it,
        purchases: it.purchases.map((p) => (p.id === a.purchaseId ? { ...p, status: a.status } : p)),
      }));
    case "removePurchase":
      return mapItem(s, a.itemId, (it) => ({ ...it, purchases: it.purchases.filter((p) => p.id !== a.purchaseId) }));
    case "buyRemaining":
      return mapItem(s, a.itemId, (it) => {
        const remaining = Math.max(it.qty - qtyBought(it), 0);
        if (!remaining) return it;
        const opt = it.options.find((o) => o.isChosen) ?? null;
        const unit = opt?.unitPrice ?? it.estUnitPrice ?? 0;
        return {
          ...it,
          purchases: [
            ...it.purchases,
            {
              id: nextId(),
              qty: remaining,
              totalPrice: unit * remaining,
              purchasedAt: todayISO(),
              optionId: opt?.id ?? null,
              store: "",
              buyerPic: null,
              status: a.received ? "diterima" : "dibeli",
            },
          ],
        };
      });
    case "receiveAll":
      return mapItem(s, a.itemId, (it) => ({
        ...it,
        purchases: it.purchases.map((p) => (p.status === "dibeli" ? { ...p, status: "diterima" } : p)),
      }));
    case "togglePacked":
      return mapItem(s, a.itemId, (it) => ({ ...it, packed: !it.packed }));
    case "updateProfile":
      return { ...s, profiles: { ...s.profiles, [a.side]: { ...s.profiles[a.side], ...a.patch } } };
  }
}

// ---------- external store ----------

let state: SeserahanState | null = null;
const listeners = new Set<() => void>();
const SERVER_SNAPSHOT = emptyState();

function load(): SeserahanState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as SeserahanState) : null;
    state = parsed && parsed.version === VERSION ? parsed : demoState();
  } catch {
    state = demoState();
  }
  return state;
}

export function dispatch(a: Action) {
  state = reducer(load(), a);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage penuh / diblokir: state tetap jalan di memori
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSeserahan() {
  return useSyncExternalStore(subscribe, load, () => SERVER_SNAPSHOT);
}

/** true setelah hydrate di client (server snapshot selalu setupDone=false + kosong). */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
