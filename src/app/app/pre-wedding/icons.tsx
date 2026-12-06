import {
  IconBuildingMosque,
  IconCamera,
  IconDroplet,
  IconGlass,
  IconHandStop,
  IconHeartHandshake,
  IconToolsKitchen2,
  IconBrush,
  type Icon,
} from "@tabler/icons-react";

// Ikon pengganti emoji. Data contoh (data.ts) tetap menyimpan emoji, tapi tampilan memakai ikon ini.
export const EVENT_ICON: Record<string, Icon> = {
  foto: IconCamera,
  lamaran: IconHeartHandshake,
  pengajian: IconBuildingMosque,
  siraman: IconDroplet,
  akad: IconHandStop,
  resepsi: IconGlass,
};

export const GUIDE_ICON: Record<string, Icon> = {
  fotografer: IconCamera,
  catering: IconToolsKitchen2,
  mua: IconBrush,
};
