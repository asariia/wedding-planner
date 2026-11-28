import { Suspense } from "react";

// Budget memakai tanggal hari ini (urgensi pembayaran), jadi dirender saat request, bukan saat build.
export default function BudgetLayout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
