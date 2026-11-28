# 📝 Pre-Wedding Checklist — Spec Modul v0.1

> **Status:** draft untuk dicek. Berdiri sendiri, tidak mengubah `docs/SPEC.md`.
> **Penanda:** hal yang kamu putuskan langsung tanpa tanda. Hal yang saya usulkan ditandai **(usulan)**. Hal yang belum diputuskan ada di bagian 11.

---

## 1. Ringkasan

Modul untuk calon pengantin yang **baru mulai merencanakan pernikahan** dan belum tahu apa saja yang harus disiapkan. Pasangan menjawab beberapa pertanyaan awal, lalu aplikasi menyusun daftar **semua kebutuhan menuju hari H**. Tiap kebutuhan memuat:

1. **Apa** yang dibutuhkan (acara maupun persiapan lain).
2. **Berapa** estimasi biayanya.
3. **Ke mana** mencarinya (rekomendasi vendor atau tempat).
4. **Sudah sampai mana**: status pengerjaan dan status pembayaran.

Isinya bisa disesuaikan per pasangan.

## 2. Tujuan, Non-Tujuan, Anti-Tujuan

**Tujuan**
- Pasangan mendapat gambaran utuh kebutuhan pernikahan sejak awal, sehingga tidak ada yang ketinggalan.
- Pasangan tahu perkiraan budget dan ke mana mencari tiap kebutuhan.
- Pasangan bisa melacak mana yang sudah selesai dan sudah terbayar.

**Non-tujuan (versi ini)**
- Tidak terhubung otomatis ke Budget (M3), Vendor Hub (M4), atau Checklist (M2). Modul ini berdiri sendiri.
- Tidak mengambil data otomatis dari sosial media (scraping).
- Tidak ada login untuk PIC (non-user), mengikuti SPEC.md.

**Anti-tujuan**
- Daftar awal yang panjang dan tidak relevan sehingga pasangan harus membuang banyak item.
- Pasangan harus mengisi data yang sama dua kali.

## 3. Pengguna

- Satu pasangan berbagi **satu data yang sama**. Keduanya melihat dan mengubah daftar, budget, dan progress yang sama.
- Pasangan lain punya data sendiri. Personalisasi berlaku **per pasangan**.

## 4. Alur

### 4.1 Pertanyaan awal
Pasangan menjawab pertanyaan berikut. Semuanya dianggap perlu.

| # | Pertanyaan | Jawaban | Wajib? |
|---|-----------|---------|--------|
| 1 | Acara apa saja yang akan diadakan? | Pilih banyak: foto prewed, lamaran, pengajian, siraman, akad, resepsi, dan lainnya | Ya |
| 2 | Agama dan adat apa? | Pilih banyak (boleh lebih dari satu agama atau adat). Default: **Islam** dan **Jawa** | Ya |
| 3 | Perkiraan jumlah tamu | Angka | Ya |
| 4 | Total budget | Rupiah | Boleh dilewati |
| 5 | Kota atau daerah | Pilih atau isi | Ya |
| 6 | Tanggal pernikahan | Tanggal | Boleh "belum tahu" |

### 4.2 Daftar disusun
Dari jawaban itu aplikasi menyusun daftar kebutuhan (bagian 5), lalu pasangan bisa mengubahnya sendiri (bagian 9).

### 4.3 Pemakaian
Pasangan membuka daftar, melihat kebutuhan beserta estimasi dan rekomendasinya, lalu memperbarui status pengerjaan dan pembayaran saat ada kemajuan.

## 5. Penyesuaian Daftar

Tiap kebutuhan default punya **syarat tampil** berdasarkan jawaban awal. Daftar akhir adalah semua kebutuhan yang syaratnya cocok.

Contoh:
- "Siraman" tampil kalau acara siraman dipilih dan adat Jawa dipilih.
- "Tambahan catering" tampil kalau jumlah tamu di atas batas tertentu (angkanya belum ditentukan, lihat bagian 11).

Karena berbasis aturan, kombinasi agama dan adat bekerja tanpa paket khusus, dan menambah adat baru cukup menambah kebutuhan beserta syaratnya.

## 6. Kebutuhan (item)

| Field | Keterangan |
|-------|-----------|
| Nama kebutuhan | Teks |
| Acara terkait | Salah satu acara dari pertanyaan 1, atau "umum" |
| Estimasi biaya | Kisaran default, menyesuaikan jumlah tamu, kota, dan adat. Bisa diubah pasangan |
| Biaya aktual | Diisi pasangan |
| Jenis tempat mencari | Mis. "fotografer", "MUA", "butik busana" |
| Rekomendasi | Lihat bagian 7 |
| Status pengerjaan | Lihat bagian 8 |
| Status pembayaran | Belum bayar, DP, Lunas |
| Deadline | Tanggal, dengan **H- dihitung otomatis** dari tanggal pernikahan |
| Catatan | Teks |

## 7. Rekomendasi ("ke mana mencari")

Dua sumber, digabung:
- **Dari tim:** daftar kurasi awal per kategori dan kota, termasuk link sosial media (Instagram, TikTok, dan sejenisnya). Daftar awalnya kecil dulu.
- **Dari pasangan:** pasangan menambah rekomendasi sendiri ke sebuah kebutuhan, berupa nama dan link sosial media.

Tidak ada pengambilan otomatis dari sosial media.

## 8. Tracker Progress

- **Status pengerjaan** per kebutuhan **(usulan)**: Belum Mulai · Cari Referensi · Hubungi Vendor · On Progress · Selesai. Mengikuti status di Checklist SPEC.md.
- **Status pembayaran** per kebutuhan: Belum bayar · DP · Lunas.
- **Ringkasan** di atas daftar: jumlah selesai dari total, total estimasi, total aktual, total terbayar, sisa tagihan, dan sisa dari budget kalau budget diisi.
- Perhitungan budget dan pembayaran dilakukan **di dalam modul ini saja**.

## 9. Kustomisasi Manual

Pasangan bisa menambah kebutuhan sendiri, menghapus, dan mengubah isi item mana pun (nama, estimasi, deadline, dan seterusnya). Ini berlaku juga untuk item dari daftar default.

## 10. Data Default

- Isi default pertama disiapkan untuk **Islam + Jawa**, tetapi struktur aturannya (bagian 5) mendukung kombinasi lain.
- Data default (kebutuhan, kisaran biaya, jenis tempat mencari) disiapkan dan dirawat oleh tim.

## 11. Pertanyaan Terbuka (belum diputuskan, tidak saya asumsikan)

- [ ] **Kategori kebutuhan:** apa saja pengelompokannya? Pakai kategori Checklist SPEC.md atau daftar baru?
- [ ] **Batas jumlah tamu** untuk kebutuhan yang bergantung ukuran tamu.
- [ ] **Cara menghitung estimasi biaya:** dari mana angka dasarnya, dan bagaimana rumus penyesuaian per kota dan jumlah tamu?
- [ ] **Siapa di tim** yang menyiapkan data default dan rekomendasi awal.
- [ ] **Cakupan kota** untuk rekomendasi awal.
- [ ] **PIC:** apakah tiap kebutuhan punya PIC seperti di SPEC.md?
- [ ] **Jawaban awal bisa diubah belakangan?** Kalau diubah, bagaimana nasib daftar yang sudah diedit?
- [ ] **Duplikasi dengan M2, M7, M8, M9:** modul ini berdiri sendiri, jadi data yang mirip bisa terisi dua kali. Apakah ini diterima, atau perlu aturan nanti?
- [ ] **Nama modul** dan posisinya di sitemap (`/app/...`).
- [ ] **Backend:** mengikuti keputusan terbuka di SPEC.md (Supabase atau localStorage).
