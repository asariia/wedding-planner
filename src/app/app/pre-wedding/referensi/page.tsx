import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "../data";

export const metadata: Metadata = {
  title: "Referensi Pre-Wedding",
  description: "Panduan singkat memilih vendor: apa yang disiapkan, dihindari, dan ditanyakan.",
};

export default function ReferensiPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6">
      <Link href="/app/pre-wedding" className="inline-flex min-h-11 items-center text-sm text-ink-light">
        ← Pre-Wedding Checklist
      </Link>
      <h1 className="font-serif text-3xl">Referensi</h1>
      <p className="mb-4 mt-1.5 text-sm text-ink-light">
        Panduan singkat: apa yang dibutuhkan, apa yang dihindari, dan apa yang perlu ditanyakan saat memilih vendor.
      </p>
      <p className="mb-4 rounded-xl bg-butter-light px-3 py-2 text-xs text-ink-light">
        Isi panduan masih contoh dan belum diverifikasi tim.
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/app/pre-wedding/referensi/${g.slug}`}
            className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card p-3.5 hover:bg-blush-light/40"
          >
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-blush text-xl">
              {g.emoji}
            </span>
            <span>
              <b className="block">{g.title}</b>
              <span className="text-xs text-ink-light">
                {g.minutes} menit baca · {g.ask.length} pertanyaan
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
