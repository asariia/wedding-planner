const items = ["Budget", "Checklist", "Vendor", "Tamu & RSVP", "Seserahan", "Dokumen KUA", "Hari H"];

export function Marquee() {
  // Daftar diulang 2x supaya animasi -50% nyambung mulus.
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-ink bg-ink py-4 text-cream" aria-hidden>
      <div className="flex w-max animate-marquee gap-8 font-serif text-3xl italic">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8">
            {item}
            <span className="text-blush-deep not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
