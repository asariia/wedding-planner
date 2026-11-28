import type { ReactNode } from "react";

export function Features() {
  return (
    <section id="fitur" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <p className="text-sm font-medium tracking-widest text-blush-deep uppercase">Fitur</p>
      <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
        Semua yang ada di spreadsheet, <em>versi yang enak dipakai.</em>
      </h2>

      <div className="mt-12 grid auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-4">
        <Card className="bg-blush md:col-span-2 md:row-span-2" emoji="✅" title="Wedding Checklist"
          body="120+ to-do dari lamaran sampai hari H, lengkap dengan deadline H-, PIC, dan vendor.">
          <div className="mt-6 space-y-2 rounded-2xl bg-white/70 p-4 text-sm">
            <Row label="Persiapan Awal" value={80} />
            <Row label="Legal & Administrasi" value={45} />
            <Row label="Vendor" value={30} />
            <Row label="Undangan" value={10} />
          </div>
        </Card>

        <Card className="bg-butter md:col-span-2" emoji="💸" title="Budget Planner"
          body="Plan vs actual, DP, sisa tagihan, sampai jatuh tempo. Nggak ada lagi tagihan yang kelewat.">
          <div className="mt-4 flex items-end gap-6">
            <Stat label="Budget" value="Rp100jt" />
            <Stat label="Terbayar" value="Rp8,5jt" />
            <Stat label="Sisa" value="Rp38jt" />
          </div>
        </Card>

        <Card className="bg-sage" emoji="💌" title="Tamu & RSVP"
          body="Pisahin pihak CPP/CPW, sesi, dan undangan cetak atau digital." />

        <Card className="bg-lilac" emoji="🏛️" title="Vendor Hub"
          body="Simpan kontak & paket, bandingin venue dan catering berdampingan." />

        <Card className="bg-white" emoji="📄" title="Dokumen KUA"
          body="Checklist N1–N10, KTP, KK, pas foto, per calon pengantin." />

        <Card className="bg-white" emoji="🎁" title="Seserahan"
          body="Mahar, prayer set, skincare: budget dan status belanja per kategori." />

        <Card className="bg-white" emoji="💆‍♀️" title="Pre-wedding & Self-care"
          body="Foto prewed, lamaran, treatment, sampai jadwal gym." />

        <Card className="bg-ink text-cream" emoji="👜" title="Checklist Hari H"
          body="Barang bawaan bride & groom: udah disiapin? udah masuk tas? siapa yang bawa?" dark />
      </div>
    </section>
  );
}

function Card({
  emoji, title, body, className = "", dark = false, children,
}: {
  emoji: string; title: string; body: string; className?: string; dark?: boolean; children?: ReactNode;
}) {
  return (
    <article
      className={`flex flex-col rounded-3xl border border-ink/5 p-6 transition hover:-translate-y-1 hover:shadow-xl ${className}`}
    >
      <span className="text-3xl" aria-hidden>{emoji}</span>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className={`mt-1 text-sm ${dark ? "text-cream/70" : "text-ink-soft"}`}>{body}</p>
      {children}
    </article>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span className="text-ink-soft">{value}%</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-blush">
        <div className="h-full rounded-full bg-ink" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="font-serif text-2xl">{value}</p>
    </div>
  );
}
