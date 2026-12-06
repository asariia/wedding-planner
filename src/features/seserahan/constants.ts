import {
  IconApple,
  IconBath,
  IconBrush,
  IconCake,
  IconClock,
  IconDiamond,
  IconDroplet,
  IconFlower,
  IconGift,
  IconHanger,
  IconMoon,
  IconShirt,
  IconShoppingBag,
  IconSparkles,
  type Icon,
} from "@tabler/icons-react";
import type {
  DecorMode,
  DecorStatus,
  EventType,
  Payer,
  Priority,
  Religion,
  Side,
} from "./types";

export const EVENT_META: Record<
  EventType,
  { label: string; short: string; icon: Icon; from: string; to: string; side: Side; payer: Payer; color: string }
> = {
  lamaran: { label: "Seserahan Lamaran", short: "Lamaran", icon: IconFlower, from: "Pihak pria", to: "wanita", side: "cpw", payer: "pria", color: "beige" },
  hari_h: { label: "Seserahan Hari H", short: "Hari H", icon: IconDiamond, from: "Pihak pria", to: "wanita", side: "cpw", payer: "pria", color: "rosy" },
  balasan: { label: "Balasan Seserahan", short: "Balasan", icon: IconGift, from: "Pihak wanita", to: "pria", side: "cpp", payer: "wanita", color: "midnight" },
};

export const EVENT_ORDER: EventType[] = ["lamaran", "hari_h", "balasan"];

export const CATEGORIES: Record<EventType, string[]> = {
  hari_h: ["Prayer Set", "Make Up", "Skincare", "Body & Hair Care", "Clothes", "Accessories", "Underwear", "Lainnya"],
  lamaran: ["Kue & Makanan", "Buah", "Hantaran Barang", "Lainnya"],
  balasan: ["Kue & Makanan", "Pakaian", "Perlengkapan Pribadi", "Prayer Set", "Lainnya"],
};

export const CATEGORY_ICON: Record<string, Icon> = {
  "Prayer Set": IconMoon,
  "Make Up": IconBrush,
  Skincare: IconDroplet,
  "Body & Hair Care": IconBath,
  Clothes: IconHanger,
  Accessories: IconShoppingBag,
  Underwear: IconShirt,
  "Kue & Makanan": IconCake,
  Buah: IconApple,
  "Hantaran Barang": IconGift,
  Pakaian: IconShirt,
  "Perlengkapan Pribadi": IconClock,
  Lainnya: IconSparkles,
};

export const PAYER_LABEL: Record<Payer, string> = {
  pria: "Pihak Pria",
  wanita: "Pihak Wanita",
  bersama: "Bersama",
};

export const DECOR_MODE_LABEL: Record<DecorMode, string> = {
  paket: "Paket vendor",
  per_box: "Per box",
  diy: "DIY",
  belum: "Belum tahu",
};

export const DECOR_STATUS_LABEL: Record<DecorStatus, string> = {
  belum: "Belum dihias",
  proses: "Lagi dihias",
  siap: "Siap dibawa",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  tinggi: "Tinggi",
  sedang: "Sedang",
  rendah: "Rendah",
};

export const RELIGION_LABEL: Record<Religion, string> = {
  islam: "Islam",
  protestan: "Kristen Protestan",
  katolik: "Katolik",
  hindu: "Hindu",
  buddha: "Buddha",
  konghucu: "Konghucu",
  tidak_diisi: "Tidak ingin mengisi",
};

export const SIDE_LABEL: Record<Side, string> = { cpw: "CPW", cpp: "CPP" };

/** Warna Mantine per status item. */
export const STATUS_COLOR: Record<string, string> = {
  rencana: "gray",
  sebagian: "rosy",
  dibeli: "beige",
  diterima: "midnight",
  siap: "moss",
};

export const PROFILE_GROUPS: { title: string; fields: { key: string; label: string; placeholder: string }[] }[] = [
  {
    title: "Ukuran pakaian",
    fields: [
      { key: "top", label: "Atasan", placeholder: "M / 38" },
      { key: "bottom", label: "Bawahan", placeholder: "28 / M" },
      { key: "dress", label: "Dress / gamis", placeholder: "M, panjang 140cm" },
      { key: "underwear", label: "Pakaian dalam", placeholder: "34B / M" },
    ],
  },
  {
    title: "Ukuran lain",
    fields: [
      { key: "shoe", label: "Sepatu (EU)", placeholder: "38" },
      { key: "sandal", label: "Sandal", placeholder: "38" },
      { key: "ring", label: "Cincin", placeholder: "12" },
      { key: "wrist", label: "Lingkar pergelangan", placeholder: "15 cm" },
    ],
  },
  {
    title: "Kulit & make up",
    fields: [
      { key: "skinType", label: "Jenis kulit", placeholder: "Kombinasi, sensitif" },
      { key: "undertone", label: "Undertone", placeholder: "Warm / cool / neutral" },
      { key: "shade", label: "Shade", placeholder: "Cushion 21N" },
      { key: "avoid", label: "Alergi / dihindari", placeholder: "Alkohol, fragrance" },
    ],
  },
  {
    title: "Selera",
    fields: [
      { key: "favColors", label: "Warna favorit", placeholder: "Sage, cream" },
      { key: "avoidColors", label: "Warna dihindari", placeholder: "Neon" },
      { key: "favBrands", label: "Brand favorit", placeholder: "…" },
      { key: "scent", label: "Aroma parfum", placeholder: "Floral, vanilla" },
    ],
  },
];
