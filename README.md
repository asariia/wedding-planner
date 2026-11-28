# 💍 Wedding Planner

Wedding planner dengan vibe Gen Z — clean, estetik, dan gampang dipakai.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- ESLint

## Mulai Development

Butuh **Node.js 20+**.

```bash
git clone <url-repo>
cd wedding-planner
npm install
npm run dev
```

Buka http://localhost:3000.

## Struktur Folder

```
src/
  app/          # halaman & routing (App Router)
public/         # gambar, ikon, aset statis
```

## Script

| Perintah        | Fungsi                       |
| --------------- | ---------------------------- |
| `npm run dev`   | Jalankan server development  |
| `npm run build` | Build untuk production       |
| `npm run start` | Jalankan hasil build         |
| `npm run lint`  | Cek kode dengan ESLint       |

## Cara Kolaborasi

1. Jangan push langsung ke `main`. Buat branch baru:
   ```bash
   git checkout -b fitur/nama-fitur
   ```
2. Commit dengan pesan yang jelas, misal `feat: tambah halaman guest list`.
3. Push branch, lalu buat **Pull Request** ke `main`.
4. Minta minimal 1 teman review sebelum merge.
5. Pastikan `npm run lint` dan `npm run build` lolos sebelum buka PR.

## Rencana Fitur (draft)

- [ ] Checklist persiapan pernikahan
- [ ] Budget tracker
- [ ] Guest list & RSVP
- [ ] Vendor list
- [ ] Timeline / countdown hari H
- [ ] Moodboard inspirasi
