# 📝 Pre-Wedding Checklist — Spec Modul v0.1

> **Status:** draft untuk dicek. Berdiri sendiri, tidak mengubah `docs/SPEC.md`.
> **Penanda:** hal yang kamu putuskan langsung tanpa tanda. Hal yang saya usulkan ditandai **(usulan)**. Hal yang belum diputuskan ada di bagian 14.
> **Mockup acuan:** `docs/mockups/pre-wedding-checklist-v3.html` (sementara, datanya contoh).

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
Pasangan membuka daftar, melihat yang perlu dikerjakan minggu ini, membuka kebutuhan untuk melihat estimasi, rekomendasi, dan pengingat, lalu memperbarui status pengerjaan dan pembayaran saat ada kemajuan. Kapan pun mereka bisa membuka menu **Referensi** untuk membaca panduan memilih vendor (bagian 11).

## 5. Penyesuaian Daftar

Tiap kebutuhan default punya **syarat tampil** berdasarkan jawaban awal. Daftar akhir adalah semua kebutuhan yang syaratnya cocok.

Contoh:
- "Siraman" tampil kalau acara siraman dipilih dan adat Jawa dipilih.
- "Tambahan catering" tampil kalau jumlah tamu di atas batas tertentu (angkanya belum ditentukan, lihat bagian 14).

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
| Pengingat | Dari aplikasi, bukan diisi pasangan. Lihat bagian 12 |
| Catatan kamu | Teks bebas dari pasangan |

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

## 10. Tampilan (UI)

Prinsip: **jangan menampilkan terlalu banyak informasi sekaligus**. Hal yang dirinci hanya muncul saat diperlukan. Mengikuti prinsip responsif di SPEC.md (mobile-first, tombol minimal 44px).

### 10.0 Alamat (route)
Modul ini memakai **`/app/pre-wedding`** (folder `src/app/app/pre-wedding/`). Menu Referensi di `/app/pre-wedding/referensi`. **(usulan)** Struktur folder mengikuti pola modul Checklist: `page.tsx`, komponen utama, `data.ts`, dan file CSS.

### 10.1 Layar
1. **Pertanyaan awal:** enam pertanyaan di bagian 4.1, dengan emoji pada pilihan acara.
2. **Daftar kebutuhan:** lihat 10.2 sampai 10.5.
3. **Detail kebutuhan:** lihat 10.6.
4. **Referensi:** lihat bagian 11.

### 10.2 Ringkasan di atas (kartu hero)
Satu kartu berisi lingkaran progress besar ("3 dari 24"), nama modul, satu bar budget (estimasi dari total budget), dan satu kalimat penyemangat ("3 kebutuhan beres, tinggal 21 lagi"). Angka terbayar dan sisa tagihan tidak ditampilkan di sini, melainkan di detail.

### 10.3 Bagian "Minggu ini"
Menampilkan **3 kebutuhan dengan deadline terdekat** di atas daftar penuh. Tujuannya supaya pasangan langsung tahu apa yang perlu dikerjakan sekarang. **(usulan)** Aturan "terdekat" berdasarkan deadline H-; item yang sudah selesai tidak ditampilkan.

### 10.4 Baris kebutuhan ringkas
Tiap baris hanya menampilkan: **titik status**, nama, estimasi, dan deadline H-. Ketuk baris untuk membuka detail ringkas (cari di mana, status pengerjaan, status bayar, terbayar) dan tombol **"Tandai selesai"**.

**Titik status tunggal** (menggantikan dua chip status):

| Warna | Arti |
|-------|------|
| Abu | Belum mulai |
| Kuning | Berjalan (sudah mulai, belum selesai atau belum lunas) |
| Hijau | Selesai **dan** lunas |

**(usulan)** Aturan lengkap pemetaan status ke warna perlu dikonfirmasi (lihat bagian 14).

### 10.5 Pengelompokan dan tampilan daftar
- Kebutuhan dikelompokkan **per acara**. Tiap kelompok bisa **dilipat**, dengan emoji dan progress di judulnya (misalnya "Lamaran 1/2"). **(usulan)** Default hanya kelompok terdekat yang terbuka.
- Kebutuhan yang muncul karena adat tertentu diberi label, misalnya "Karena adat Jawa".
- Ada pilihan tampilan **Kartu** dan **Tabel**. Tabel memuat kolom: kebutuhan, cari di, status, estimasi, terbayar, deadline. Di layar sempit tabel bisa digeser ke samping. **(usulan)** Kartu menjadi default di HP.
- Saat kebutuhan ditandai selesai: titik berubah hijau, angka progress naik, dan muncul notifikasi singkat.

### 10.6 Detail kebutuhan
Berisi, berurutan:
1. Nama, status ringkas (titik), dan deadline.
2. Estimasi besar beserta kisaran untuk kota pasangan, lalu pilihan status pengerjaan dan status pembayaran.
3. **Cari di mana?** Rekomendasi tampil sebagai **kartu yang bisa digeser horizontal**, satu per vendor, dengan tombol buka sosial media. Dibedakan antara "Rekomendasi tim" dan "Disimpan kamu". Ada tombol tambah link.
4. **Pengingat untuk kebutuhan ini** (bagian 12).
5. **Catatan kamu** (teks bebas dari pasangan).

## 11. Menu Referensi

Menu terpisah berisi **panduan membaca**: apa yang dibutuhkan, apa yang perlu dihindari, dan apa yang perlu ditanyakan saat memilih vendor. Fungsinya seperti tips and tricks.

- **Halaman daftar:** kartu panduan (emoji, judul, perkiraan waktu baca, jumlah pertanyaan), kolom pencarian, dan filter kategori. **(usulan)** Kategori awal: Vendor, Acara adat, Dokumen, Budget.
- **Halaman panduan:** tiga bagian tetap:
  1. ✅ **Yang perlu disiapkan**
  2. 🚫 **Yang perlu dihindari**
  3. 💬 **Tanyakan ke vendor**, berupa daftar yang **bisa dicentang** supaya pasangan tahu mana yang sudah ditanyakan.
- Di bawah panduan ada tombol untuk membuka kebutuhan terkait.
- **(usulan)** Panduan awal: fotografer & videografer, catering, venue, MUA & busana, siraman adat Jawa, dokumen nikah di KUA. Daftar ini hanya contoh dari mockup.
- Isi panduan harus **ditulis dan diverifikasi tim**. Isi di mockup hanya contoh dan tidak boleh dipakai apa adanya.

## 12. Pengingat di Detail Kebutuhan

Setiap kebutuhan bisa memiliki beberapa pengingat singkat dari aplikasi, dalam tiga jenis:

| Jenis | Fungsi | Contoh |
|-------|--------|--------|
| 💬 Tanyakan | Hal yang perlu ditanyakan ke vendor | "Apakah file mentah ikut diberikan?" |
| ⚠️ Hati-hati | Hal yang sering terlewat atau merugikan | "Cek biaya tambahan: luar kota, lembur, cetak album." |
| 💡 Tips | Saran praktis | "Minta lihat satu album utuh, bukan hanya foto pilihan." |

Tiap kebutuhan punya tautan ke panduan lengkap di Referensi. Pengingat dibedakan jelas dari **Catatan kamu** supaya tidak tertukar. Isinya ditulis dan dirawat tim, sama seperti panduan.

## 13. Data Default

- Isi default pertama disiapkan untuk **Islam + Jawa**, tetapi struktur aturannya (bagian 5) mendukung kombinasi lain.
- Data default (kebutuhan, kisaran biaya, jenis tempat mencari) disiapkan dan dirawat oleh tim.

## 14. Pertanyaan Terbuka (belum diputuskan, tidak saya asumsikan)

- [ ] **Siapa yang menulis Referensi dan pengingat:** hanya tim, atau pasangan juga boleh menambahkan tips sendiri (seperti rekomendasi vendor)?
- [ ] **Aturan titik status:** persisnya status pengerjaan dan status bayar apa yang menghasilkan abu, kuning, atau hijau? Contohnya, "Selesai" tetapi belum lunas berwarna apa?
- [ ] **Aturan "Minggu ini":** hanya deadline dalam 7 hari, atau 3 item terdekat berapa pun jaraknya? Bagaimana bila deadline belum diisi?
- [ ] **Daftar panduan awal di Referensi** dan siapa yang menulisnya.
- [ ] **Isi pengingat per kebutuhan:** berapa banyak per kebutuhan, dan dari mana sumbernya?

- [ ] **Kategori kebutuhan:** apa saja pengelompokannya? Pakai kategori Checklist SPEC.md atau daftar baru?
- [ ] **Batas jumlah tamu** untuk kebutuhan yang bergantung ukuran tamu.
- [ ] **Cara menghitung estimasi biaya:** dari mana angka dasarnya, dan bagaimana rumus penyesuaian per kota dan jumlah tamu?
- [ ] **Siapa di tim** yang menyiapkan data default dan rekomendasi awal.
- [ ] **Cakupan kota** untuk rekomendasi awal.
- [ ] **PIC:** apakah tiap kebutuhan punya PIC seperti di SPEC.md?
- [ ] **Jawaban awal bisa diubah belakangan?** Kalau diubah, bagaimana nasib daftar yang sudah diedit?
- [ ] **Duplikasi dengan M2, M7, M8, M9:** modul ini berdiri sendiri, jadi data yang mirip bisa terisi dua kali. Apakah ini diterima, atau perlu aturan nanti?
- [ ] **Nasib M7 (Pre-Wedding & Lamaran) di SPEC.md:** alamat `/app/pre-wedding` kini dipakai modul ini. Apakah M7 digabung ke modul ini, diganti, atau dipindah ke alamat lain?
- [ ] **Nama tampilan modul** di menu (judul untuk pasangan).
- [ ] **Backend:** mengikuti keputusan terbuka di SPEC.md (Supabase atau localStorage).
