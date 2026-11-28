const steps = [
  { n: "01", title: "Isi tanggal & budget", body: "Cukup dua info ini, checklist dan pembagian budget langsung kebentuk otomatis." },
  { n: "02", title: "Centang pelan-pelan", body: "Kerjain to-do sesuai urutan H-. Ajak pasangan & keluarga biar bebannya kebagi." },
  { n: "03", title: "Hari H, tinggal senyum", body: "Barang bawaan, rundown, dan kontak vendor udah siap. Kamu fokus nikmatin harinya." },
];

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-20 bg-white py-24">
      <div className="mx-auto max-w-6xl px-5">
        <p className="text-sm font-medium tracking-widest text-blush-deep uppercase">Cara kerja</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">Tiga langkah, beres.</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="border-t-2 border-ink pt-6">
              <span className="font-serif text-5xl text-blush-deep italic">{s.n}</span>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
