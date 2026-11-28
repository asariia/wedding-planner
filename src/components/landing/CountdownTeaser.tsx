"use client";

import { useState } from "react";

const DAY = 24 * 60 * 60 * 1000;

function daysUntil(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / DAY);
}

function message(days: number) {
  if (days < 0) return "Udah lewat — selamat menempuh hidup baru! 🥂";
  if (days === 0) return "HARI INI! Tarik napas, kamu pasti bisa 💍";
  if (days <= 30) return "Fase final. Waktunya cek barang bawaan hari H 👜";
  if (days <= 180) return "Masih aman, tapi vendor favorit cepet penuh lho 👀";
  return "Waktu masih panjang — santai, tapi mulai nyicil ya ✨";
}

export function CountdownTeaser() {
  const [date, setDate] = useState("");
  const days = date ? daysUntil(date) : null;

  return (
    <section id="countdown" className="scroll-mt-20 px-5 py-24">
      <div className="mx-auto max-w-3xl rounded-[2.5rem] bg-blush p-8 text-center md:p-14">
        <p className="text-sm font-medium tracking-widest text-blush-deep uppercase">Coba dulu</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">Kapan hari H kamu?</h2>

        <label className="mx-auto mt-8 block max-w-xs">
          <span className="sr-only">Tanggal pernikahan</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-full border-2 border-ink bg-white px-5 py-3 text-center text-lg outline-none focus:ring-4 focus:ring-ink/20"
          />
        </label>

        <div className="mt-8 min-h-28" aria-live="polite">
          {days !== null && (
            <>
              <p className="font-serif text-7xl md:text-8xl">
                {days > 0 ? `H-${days}` : days === 0 ? "H-0" : `H+${-days}`}
              </p>
              <p className="mt-2 text-ink-soft">{message(days)}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
