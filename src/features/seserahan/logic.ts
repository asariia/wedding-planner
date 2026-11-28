// Logika murni (tanpa React). Rumus mengikuti spec §3–§5.
import type {
  Member,
  SeserahanBox,
  SeserahanEvent,
  SeserahanItem,
} from "./types";

export const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");

/** Rp35.000.000 → "35jt", Rp1.500.000 → "1,5jt", Rp750.000 → "750rb" */
export function rpShort(n: number) {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    return sign + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "jt";
  }
  if (abs >= 1_000) return sign + Math.round(abs / 1_000) + "rb";
  return sign + abs;
}

export function todayISO() {
  const d = new Date();
  return toISO(d);
}

export function toISO(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function formatDate(date: string | null) {
  if (!date) return "Tanggal belum diisi";
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ---------- Item ----------

export function qtyBought(item: SeserahanItem) {
  return item.purchases
    .filter((p) => p.status !== "dibatalkan")
    .reduce((s, p) => s + p.qty, 0);
}

export function qtyReceived(item: SeserahanItem) {
  return item.purchases
    .filter((p) => p.status === "diterima")
    .reduce((s, p) => s + p.qty, 0);
}

export function itemActual(item: SeserahanItem) {
  return item.purchases
    .filter((p) => p.status !== "dibatalkan")
    .reduce((s, p) => s + p.totalPrice, 0);
}

export function chosenOption(item: SeserahanItem) {
  return item.options.find((o) => o.isChosen) ?? null;
}

export function unitPlan(item: SeserahanItem) {
  return chosenOption(item)?.unitPrice ?? item.estUnitPrice ?? 0;
}

export function itemValue(item: SeserahanItem) {
  const remaining = Math.max(item.qty - qtyBought(item), 0);
  return itemActual(item) + remaining * unitPlan(item);
}

export function itemEstimate(item: SeserahanItem) {
  return item.qty * (item.estUnitPrice ?? 0);
}

export function needsOptionChoice(item: SeserahanItem) {
  return item.options.length >= 2 && !chosenOption(item);
}

export type StatusKey = "rencana" | "sebagian" | "dibeli" | "diterima" | "siap";

export interface ItemStatus {
  key: StatusKey;
  label: string;
}

export function itemStatus(item: SeserahanItem, eventHasBoxes: boolean): ItemStatus {
  const bought = qtyBought(item);
  const received = qtyReceived(item);
  if (bought === 0) return { key: "rencana", label: "Rencana" };
  if (bought < item.qty) return { key: "sebagian", label: `Sebagian ${bought}/${item.qty}` };
  if (received < item.qty)
    return { key: "dibeli", label: `Nunggu ${item.qty - received}/${item.qty} sampai` };
  if (!eventHasBoxes) return { key: "siap", label: "Siap" };
  if (item.packed && item.boxId) return { key: "siap", label: "Siap di box" };
  return { key: "diterima", label: "Diterima" };
}

export function canBePacked(item: SeserahanItem) {
  return qtyReceived(item) >= item.qty && item.boxId !== null;
}

export function isVisibleTo(item: SeserahanItem, viewer: Member) {
  return !item.isSurprise || item.createdBy === viewer;
}

// ---------- Rangkaian ----------

export function decorCost(event: SeserahanEvent, boxes: SeserahanBox[]) {
  if (event.decorMode === "paket") return event.decorPackagePrice ?? 0;
  if (event.decorMode === "belum") return 0;
  return boxes.reduce((s, b) => s + (b.decorCost ?? 0), 0);
}

export function decorPaidAmount(event: SeserahanEvent, boxes: SeserahanBox[]) {
  if (event.decorMode === "paket")
    return event.decorPackagePaid ? event.decorPackagePrice ?? 0 : 0;
  if (event.decorMode === "belum") return 0;
  return boxes.filter((b) => b.decorPaid).reduce((s, b) => s + (b.decorCost ?? 0), 0);
}

export type BudgetLevel = "none" | "ok" | "near" | "over";

export interface EventTotals {
  projection: number;
  spent: number;
  decor: number;
  target: number | null;
  remaining: number | null;
  level: BudgetLevel;
  itemsReady: number;
  itemsTotal: number;
  boxesReady: number;
  boxesTotal: number;
}

export function eventTotals(
  event: SeserahanEvent,
  items: SeserahanItem[],
  boxes: SeserahanBox[],
): EventTotals {
  const decor = decorCost(event, boxes);
  const hasBoxes = boxes.length > 0;
  let projection = decor;
  let spent = decorPaidAmount(event, boxes);
  let itemsReady = 0;
  for (const it of items) {
    projection += itemValue(it);
    spent += itemActual(it);
    if (itemStatus(it, hasBoxes).key === "siap") itemsReady++;
  }
  const target = event.targetBudget;
  let level: BudgetLevel = "none";
  if (target) {
    const pct = projection / target;
    level = pct > 1 ? "over" : pct > 0.9 ? "near" : "ok";
  }
  return {
    projection,
    spent,
    decor,
    target,
    remaining: target ? target - projection : null,
    level,
    itemsReady,
    itemsTotal: items.length,
    boxesReady: boxes.filter((b) => b.decorStatus === "siap").length,
    boxesTotal: boxes.length,
  };
}

export interface Warning {
  id: string;
  text: string;
  tone: "warn" | "bad";
}

export function eventWarnings(
  event: SeserahanEvent,
  items: SeserahanItem[],
  boxes: SeserahanBox[],
): Warning[] {
  const h = daysUntil(event.date);
  const out: Warning[] = [];
  const notFull = items.filter((i) => qtyBought(i) < i.qty).length;
  const waiting = items.filter((i) => qtyReceived(i) < qtyBought(i)).length;
  const undecided = items.filter((i) => qtyBought(i) === 0 && needsOptionChoice(i)).length;
  const boxesNotReady = boxes.filter((b) => b.decorStatus !== "siap");
  const noCarrier = boxes.filter((b) => !b.carrierPic).length;

  if (h !== null && h >= 0) {
    if (h <= 14 && notFull)
      out.push({ id: "buy", tone: h <= 7 ? "bad" : "warn", text: `${notFull} item belum lengkap dibeli, sisa ${h} hari` });
    if (h <= 7 && waiting)
      out.push({ id: "ship", tone: "warn", text: `${waiting} item masih nunggu kiriman` });
    if (h <= 3 && boxesNotReady.length)
      out.push({
        id: "box",
        tone: "bad",
        text: `${boxesNotReady.map((b) => b.name).join(", ")} belum siap dibawa`,
      });
    if (h <= 3 && noCarrier)
      out.push({ id: "carrier", tone: "bad", text: `${noCarrier} box belum ada pembawanya` });
  }
  if (undecided)
    out.push({ id: "opt", tone: "warn", text: `${undecided} item belum dipilih produknya` });
  return out;
}

export function nextId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
