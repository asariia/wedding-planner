export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-20">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-xs font-medium text-ink-soft">
            <span className="size-2 rounded-full bg-blush-deep" />
            Wedding planner buat yang anti ribet
          </p>
          <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            Nikah tetap <em className="text-blush-deep">chill</em>,
            <br />
            semua ke-track{" "}
            <span aria-hidden className="inline-block -rotate-6">
              ✨
            </span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink-soft">
            Checklist, budget, vendor, tamu, sampai barang bawaan hari H. Semua
            di satu tempat, enak dibuka di HP, bisa dicek bareng pasangan.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#countdown"
              className="rounded-full bg-ink px-6 py-3 font-medium text-cream transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Mulai Planning →
            </a>
            <a
              href="#fitur"
              className="rounded-full border border-ink/15 bg-white px-6 py-3 font-medium transition hover:border-ink/40"
            >
              Lihat Fitur
            </a>
          </div>
          <p className="mt-6 text-sm text-ink-soft">
            Gratis · Tanpa ribet rumus Excel · Data kamu aman
          </p>
        </div>

        <PhoneMockup />
      </div>
    </section>
  );
}

function PhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-xs">
      {/* stickers */}
      <span
        aria-hidden
        className="absolute -top-6 -left-8 z-10 animate-float rounded-2xl bg-butter px-3 py-2 text-sm font-medium shadow-md [--r:-8deg]"
      >
        H-120 🗓️
      </span>
      <span
        aria-hidden
        className="absolute top-1/3 -right-3 z-10 md:-right-10 animate-float rounded-2xl bg-sage px-3 py-2 text-sm font-medium shadow-md [animation-delay:1.5s] [--r:6deg]"
      >
        Vendor ✔︎ locked
      </span>
      <span
        aria-hidden
        className="absolute -bottom-4 -left-6 z-10 animate-float rounded-2xl bg-lilac px-3 py-2 text-sm font-medium shadow-md [animation-delay:3s] [--r:4deg]"
      >
        💸 on budget
      </span>

      <div className="rotate-2 rounded-[2.5rem] border-8 border-ink bg-white p-4 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-ink/15" />
        <p className="text-xs text-ink-soft">Halo, Raka & Nadia 👋</p>
        <p className="font-serif text-3xl">120 hari lagi</p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-blush p-3">
            <p className="text-[10px] text-ink-soft">Checklist</p>
            <p className="text-xl font-semibold">42/120</p>
            <Bar value={35} />
          </div>
          <div className="rounded-2xl bg-butter p-3">
            <p className="text-[10px] text-ink-soft">Budget</p>
            <p className="text-xl font-semibold">79jt</p>
            <Bar value={79} />
          </div>
        </div>

        <div className="mt-3 space-y-2 rounded-2xl bg-cream p-3 text-xs">
          <Task done label="Tentuin tanggal" />
          <Task done label="Booking venue" />
          <Task label="Fitting baju" />
          <Task label="Sebar undangan digital" />
        </div>
      </div>
    </div>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <div className="mt-2 h-1.5 rounded-full bg-white/70">
      <div className="h-full rounded-full bg-ink" style={{ width: `${value}%` }} />
    </div>
  );
}

function Task({ label, done = false }: { label: string; done?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`grid size-4 place-items-center rounded-md border text-[10px] ${
          done ? "border-ink bg-ink text-cream" : "border-ink/30"
        }`}
      >
        {done && "✓"}
      </span>
      <span className={done ? "text-ink-soft line-through" : ""}>{label}</span>
    </div>
  );
}
