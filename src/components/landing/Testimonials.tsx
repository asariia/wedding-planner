// TODO: ganti dengan testimoni asli setelah ada pengguna. Sekarang masih contoh.
const quotes = [
  { name: "Pasangan A", handle: "@contoh_1", text: "akhirnya budget nikah ga bikin overthinking tiap malem 😭🙏", bg: "bg-butter" },
  { name: "Pasangan B", handle: "@contoh_2", text: "tunangan aku yg biasanya ga peduli sekarang ikut centang checklist. this is huge.", bg: "bg-sage" },
  { name: "Pasangan C", handle: "@contoh_3", text: "fitur bandingin catering-nya nyelametin 5jt. no cap.", bg: "bg-lilac" },
];

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <h2 className="font-serif text-4xl md:text-5xl">
        Kata mereka <span className="text-base font-sans text-ink-soft">(contoh)</span>
      </h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {quotes.map((q, i) => (
          <figure
            key={q.handle}
            className={`rounded-3xl p-6 ${q.bg} ${i % 2 ? "md:translate-y-6 md:-rotate-1" : "md:rotate-1"}`}
          >
            <blockquote className="text-lg">&ldquo;{q.text}&rdquo;</blockquote>
            <figcaption className="mt-6 flex items-center gap-3 text-sm">
              <span className="grid size-9 place-items-center rounded-full bg-ink text-cream">
                {q.name.at(-1)}
              </span>
              <span>
                <span className="block font-semibold">{q.name}</span>
                <span className="text-ink-soft">{q.handle}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
