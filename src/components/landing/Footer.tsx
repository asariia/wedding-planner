export function Footer() {
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto max-w-6xl px-5 py-20 text-center">
        <h2 className="font-serif text-5xl leading-tight md:text-7xl">
          Siap bilang <em className="text-blush">&ldquo;sah&rdquo;</em>?
        </h2>
        <p className="mx-auto mt-4 max-w-md text-cream/70">
          Mulai susun planning kamu sekarang. Pelan-pelan aja, yang penting ke-track.
        </p>
        <a
          href="#countdown"
          className="mt-8 inline-block rounded-full bg-blush px-8 py-4 font-medium text-ink transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          Mulai Planning 💍
        </a>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-sm text-cream/50 md:flex-row">
          <span className="font-serif text-lg text-cream">
            wed<span className="italic text-blush">planner</span>
          </span>
          <span>Dibuat dengan 💕 buat para calon pengantin.</span>
        </div>
      </div>
    </footer>
  );
}
