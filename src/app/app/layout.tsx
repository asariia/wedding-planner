"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/app", label: "Home", icon: "🏠" },
  { href: "/app/checklist", label: "Checklist", icon: "✅" },
  { href: "/app/budget", label: "Budget", icon: "💰" },
  { href: "/app/tamu", label: "Tamu", icon: "👥" },
  { href: "/app/lainnya", label: "Lainnya", icon: "⋯" },
];

const SIDEBAR_ITEMS = [
  { href: "/app", label: "Dashboard", icon: "🏠" },
  { href: "/app/checklist", label: "Checklist", icon: "✅" },
  { href: "/app/budget", label: "Budget Planner", icon: "💰" },
  { href: "/app/vendor", label: "Vendor Hub", icon: "🏪" },
  { href: "/app/tamu", label: "Guest List", icon: "👥" },
  { href: "/app/administrasi", label: "Administrasi", icon: "📋" },
  { href: "/app/pre-wedding", label: "Pre-Wedding", icon: "📸" },
  { href: "/app/seserahan", label: "Seserahan", icon: "🎁" },
  { href: "/app/self-care", label: "Self-care", icon: "💆" },
  { href: "/app/hari-h", label: "Hari H", icon: "💍" },
  { href: "/app/pengaturan", label: "Pengaturan", icon: "⚙️" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full min-h-screen bg-background">
      {/* Sidebar - desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-card">
        <div className="px-6 py-5 border-b border-border">
          <h1 className="font-serif text-xl text-ink">💍 Wedding Planner</h1>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-colors ${
                  isActive
                    ? "bg-blush-light text-ink font-medium"
                    : "text-ink-light hover:bg-blush-light/50 hover:text-ink"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-0">
        {children}
      </main>

      {/* Bottom nav - mobile */}
      <nav className="fixed bottom-0 inset-x-0 lg:hidden bg-card border-t border-border z-50">
        <div className="flex justify-around items-center h-16">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/app" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 min-w-[56px] ${
                  isActive ? "text-ink" : "text-ink-lighter"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
