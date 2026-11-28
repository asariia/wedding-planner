const pains = [
  {
    emoji: "😵‍💫",
    title: "Rumus tiba-tiba #REF!",
    body: "Satu kolom kehapus, total budget langsung kacau. Panik sebelum waktunya.",
    bg: "bg-blush",
  },
  {
    emoji: "📱",
    title: "Zoom-zoom di HP",
    body: "Spreadsheet 25 kolom dibuka di layar 6 inci? Nggak dulu deh.",
    bg: "bg-butter",
  },
  {
    emoji: "🫠",
    title: "Pasangan nggak update",
    body: "Link sheet nyelip di chat, ujung-ujungnya nanya \"udah sampe mana?\" terus.",
    bg: "bg-lilac",
  },
];

export function PainPoints() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <h2 className="max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
        Spreadsheet nikah kamu <em className="text-blush-deep">kayak gini</em> juga?
      </h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {pains.map((p) => (
          <article key={p.title} className={`rounded-3xl p-7 ${p.bg}`}>
            <span className="text-4xl" aria-hidden>
              {p.emoji}
            </span>
            <h3 className="mt-6 text-xl font-semibold">{p.title}</h3>
            <p className="mt-2 text-ink-soft">{p.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
