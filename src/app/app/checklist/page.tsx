import type { Metadata } from "next";
import { Suspense } from "react";
import ChecklistApp from "./checklist-app";

export const metadata: Metadata = {
  title: "Wedding Checklist",
  description: "Daftar persiapan pernikahan supaya tidak ada yang terlewat.",
};

export default function ChecklistPage() {
  // Suspense: ChecklistApp membaca tanggal hari ini, jadi dirender saat dibuka, bukan saat build.
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Memuat checklist…</p>}>
      <ChecklistApp />
    </Suspense>
  );
}
