// Model data sesuai docs/modules/Spec-Seserahan-Tracker-02.md §9

export type EventType = "lamaran" | "hari_h" | "balasan";
export type Side = "cpw" | "cpp";
export type Member = "bride" | "groom";
export type Payer = "pria" | "wanita" | "bersama";
export type DecorMode = "paket" | "per_box" | "diy" | "belum";
export type DecorStatus = "belum" | "proses" | "siap";
export type Priority = "tinggi" | "sedang" | "rendah";
export type PurchaseStatus = "dibeli" | "diterima" | "dibatalkan";
export type Religion =
  | "islam"
  | "protestan"
  | "katolik"
  | "hindu"
  | "buddha"
  | "konghucu"
  | "tidak_diisi";

export interface SeserahanEvent {
  id: string;
  type: EventType;
  isActive: boolean;
  date: string | null; // YYYY-MM-DD
  payer: Payer;
  targetBudget: number | null;
  decorMode: DecorMode;
  decorVendor: string; // sementara teks, nanti link ke Vendor Hub
  decorPackagePrice: number | null;
  decorPackagePaid: boolean;
}

export interface SeserahanBox {
  id: string;
  eventId: string;
  order: number;
  name: string;
  decorCost: number | null;
  decorPaid: boolean;
  decorStatus: DecorStatus;
  carrierPic: string | null;
  notes: string;
}

export interface ItemOption {
  id: string;
  label: string;
  url: string;
  unitPrice: number | null;
  notes: string;
  isChosen: boolean;
}

export interface Purchase {
  id: string;
  qty: number;
  totalPrice: number;
  purchasedAt: string;
  optionId: string | null;
  store: string;
  buyerPic: string | null;
  status: PurchaseStatus;
}

export interface SeserahanItem {
  id: string;
  eventId: string;
  boxId: string | null;
  category: string;
  name: string;
  qty: number;
  priority: Priority;
  estUnitPrice: number | null;
  packed: boolean;
  isSurprise: boolean;
  createdBy: Member;
  notes: string;
  options: ItemOption[];
  purchases: Purchase[];
}

export interface RecipientProfile {
  side: Side;
  name: string;
  religion: Religion;
  fields: Record<string, string>;
}

export interface SeserahanState {
  version: number;
  setupDone: boolean;
  viewer: Member; // sementara (belum ada auth): siapa yang sedang melihat
  pics: string[]; // nanti dari Pengaturan › PIC
  events: SeserahanEvent[];
  boxes: SeserahanBox[];
  items: SeserahanItem[];
  profiles: Record<Side, RecipientProfile>;
}
