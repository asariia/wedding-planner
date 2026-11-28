const faqs = [
  { q: "Gratis nggak?", a: "Gratis. Fokus kita bikin persiapan nikah lebih ringan, bukan nambah tagihan." },
  { q: "Bisa dipakai berdua sama pasangan?", a: "Bisa — rencananya kamu tinggal share akses ke pasangan atau keluarga yang jadi PIC." },
  { q: "Data aku aman?", a: "Data cuma dipakai buat nampilin planning kamu sendiri. Nggak dijual, nggak dibagi ke vendor." },
  { q: "Aku udah pakai spreadsheet, harus mulai dari nol?", a: "Nggak harus. Template checklist, dokumen KUA, dan barang bawaan hari H udah terisi, tinggal disesuaikan." },
  { q: "Bisa di-export?", a: "Lagi kita rencanakan: export ke Excel/PDF buat dikirim ke keluarga atau WO." },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
      <h2 className="text-center font-serif text-4xl md:text-5xl">Pertanyaan yang sering muncul</h2>
      <div className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
              {f.q}
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/20 transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 pr-12 text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
