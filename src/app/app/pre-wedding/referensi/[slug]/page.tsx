import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "../../data";
import AskList from "./ask-list";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  return { title: guide ? `${guide.title} · Referensi` : "Referensi" };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6">
      <Link href="/app/pre-wedding/referensi" className="inline-flex min-h-11 items-center text-sm text-ink-light">
        ← Semua referensi
      </Link>
      <h1 className="font-serif text-3xl">{guide.title}</h1>
      <p className="mb-4 mt-1.5 text-sm text-ink-light">{guide.minutes} menit baca · isi contoh, belum diverifikasi tim</p>

      <section className="rounded-2xl border border-border bg-card p-4">
        <h2 className="mb-2 font-serif text-xl">✅ Yang perlu disiapkan</h2>
        <ul className="grid list-disc gap-1.5 pl-5 text-sm">
          {guide.prepare.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-2xl border border-border bg-card p-4">
        <h2 className="mb-2 font-serif text-xl">🚫 Yang perlu dihindari</h2>
        <ul className="grid list-disc gap-1.5 pl-5 text-sm">
          {guide.avoid.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-2xl border border-border bg-card p-4">
        <h2 className="font-serif text-xl">💬 Tanyakan ke vendor</h2>
        <p className="mb-1.5 text-sm text-ink-light">Centang yang sudah kamu tanyakan.</p>
        <AskList items={guide.ask} />
      </section>

      <Link
        href="/app/pre-wedding"
        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blush-deep px-5 text-sm font-medium text-white"
      >
        Kembali ke daftar kebutuhan
      </Link>
    </div>
  );
}
