# 🎁 M8 · Seserahan Tracker — Spec v01

> **Status:** ⛔ digantikan oleh [`Spec-Seserahan-Tracker-02.md`](Spec-Seserahan-Tracker-02.md). Disimpan sebagai riwayat.
> **Induk:** [`docs/SPEC.md`](../SPEC.md) §6 M8. Spec ini **menggantikan** paragraf M8 di sana.
> **Branch:** `fitur/tina-seserahantracker`

---

## 1. Kenapa fitur ini ada

Dari sisi calon pengantin, seserahan itu **proyek belanja kecil yang punya deadline keras** (hari lamaran / akad) dan melibatkan banyak orang: yang milih barang, yang bayar, yang menghias, yang membawa.

Yang paling sering bikin pusing:

| Masalah nyata                                                   | Jawaban di fitur ini                                       |
| --------------------------------------------------------------- | ---------------------------------------------------------- |
| "Udah beli apa aja? Paketnya udah sampai belum?"                 | Status alur belanja: Rencana → Dibeli → Diterima → Siap di box |
| Salah ukuran baju / sepatu / shade make up                      | **Profil ukuran & preferensi** penerima, bisa dibuka cepat saat belanja |
| Bingung pilih antara beberapa produk                             | **Maks 3 opsi produk** per item, pilih satu jadi final      |
| Budget bocor karena beli satu-satu                               | **Target per rangkaian** + proyeksi otomatis + peringatan  |
| Jumlah box sudah ditentukan (mis. 9), isinya belum kebayang      | **Box/nampan**: item ditaruh ke box, lihat box mana yang masih kosong |
| Hari H: box mana dibawa siapa?                                   | Tiap box punya **PIC pembawa**                              |
| Lamaran, akad, dan balasan tercampur                             | Dipisah per **rangkaian**                                   |

---

## 2. Konsep inti

Ada **4 hal** yang dikelola:

```
Rangkaian (Lamaran · Hari H · Balasan)
  ├─ Box / nampan  ──── isi: beberapa item, pembawa: PIC
  └─ Item          ──── punya status belanja, harga, opsi produk (maks 3)
Profil Penerima (CPW & CPP) ── dipakai sebagai referensi ukuran saat belanja
```

### 2.1 Rangkaian

Tiga rangkaian, user pilih mana yang dipakai (bisa 1, 2, atau 3):

| Rangkaian                    | Dari → ke              | Penerima (profil) | Default "ditanggung oleh" | Tanggal default                    |
| ---------------------------- | ---------------------- | ----------------- | ------------------------- | ---------------------------------- |
| **Seserahan Lamaran**        | Pihak pria → wanita    | CPW               | Pihak Pria                | Tanggal Lamaran di M7 (kalau ada)  |
| **Seserahan Hari H**         | Pihak pria → wanita    | CPW               | Pihak Pria                | Tanggal pernikahan                 |
| **Balasan Seserahan**        | Pihak wanita → pria    | CPP               | Pihak Wanita              | Tanggal pernikahan                 |

Field per rangkaian:

| Field              | Tipe                                         | Catatan                                   |
| ------------------ | -------------------------------------------- | ----------------------------------------- |
| Aktif              | ya/tidak                                     | Nonaktif = disembunyikan, **data tidak dihapus** |
| Tanggal            | tanggal (boleh kosong)                       | Dipakai untuk H- dan peringatan           |
| Ditanggung oleh    | Pihak Pria · Pihak Wanita · Bersama           | Default sesuai tabel; bisa diubah          |
| Target budget      | Rupiah (opsional)                            |                                           |
| Mode hias box      | Paket vendor · Per box · DIY · Belum tahu     | Lihat §4.3                                |
| Vendor hias        | link ke Vendor Hub (kategori _Hiasan Seserahan_) | opsional                              |
| Harga paket hias   | Rupiah                                       | hanya kalau mode = Paket vendor           |
| Biaya hias sudah dibayar | checkbox                               | hanya kalau mode = Paket vendor           |

### 2.2 Box / nampan

| Field           | Tipe                                         | Catatan                                     |
| --------------- | -------------------------------------------- | ------------------------------------------- |
| Urutan & nama   | angka + teks                                 | Default "Box 1", "Box 2"… bisa diganti ("Box Alat Sholat") |
| Biaya hias      | Rupiah                                       | hanya kalau mode = Per box / DIY            |
| Sudah dibayar   | checkbox                                     | hanya kalau mode = Per box / DIY            |
| Status hias     | Belum dihias · Sedang dihias · Siap dibawa    |                                             |
| PIC pembawa     | pilih PIC                                    | Orang yang membawa box di hari H            |
| Foto            | gambar (opsional)                            | Hasil hias, buat referensi / dokumentasi    |
| Catatan         | teks                                         | mis. "tema sage, pita emas"                 |

Box **selalu milik satu rangkaian**. Item hanya bisa masuk box dari rangkaian yang sama.

### 2.3 Item

| Field            | Tipe                                               | Catatan                                     |
| ---------------- | -------------------------------------------------- | ------------------------------------------- |
| Nama item        | teks                                               | "Mukena", "Sepatu flat"                     |
| Kategori         | pilihan per rangkaian (bisa tambah sendiri)        | §2.5                                        |
| Qty              | angka ≥ 1                                          |                                             |
| Prioritas        | Tinggi · Sedang · Rendah                            | dari spec lama, tetap dipakai               |
| Status           | Rencana · Dibeli · Diterima · Siap di box           | §3                                          |
| Box              | pilih box (opsional)                               |                                             |
| Estimasi harga satuan | Rupiah                                        | Estimasi total = qty × satuan               |
| Harga final      | Rupiah — **total yang benar-benar dibayar** (termasuk ongkir) | wajib saat status ≥ Dibeli        |
| Tanggal beli     | tanggal                                            | default: hari status jadi Dibeli            |
| PIC pembeli      | pilih PIC                                          | opsional                                    |
| Opsi produk      | maks 3                                             | §2.4                                        |
| Catatan          | teks                                               |                                             |

### 2.4 Opsi produk (maks 3 per item)

Buat fase "masih bingung pilih yang mana".

| Field          | Tipe              |
| -------------- | ----------------- |
| Nama / brand   | teks              |
| Link belanja   | URL               |
| Harga          | Rupiah            |
| Foto           | gambar (opsional) |
| Catatan        | teks ("bahan adem, tapi PO 7 hari") |
| Dipilih        | maks **1** opsi per item |

Aturan:
- Opsi yang dipilih menjadi produk final item. Harganya × qty dipakai sebagai **estimasi** kalau estimasi belum diisi manual.
- Kalau item punya ≥ 2 opsi dan belum ada yang dipilih, item ditandai **"Belum pilih"** dan tidak bisa naik ke status Dibeli.
- Item tanpa opsi produk tetap boleh (beli langsung di toko, dll).

### 2.5 Kategori default

| Rangkaian    | Kategori                                                                               |
| ------------ | -------------------------------------------------------------------------------------- |
| Hari H       | Prayer Set · Make Up · Skincare · Body & Hair Care · Clothes · Accessories · Underwear · Lainnya |
| Lamaran      | _draft:_ Kue & Makanan · Buah · Hantaran Barang · Lainnya                              |
| Balasan      | _draft:_ Kue & Makanan · Pakaian · Perlengkapan Pribadi · Lainnya                      |

**Perubahan dari SPEC.md:**
- **Mahar dikeluarkan** dari Seserahan (modul tujuan belum diputuskan, §9).
- **Box Seserahan bukan kategori lagi**; biaya box/hias pindah ke level Rangkaian/Box (§4.3).

### 2.6 Profil Penerima

Satu profil untuk **CPW** (dipakai Lamaran & Hari H) dan satu untuk **CPP** (dipakai Balasan). Bisa dibuka dari mana saja di modul ini (tombol "Ukuran") dan dari detail item.

| Grup              | Field                                                         |
| ----------------- | ------------------------------------------------------------- |
| Ukuran pakaian    | Atasan, bawahan, dress/gamis, pakaian dalam                   |
| Ukuran lain       | Sepatu (EU), sandal, ukuran cincin, lingkar pergelangan       |
| Kulit & make up   | Jenis kulit, undertone, shade foundation/cushion, alergi/kandungan dihindari |
| Selera            | Warna favorit, warna dihindari, brand favorit, aroma parfum   |
| Lainnya           | baris bebas (label + isi), mis. "Tinggi badan: 160 cm"        |

Semua opsional. Isi profil dapat dilewati saat setup.

---

## 3. Status item & aturan alurnya

```
Rencana ──▶ Dibeli ──▶ Diterima ──▶ Siap di box
   ▲          │           │
   └──────────┴───────────┘   (boleh mundur: retur / ganti barang)
```

| Status        | Artinya                                    | Syarat masuk                                                       |
| ------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| Rencana       | Belum dibeli                               | —                                                                  |
| Dibeli        | Sudah bayar, barang belum di tangan        | Harga final terisi; kalau ≥ 2 opsi produk, satu sudah dipilih      |
| Diterima      | Barang sudah di tangan dan dicek           | —                                                                  |
| Siap di box   | Sudah diserahkan untuk dimasukkan ke box   | Item sudah punya **box**. Kalau rangkaian **tidak punya box**, label jadi **"Siap"** tanpa syarat box |

Kemudahan:
- **"Beli langsung"** (beli di toko): Rencana → Diterima sekaligus, isi harga final + tanggal.
- Mundur ke Rencana: harga final **tetap disimpan** tapi tidak dihitung (lihat §4), supaya kalau batal retur datanya tidak hilang.
- Box dihapus → item di dalamnya jadi "tanpa box"; item berstatus Siap di box turun ke **Diterima**.

### Status box

| Status         | Syarat                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Belum dihias   | —                                                                         |
| Sedang dihias  | —                                                                         |
| Siap dibawa    | Semua item di box berstatus Siap di box. Kalau belum, muncul konfirmasi "Masih ada 2 item belum siap, tetap tandai?" |

Box menampilkan hitungan otomatis: **"3/4 item siap"**. Box kosong ditandai **"Kosong"**.

---

## 4. Logika angka

Semua Rupiah bulat, tanpa desimal.

### 4.1 Per item

```
estimasi_item  = estimasi_satuan × qty
                 (kalau kosong: harga_opsi_terpilih × qty, kalau kosong juga: 0)
aktual_item    = harga_final                 (hanya kalau status ≥ Dibeli)
nilai_item     = aktual_item kalau status ≥ Dibeli, selain itu estimasi_item
selisih_item   = estimasi_item − aktual_item (positif = hemat)
```

### 4.2 Per rangkaian

```
biaya_hias       = harga_paket_hias            (mode Paket vendor)
                 = Σ biaya_hias box            (mode Per box / DIY)
                 = 0                           (mode Belum tahu)

proyeksi_total   = Σ nilai_item + biaya_hias
terpakai         = Σ aktual_item + biaya_hias yang sudah dibayar
sisa_target      = target − proyeksi_total     (kalau target diisi)
progress_item    = item "Siap di box"(atau "Siap") / total item
progress_box     = box "Siap dibawa" / total box
```

Indikator budget:

| Kondisi                          | Tampilan                 |
| -------------------------------- | ------------------------ |
| proyeksi ≤ 90% target            | normal                   |
| 90% < proyeksi ≤ 100% target     | kuning: "Hampir mentok"  |
| proyeksi > 100% target           | merah: "Lewat Rp1.250.000" |
| target kosong                    | tampil total saja, tanpa bar |

### 4.3 Kenapa biaya hias di level box/rangkaian

Vendor hias biasanya kasih harga **paket** ("9 box Rp1.800.000") atau **per box**. Kalau ditaruh sebagai item biasa, item itu ikut dihitung di progress belanja dan bikin angka progress aneh. Jadi dipisah.

### 4.4 Ringkasan semua rangkaian

Di atas halaman: total proyeksi, total terpakai, dan **per pihak penanggung** (Pihak Pria / Pihak Wanita / Bersama), karena seserahan & balasan biasanya dibayar keluarga yang berbeda.

---

## 5. Peringatan berbasis H-

Butuh tanggal rangkaian. Kalau kosong, peringatan tidak muncul.

| Aturan                                                                   | Pesan                                           |
| ------------------------------------------------------------------------ | ----------------------------------------------- |
| H-**14** atau kurang, masih ada item **Rencana**                         | "5 item belum dibeli, sisa 12 hari"             |
| H-**7** atau kurang, ada item **Dibeli** (belum diterima)                | "2 paket belum sampai"                          |
| H-**3** atau kurang, ada box belum **Siap dibawa**                       | "Box 4 & 7 belum siap"                          |
| Ada box tanpa PIC pembawa, H-3 atau kurang                               | "3 box belum ada pembawanya"                    |

Angka 14 / 7 / 3 = **usulan**, perlu dikonfirmasi (§9).

---

## 6. Alur pengguna

### 6.1 Setup pertama (sekali)

1. **Pilih rangkaian** yang dipakai: Lamaran / Hari H / Balasan (checkbox).
2. Untuk tiap rangkaian:
   - tanggal (terisi otomatis kalau ada), ditanggung oleh (terisi default),
   - target budget (boleh dilewati),
   - **jumlah box**: pilihan cepat 5 · 7 · 9 · 11 · lainnya · belum tahu,
   - mode hias: Paket vendor · Per box · DIY · Belum tahu.
3. **Template item**: daftar item umum per rangkaian dengan centang; user buang yang tidak perlu sebelum dibuat. Item tidak otomatis masuk box.
4. **Profil penerima** (boleh dilewati).
5. Selesai → masuk halaman Seserahan.

### 6.2 Belanja (pemakaian sehari-hari)

1. Buka rangkaian → tampilan **Daftar Belanja** (per kategori).
2. Filter cepat: **"Belum dibeli"** (urut prioritas), "Menunggu kiriman", per PIC.
3. Tap item → tambah opsi produk (link + harga) → bandingkan → pilih satu.
4. Setelah bayar → **Dibeli** (isi harga final). Paket sampai → **Diterima**.
5. Lagi belanja dan butuh ukuran → tombol **Ukuran** selalu terlihat.

### 6.3 Menyusun box

1. Pindah ke tampilan **Susunan Box**: tiap box menampilkan isinya + item "Belum masuk box".
2. Tambahkan item ke box (pilih dari daftar; di desktop boleh drag & drop).
3. Opsi **"Bagi otomatis per kategori"**: item tanpa box dibagi ke box kosong berdasarkan kategori. User tetap bisa ubah.
4. Item yang sudah di tangan & di box → **Siap di box**. Box selesai dihias → **Siap dibawa** + pilih PIC pembawa.

### 6.4 Hari H
Lihat daftar box + pembawa dalam satu layar (cek terakhir sebelum berangkat).

---

## 7. Keterhubungan dengan modul lain

```
Seserahan ──(1 baris per rangkaian, read-only)──▶ M3 Budget (kategori Seserahan)
Seserahan Lamaran ──(progress & total, read-only)──▶ M7 Pre-Wedding › Lamaran
Vendor Hub (Hiasan Seserahan) ──▶ vendor hias di Rangkaian
Pengaturan › PIC ──▶ PIC pembeli (item) & PIC pembawa (box)
Tanggal nikah / tanggal Lamaran M7 ──▶ H- di rangkaian
Seserahan ──▶ M1 Dashboard (kartu ringkas)
```

**M3 Budget.** Tiap rangkaian aktif muncul sebagai satu baris di kategori Seserahan, tidak bisa diedit di Budget:

| Kolom Budget   | Diambil dari                                                      |
| -------------- | ----------------------------------------------------------------- |
| Item           | "Seserahan Lamaran" / "Seserahan Hari H" / "Balasan Seserahan"     |
| Budget plan    | target rangkaian; kalau kosong: Σ estimasi_item + biaya_hias       |
| Actual cost    | proyeksi_total                                                     |
| Total terbayar | terpakai                                                           |
| Status bayar   | Lunas kalau terpakai = proyeksi & semua item ≥ Dibeli; DP kalau terpakai > 0; selain itu Belum Dibayar |
| Pihak          | ditanggung oleh — **M3 belum punya kolom ini**, perlu ditambah (§9) |

Rangkaian dinonaktifkan → barisnya hilang dari Budget.

**M7 Pre-Wedding.** Baris "seserahan" di acara Lamaran tidak diisi di M7. Isinya: progress item, proyeksi vs target, dan tombol ke Seserahan. Kalau rangkaian Lamaran belum aktif: "Aktifkan seserahan lamaran".

**M1 Dashboard.** Kartu: rangkaian terdekat, H-, % item siap, proyeksi vs target, jumlah peringatan.

---

## 8. Model data

```
SeserahanEvent
  id, weddingId
  type            'lamaran' | 'hari_h' | 'balasan'
  isActive        boolean
  date?           date
  payer           'pria' | 'wanita' | 'bersama'
  recipientSide   'cpw' | 'cpp'
  targetBudget?   int (Rp)
  decorMode       'paket' | 'per_box' | 'diy' | 'belum'
  decorVendorId?  → Vendor
  decorPackagePrice? int
  decorPackagePaid   boolean

SeserahanBox
  id, eventId → SeserahanEvent
  order, name
  decorCost?      int
  decorPaid       boolean
  decorStatus     'belum' | 'proses' | 'siap'
  carrierPicId?   → Pic
  photoUrl?, notes?

SeserahanItem
  id, eventId → SeserahanEvent
  boxId?          → SeserahanBox (harus eventId sama)
  category        string
  name            string
  qty             int ≥ 1
  priority        'tinggi' | 'sedang' | 'rendah'
  status          'rencana' | 'dibeli' | 'diterima' | 'siap'
  estUnitPrice?   int
  actualTotal?    int        (wajib kalau status ≥ dibeli)
  purchasedAt?    date
  buyerPicId?     → Pic
  notes?, order

SeserahanItemOption            (maks 3 per item)
  id, itemId → SeserahanItem
  label, url?, price?, photoUrl?, notes?
  isChosen        boolean      (maks 1 true per item)

RecipientProfile
  id, weddingId
  side            'cpw' | 'cpp'
  fields          { top?, bottom?, dress?, underwear?, shoe?, sandal?, ring?, wrist?,
                    skinType?, undertone?, shade?, avoidIngredients?,
                    favColors?, avoidColors?, favBrands?, scent? }
  custom          [{ label, value }]
```

Semua milik **Wedding** (sesuai SPEC §8) → owner & partner melihat dan mengedit data yang sama.

---

## 9. Keputusan yang masih terbuka

- [ ] **Mahar** pindah ke modul mana? (Hari H M10 / Administrasi M6 / modul sendiri). Sampai diputuskan, Seserahan tidak mengurus mahar.
- [ ] **M3 Budget perlu kolom "Pihak"** (Pria/Wanita/Bersama) supaya baris dari Seserahan bisa dibedakan. Perlu disepakati dengan PIC M3.
- [ ] **Kategori Lamaran & Balasan** di §2.5 masih draft. Perlu dicek ke kebiasaan adat yang ditarget.
- [ ] **Isi template item** per rangkaian (nama + estimasi harga default?). Pakai daftar dari sheet Seserahan Tracker sebagai dasar?
- [ ] **Agama/adat**: Prayer Set di template mengasumsikan Muslim (ikut SPEC §12). Perlu versi lain?
- [ ] **Batas H- peringatan** (14 / 7 / 3 hari) sudah pas?
- [ ] **Box di Checklist Hari H (M10)**: perlu otomatis muncul "Box 1–9 + pembawa" di Final check hari H?
- [ ] **Checklist M2 kategori Seserahan**: tugas seperti "Beli seserahan" dicentang otomatis dari progress di sini, atau tetap manual?
- [ ] **Mode kejutan**: perlu menyembunyikan item tertentu dari pasangan? (Sekarang: semua terlihat berdua.)
- [ ] **Qty sebagian** (beli 2 dari 3): sekarang tidak didukung, item dianggap satu kesatuan.

---

## 10. Di luar cakupan v01

- Integrasi marketplace (cek harga/ongkir otomatis dari link).
- Notifikasi push / WhatsApp untuk peringatan.
- Export daftar seserahan ke PDF (ikut keputusan export di SPEC §12).
