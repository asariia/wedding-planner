import {
  IconBuildingStore,
  IconCalendarHeart,
  IconCamera,
  IconChecklist,
  IconFileText,
  IconGift,
  IconLayoutDashboard,
  IconSettings,
  IconSparkles,
  IconUsers,
  IconWallet,
  type Icon,
} from "@tabler/icons-react";

export type NavItem = { href: string; label: string; short: string; icon: Icon; soon?: boolean };

// `soon` = modul belum dibuat; tampil di menu tapi belum bisa dibuka.
export const NAV_ITEMS: NavItem[] = [
  { href: "/app", label: "Dashboard", short: "Home", icon: IconLayoutDashboard },
  { href: "/app/checklist", label: "Checklist", short: "Checklist", icon: IconChecklist },
  { href: "/app/budget", label: "Budget", short: "Budget", icon: IconWallet },
  { href: "/app/administrasi", label: "Administrasi", short: "Admin", icon: IconFileText },
  { href: "/app/pre-wedding", label: "Pre-Wedding", short: "Prewed", icon: IconCamera },
  { href: "/app/seserahan", label: "Seserahan", short: "Seserahan", icon: IconGift },
  { href: "/app/vendor", label: "Vendor", short: "Vendor", icon: IconBuildingStore, soon: true },
  { href: "/app/tamu", label: "Tamu", short: "Tamu", icon: IconUsers, soon: true },
  { href: "/app/self-care", label: "Self-care", short: "Self-care", icon: IconSparkles, soon: true },
  { href: "/app/hari-h", label: "Hari H", short: "Hari H", icon: IconCalendarHeart, soon: true },
  { href: "/app/pengaturan", label: "Pengaturan", short: "Setting", icon: IconSettings, soon: true },
];

// Bottom nav HP: 4 modul utama + tombol "Lainnya".
export const MOBILE_ITEMS = ["/app", "/app/checklist", "/app/budget", "/app/seserahan"].map(
  (href) => NAV_ITEMS.find((i) => i.href === href)!,
);

export const isActive = (pathname: string, href: string) =>
  href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(href + "/");
