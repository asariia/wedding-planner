# 🎁 M8 · Seserahan Tracker — Spec v02

> **Status:** ✅ **Disetujui** (28 Nov 2026). UI v1 sedang dibangun di `/app/seserahan` (lihat §12).
> **Induk:** [`docs/SPEC.md`](../SPEC.md) §6 M8. Spec ini **menggantikan** paragraf M8 di sana dan [`Spec-Seserahan-Tracker-01.md`](Spec-Seserahan-Tracker-01.md).
> **Branch:** `fitur/tina-seserahantracker`

### Yang berubah dari v01

| #  | Perubahan                                                                                      | Bagian |
| -- | ---------------------------------------------------------------------------------------------- | ------ |
| 1  | Mahar resmi pindah ke **M3 Budget Planner** (dikerjakan PIC M3)                                 | §2.5, §8 |
| 2  | **Agama per orang** (CPW & CPP) → Prayer Set ikut agama **penerima**. Pasangan beda agama otomatis tertangani | §2.6, §6.1 |
| 3  | **Qty sebagian**: item punya beberapa **catatan pembelian**; status item dihitung otomatis       | §2.4, §3, §4 |
| 4  | **Mode kejutan**: item bisa disembunyikan dari pasangan; angka tetap dihitung, tampil disamarkan | §2.7 |
| 5  | **Sinkron Checklist M2** otomatis, bisa di-override manual                                     | §8 |
| 6  | **Box tampil di Checklist Hari H M10**                                                          | §8 |
| 7  | Kategori Lamaran & Balasan disetujui; batas peringatan H-14/7/3 disetujui                       | §2.5, §5 |
| 8  | **Template item + estimasi harga default** (draft)                                             | §7 |

---

## 1. Kenapa fitur ini ada

Dari sisi calon pengantin, seserahan itu **proyek belanja kecil yang punya deadline keras** (hari lamaran / akad) dan melibatkan banyak orang: yang milih barang, yang bayar, yang menghias, yang membawa.

| Masalah nyata                                                   | Jawaban di fitur ini                                       |
| --------------------------------------------------------------- | ---------------------------------------------------------- |
| "Udah beli apa aja? Paketnya udah sampai belum?"                 | Status otomatis dari catatan pembelian                      |
| Beli bertahap ("pakaian dalam baru 2 dari 3")                    | **Qty sebagian**: "Sebagian 2/3"                            |
| Salah ukuran baju / sepatu / shade make up                      | **Profil ukuran & preferensi** penerima                     |
| Bingung pilih antara beberapa produk                             | **Maks 3 opsi produk** per item                             |
| Budget bocor karena beli satu-satu                               | **Target per rangkaian** + proyeksi + peringatan            |
| Jumlah box sudah ditentukan, isinya belum kebayang               | **Box/nampan** dengan isi & status                          |
| Hari H: box mana dibawa siapa?                                   | **PIC pembawa** per box, muncul juga di Checklist Hari H    |
| Mau kasih kejutan ke pasangan                                    | **Mode kejutan**                                            |
| Pasangan beda agama                                              | Prayer Set mengikuti **agama penerima**                     |

---

## 2. Konsep inti

```
Rangkaian (Lamaran · Hari H · Balasan)
  ├─ Box / nampan  ──── isi: beberapa item, pembawa: PIC
  └─ Item          ──── qty, estimasi, opsi produk (maks 3), kejutan?
        └─ Pembelian ── qty, harga, tanggal, Dibeli/Diterima/Dibatalkan
Profil Penerima (CPW & CPP) ── ukuran & preferensi; agama dibaca dari profil orang
```

### 2.1 Rangkaian

| Rangkaian              | Dari → ke           | Penerima | Default "ditanggung oleh" | Tanggal default                   |
| ---------------------- | ------------------- | -------- | ------------------------- | --------------------------------- |
| **Seserahan Lamaran**  | Pihak pria → wanita | CPW      | Pihak Pria                | Tanggal Lamaran di M7 (kalau ada) |
| **Seserahan Hari H**   | Pihak pria → wanita | CPW      | Pihak Pria                | Tanggal pernikahan                |
| **Balasan Seserahan**  | Pihak wanita → pria | CPP      | Pihak Wanita              | Tanggal pernikahan                |

| Field                    | Tipe                                         | Catatan                                   |
| ------------------------ | -------------------------------------------- | ----------------------------------------- |
| Aktif                    | ya/tidak                                     | Nonaktif = disembunyikan, **data tidak dihapus** |
| Tanggal                  | tanggal (boleh kosong)                       | Untuk H- dan peringatan                   |
| Ditanggung oleh          | Pihak Pria · Pihak Wanita · Bersama           | Default sesuai tabel; bisa diubah          |
| Target budget            | Rupiah (opsional)                            |                                           |
| Mode hias box            | Paket vendor · Per box · DIY · Belum tahu     |                                           |
| Vendor hias              | link ke Vendor Hub (kategori _Hiasan Seserahan_) | opsional                              |
| Harga paket hias         | Rupiah                                       | mode Paket vendor                         |
| Biaya hias sudah dibayar | checkbox                                     | mode Paket vendor                         |

### 2.2 Box / nampan

| Field           | Tipe                                       | Catatan                                     |
| --------------- | ------------------------------------------ | ------------------------------------------- |
| Urutan & nama   | angka + teks                               | Default "Box 1"…, bisa diganti              |
| Biaya hias      | Rupiah                                     | mode Per box / DIY                          |
| Sudah dibayar   | checkbox                                   | mode Per box / DIY                          |
| Status hias     | Belum dihias · Sedang dihias · Siap dibawa  |                                             |
| PIC pembawa     | pilih PIC                                  |                                             |
| Foto, Catatan   | gambar, teks                               | opsional                                    |

Box selalu milik satu rangkaian. Item hanya bisa masuk box dari rangkaian yang sama.

### 2.3 Item

| Field                 | Tipe                                  | Catatan                                      |
| --------------------- | ------------------------------------- | -------------------------------------------- |
| Nama item             | teks                                  |                                              |
| Kategori              | pilihan per rangkaian (+ tambah sendiri) | §2.5                                      |
| Qty dibutuhkan        | angka ≥ 1                             |                                              |
| Prioritas             | Tinggi · Sedang · Rendah               |                                              |
| Box                   | pilih box (opsional)                  |                                              |
| Estimasi harga satuan | Rupiah                                | Terisi dari template, bisa diubah            |
| Opsi produk           | maks 3                                | Nama/brand, link, harga satuan, foto, catatan, dipilih (maks 1) |
| Sudah masuk box       | ya/tidak                              | Syarat: status Diterima & punya box (§3)     |
| Kejutan               | ya/tidak                              | §2.7                                         |
| Catatan               | teks                                  |                                              |

**Status item tidak diisi manual** (kecuali "Siap di box"); dihitung dari pembelian (§3).

### 2.4 Pembelian (baru di v02)

Satu item bisa punya **beberapa pembelian**: beli bertahap, beda toko, beda harga.

| Field        | Tipe                                   | Catatan                                        |
| ------------ | -------------------------------------- | ---------------------------------------------- |
| Qty          | angka ≥ 1                              |                                                |
| Harga total  | Rupiah — yang benar-benar dibayar (termasuk ongkir) | wajib                            |
| Tanggal beli | tanggal                                | default hari ini                               |
| Opsi produk  | pilih salah satu opsi item (opsional)  | Mengisi harga awal (harga opsi × qty); opsi itu otomatis jadi **dipilih** |
| Toko / link  | teks/URL (opsional)                    | terisi dari opsi kalau ada                     |
| PIC pembeli  | pilih PIC (opsional)                   |                                                |
| Status       | Dibeli · Diterima · Dibatalkan          | Dibatalkan = retur/batal; **tidak dihitung** tapi datanya tetap ada |

Jalan pintas supaya kasus umum tetap 1 tap:
- **"Beli semua"**: membuat 1 pembelian dengan qty = sisa qty, status Dibeli.
- **"Beli langsung"** (di toko): sama, tapi langsung status Diterima.
- Kalau item punya ≥ 2 opsi produk dan belum ada yang dipilih, saat membuat pembelian user **wajib memilih opsi** (atau "produk lain").

### 2.5 Kategori default (disetujui)

| Rangkaian | Kategori                                                                                     |
| --------- | -------------------------------------------------------------------------------------------- |
| Hari H    | Prayer Set · Make Up · Skincare · Body & Hair Care · Clothes · Accessories · Underwear · Lainnya |
| Lamaran   | Kue & Makanan · Buah · Hantaran Barang · Lainnya                                             |
| Balasan   | Kue & Makanan · Pakaian · Perlengkapan Pribadi · Prayer Set · Lainnya                         |

- **Mahar tidak ada di modul ini** → dikelola di **M3 Budget Planner**.
- **Box Seserahan bukan kategori**; biaya hias ada di level Rangkaian/Box.
- Balasan mendapat kategori **Prayer Set** (mengikuti agama CPP), supaya logika agama sama di semua rangkaian.

### 2.6 Profil Penerima & agama

**Agama disimpan per orang**, diisi saat **onboarding** (diri sendiri & pasangan), bisa diubah di Pengaturan:
`Islam · Kristen Protestan · Katolik · Hindu · Buddha · Konghucu · Tidak ingin mengisi`

Seserahan membaca agama **penerima**:

| Rangkaian       | Agama yang dipakai untuk Prayer Set |
| --------------- | ----------------------------------- |
| Lamaran, Hari H | agama CPW                           |
| Balasan         | agama CPP                           |

Akibatnya pasangan beda agama otomatis tertangani: misalnya CPW Katolik dan CPP Islam → seserahan Hari H berisi Alkitab & rosario, balasan berisi sarung & peci.

Aturan:
- Agama "Tidak ingin mengisi" / kosong → kategori Prayer Set dibuat **kosong** dengan pesan "Isi agama penerima untuk dapat saran item".
- Agama diubah setelah template dibuat → item yang ada **tidak diubah otomatis**; muncul saran "Ganti item Prayer Set sesuai agama baru?" (user konfirmasi).

Profil ukuran & preferensi (sama seperti v01), semua opsional:

| Grup            | Field                                                         |
| --------------- | ------------------------------------------------------------- |
| Ukuran pakaian  | Atasan, bawahan, dress/gamis, pakaian dalam                   |
| Ukuran lain     | Sepatu (EU), sandal, cincin, lingkar pergelangan              |
| Kulit & make up | Jenis kulit, undertone, shade, alergi/kandungan dihindari     |
| Selera          | Warna favorit/dihindari, brand favorit, aroma parfum          |
| Lainnya         | baris bebas (label + isi)                                     |

### 2.7 Mode kejutan (baru di v02)

Item bisa ditandai **Kejutan** oleh owner atau partner. Item itu **tersembunyi dari anggota wedding yang lain**.

| Yang dilihat pembuat | Yang dilihat pasangan                                                     |
| -------------------- | ------------------------------------------------------------------------- |
| Semua detail item    | Nama, foto, link, opsi produk, catatan, harga per item: **disembunyikan** |
| —                    | Per rangkaian: satu baris ringkas **"🎁 2 item kejutan · Rp1.500.000"**    |
| —                    | Di box: tampil sebagai "🎁 Item kejutan"                                   |

- Item kejutan **tetap dihitung** di proyeksi, terpakai, progress, peringatan, Budget, dan Dashboard. Angka kedua orang **selalu sama**.
- Pesan peringatan menyebut jumlah tanpa nama ("1 item kejutan belum dibeli").
- Hanya pembuatnya yang bisa melihat, mengedit, menghapus, atau mematikan status kejutan.
- Yang bisa jadi kejutan hanya **item** (bukan box/rangkaian) di v02.

---

## 3. Status item (otomatis dari pembelian)

```
qty_dibeli   = Σ qty pembelian berstatus Dibeli atau Diterima
qty_diterima = Σ qty pembelian berstatus Diterima
```

| Status        | Kondisi                                                       | Label contoh     |
| ------------- | ------------------------------------------------------------- | ---------------- |
| Rencana       | qty_dibeli = 0                                                | Rencana          |
| Sebagian      | 0 < qty_dibeli < qty                                          | Sebagian 2/3     |
| Dibeli        | qty_dibeli ≥ qty, qty_diterima < qty                          | Menunggu 1/3 sampai |
| Diterima      | qty_diterima ≥ qty                                            | Diterima         |
| Siap di box   | Diterima **dan** punya box **dan** "Sudah masuk box" dicentang. Rangkaian tanpa box → label "Siap", tanpa syarat box | Siap di box |

- Beli lebih dari kebutuhan (qty_dibeli > qty) boleh, muncul catatan "lebih 1".
- Pembelian dibatalkan / dihapus → status ikut turun otomatis. Kalau turun dari Diterima, centang "Sudah masuk box" ikut lepas.
- Box dihapus → item jadi "tanpa box", centang masuk box lepas.

### Status box

| Status         | Syarat                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Belum dihias   | —                                                                         |
| Sedang dihias  | —                                                                         |
| Siap dibawa    | Semua item di box Siap di box. Kalau belum: konfirmasi "Masih ada 2 item belum siap, tetap tandai?" |

Box menampilkan "3/4 item siap" otomatis; box kosong ditandai "Kosong".

---

## 4. Logika angka

Rupiah bulat, tanpa desimal.

### 4.1 Per item

```
harga_satuan_rencana = harga opsi terpilih, kalau ada; kalau tidak: estimasi_satuan
aktual_item          = Σ harga_total pembelian (Dibeli/Diterima)
sisa_qty             = max(qty − qty_dibeli, 0)
nilai_item           = aktual_item + sisa_qty × harga_satuan_rencana
estimasi_item        = qty × estimasi_satuan
selisih_item         = estimasi_item − nilai_item   (positif = hemat)   — tampil kalau sisa_qty = 0
```

Contoh: pakaian dalam butuh 3, estimasi Rp150.000/pcs. Sudah beli 2 seharga Rp260.000.
`nilai_item = 260.000 + 1 × 150.000 = Rp410.000`.

### 4.2 Per rangkaian

```
biaya_hias     = harga_paket_hias (Paket vendor) | Σ biaya_hias box (Per box/DIY) | 0 (Belum tahu)
proyeksi_total = Σ nilai_item + biaya_hias
terpakai       = Σ aktual_item + biaya_hias yang sudah dibayar
sisa_target    = target − proyeksi_total
progress_item  = item Siap di box (atau "Siap") / total item
progress_box   = box Siap dibawa / total box
```

| Kondisi                      | Tampilan                    |
| ---------------------------- | --------------------------- |
| proyeksi ≤ 90% target        | normal                      |
| 90% < proyeksi ≤ 100%        | kuning "Hampir mentok"      |
| proyeksi > 100%              | merah "Lewat Rp1.250.000"   |
| target kosong                | total saja, tanpa bar       |

### 4.3 Ringkasan semua rangkaian
Total proyeksi & terpakai, dipecah **per pihak penanggung** (Pria / Wanita / Bersama).

---

## 5. Peringatan berbasis H- (disetujui)

| Aturan                                                    | Pesan                              |
| --------------------------------------------------------- | ---------------------------------- |
| H-14 atau kurang, ada item **Rencana** atau **Sebagian**   | "5 item belum lengkap dibeli, sisa 12 hari" |
| H-7 atau kurang, ada pembelian **Dibeli** (belum diterima) | "2 paket belum sampai"             |
| H-3 atau kurang, ada box belum **Siap dibawa**             | "Box 4 & 7 belum siap"             |
| H-3 atau kurang, ada box tanpa PIC pembawa                 | "3 box belum ada pembawanya"       |
| Kapan saja: item ≥ 2 opsi produk belum dipilih             | "2 item belum dipilih produknya"   |

Tanggal rangkaian kosong → peringatan berbasis H- tidak muncul.

---

## 6. Alur pengguna

### 6.1 Setup pertama
1. Pilih rangkaian: Lamaran / Hari H / Balasan.
2. Per rangkaian: tanggal, ditanggung oleh, target (opsional), jumlah box (5 · 7 · 9 · 11 · lainnya · belum tahu), mode hias.
3. **Template item** (§7): daftar item + estimasi harga, sudah disesuaikan agama penerima; user buang centang yang tidak perlu. Item tidak otomatis masuk box.
4. Profil penerima (boleh dilewati). Kalau agama penerima belum diisi di onboarding, ditanyakan di sini juga (menulis ke data orang yang sama).
5. Selesai.

### 6.2 Belanja
1. Tampilan **Daftar Belanja** per kategori. Filter cepat: "Belum lengkap", "Menunggu kiriman", per PIC, "Kejutanku".
2. Tambah opsi produk → bandingkan → pilih.
3. "Beli semua" / "Beli langsung" / "Catat pembelian" (qty sebagian).
4. Paket sampai → tandai pembelian **Diterima**.
5. Tombol **Ukuran** selalu terlihat.

### 6.3 Menyusun box
1. Tampilan **Susunan Box**: isi tiap box + "Belum masuk box".
2. Masukkan item ke box (di desktop boleh drag & drop). Opsi "Bagi otomatis per kategori".
3. Centang "Sudah masuk box" → Siap di box. Box selesai dihias → Siap dibawa + PIC pembawa.

---

## 7. Template item & estimasi harga default (DRAFT)

> ⚠️ **Draft dari Claude**, bukan dari sheet. Harga = perkiraan kelas menengah 2026, untuk dicek ulang dengan sheet Seserahan Tracker & harga pasar. Semua bisa diedit user.

### 7.1 Prayer Set per agama (dipakai di Hari H & Balasan, sesuai agama penerima)

| Agama             | Untuk CPW (Hari H)                                              | Untuk CPP (Balasan)                                |
| ----------------- | --------------------------------------------------------------- | -------------------------------------------------- |
| Islam             | Mukena 450rb · Sajadah 200rb · Al-Qur'an 250rb · Tasbih 75rb    | Sarung 250rb · Peci 100rb · Sajadah 200rb          |
| Kristen Protestan | Alkitab 250rb · Buku renungan/Kidung 100rb                      | Alkitab 250rb · Buku renungan 100rb                |
| Katolik           | Alkitab 250rb · Rosario 100rb                                   | Alkitab 250rb · Rosario 100rb                      |
| Hindu             | Perlengkapan sembahyang 200rb _(perlu validasi)_                | Perlengkapan sembahyang 200rb _(perlu validasi)_   |
| Buddha            | Kitab Paritta 100rb · Mala/tasbih 100rb _(perlu validasi)_      | Kitab Paritta 100rb · Mala 100rb _(perlu validasi)_ |
| Konghucu          | Perlengkapan ibadah 200rb _(perlu validasi)_                    | Perlengkapan ibadah 200rb _(perlu validasi)_       |

### 7.2 Seserahan Hari H (penerima CPW)

| Kategori          | Item (qty × estimasi satuan)                                             |
| ----------------- | ------------------------------------------------------------------------ |
| Prayer Set        | sesuai §7.1                                                              |
| Make Up           | Make up set 1×1.000.000 · Kuas & spons 1×200.000                          |
| Skincare          | Skincare set 1×800.000                                                   |
| Body & Hair Care  | Body care set 1×350.000 · Hair care set 1×250.000 · Parfum 1×600.000 · Handuk 2×75.000 |
| Clothes           | Dress/gamis 1×750.000 · Kain batik/songket 1×500.000 · Piyama 1×250.000   |
| Accessories       | Tas 1×1.000.000 · Sepatu 1×600.000 · Sandal 1×200.000 · Jam tangan 1×750.000 · Dompet 1×350.000 |
| Underwear         | Set pakaian dalam 3×150.000                                              |

### 7.3 Seserahan Lamaran (penerima CPW)

| Kategori        | Item                                              |
| --------------- | ------------------------------------------------- |
| Kue & Makanan   | Kue basah 1×300.000 · Bolu/kue kering 1×300.000    |
| Buah            | Parsel buah 1×400.000                              |
| Hantaran Barang | Kain/selendang 1×300.000                           |

### 7.4 Balasan Seserahan (penerima CPP)

| Kategori             | Item                                                 |
| -------------------- | ---------------------------------------------------- |
| Kue & Makanan        | Kue khas daerah 1×400.000 · Kue kering 1×300.000      |
| Pakaian              | Kemeja/batik 1×400.000                               |
| Perlengkapan Pribadi | Parfum 1×400.000 · Ikat pinggang/dompet 1×300.000 · Sepatu 1×600.000 |
| Prayer Set           | sesuai §7.1                                          |

---

## 8. Keterhubungan dengan modul lain

```
Seserahan ──(1 baris/rangkaian, read-only, + Pihak)──▶ M3 Budget
Seserahan Lamaran ──(progress & total)──▶ M7 Pre-Wedding › Lamaran
Seserahan ──(status otomatis, bisa override)──▶ M2 Checklist
Box + PIC pembawa ──▶ M10 Checklist Hari H
Vendor Hub (Hiasan Seserahan) ──▶ vendor hias
Pengaturan › PIC ──▶ PIC pembeli & pembawa
Onboarding › agama per orang ──▶ template Prayer Set
Seserahan ──▶ M1 Dashboard
```

**M3 Budget** (dikerjakan PIC M3). Tiap rangkaian aktif = 1 baris read-only di kategori Seserahan:

| Kolom Budget   | Diambil dari                                                         |
| -------------- | -------------------------------------------------------------------- |
| Item           | "Seserahan Lamaran" / "Seserahan Hari H" / "Balasan Seserahan"        |
| **Pihak**      | ditanggung oleh (Pria / Wanita / Bersama) — **kolom baru di M3, disetujui** |
| Budget plan    | target; kalau kosong Σ estimasi_item + biaya_hias                     |
| Actual cost    | proyeksi_total                                                        |
| Total terbayar | terpakai                                                              |
| Status bayar   | Lunas kalau semua item ≥ Dibeli & hias dibayar; DP kalau terpakai > 0; selain itu Belum Dibayar |

Termasuk item kejutan (angka sama untuk kedua orang). **Mahar dikelola M3**, bukan di sini.

**M2 Checklist — sinkron otomatis, bisa override.** Tugas Checklist bisa ditautkan ke sumber seserahan:

| Tugas tertaut (per rangkaian)  | Status otomatis                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| "Belanja seserahan [rangkaian]" | Belum Mulai (belum ada opsi/pembelian) → Cari Referensi (ada opsi produk) → On Progress (ada pembelian) → **Selesai** (semua item ≥ Dibeli) |
| "Hias seserahan [rangkaian]"    | Belum Mulai → Hubungi Vendor (vendor hias dipilih) → On Progress (ada box sedang dihias) → **Selesai** (semua box Siap dibawa) |

- User mengubah status tugas manual → status manual dipakai, diberi label **"manual"**, tetap tertaut. Ada tombol **"Ikuti otomatis lagi"**.
- Tugas yang ditautkan bisa tugas default dari template checklist atau tugas yang dibuat user sendiri.

**M10 Checklist Hari H.** Tiap box rangkaian **Hari H** & **Balasan** otomatis muncul di Final check: "Box 3 · dibawa Om Budi". Nama/isi box & pembawa diambil dari sini (read-only di M10); centang "sudah di lokasi" milik M10.

**M7 Pre-Wedding.** Baris "seserahan" di acara Lamaran menampilkan progress & total, tombol ke sini.

**M1 Dashboard.** Rangkaian terdekat, H-, % siap, proyeksi vs target, jumlah peringatan.

### Perubahan yang dibutuhkan di modul/spec lain

| Modul / bagian      | Perubahan                                                                 |
| ------------------- | ------------------------------------------------------------------------- |
| SPEC §5.1 Onboarding | Tambah langkah **agama per orang** (diri & pasangan, boleh tidak diisi)   |
| SPEC §8 Model data  | Agama di `WeddingMember`/data pasangan                                    |
| M3 Budget           | Kolom **Pihak**; baris read-only dari Seserahan; **Mahar** pindah ke sini |
| M2 Checklist        | Field tautan ke sumber otomatis + status override manual                  |
| M10 Hari H          | Box seserahan tampil otomatis                                             |
| M7 Pre-Wedding      | Baris seserahan Lamaran read-only                                         |

---

## 9. Model data

```
Person religion (di WeddingMember / data pasangan)
  religion?  'islam' | 'protestan' | 'katolik' | 'hindu' | 'buddha' | 'konghucu' | 'tidak_diisi'

SeserahanEvent
  id, weddingId
  type              'lamaran' | 'hari_h' | 'balasan'
  isActive          boolean
  date?             date
  payer             'pria' | 'wanita' | 'bersama'
  recipientSide     'cpw' | 'cpp'
  targetBudget?     int
  decorMode         'paket' | 'per_box' | 'diy' | 'belum'
  decorVendorId?    → Vendor
  decorPackagePrice? int
  decorPackagePaid  boolean

SeserahanBox
  id, eventId, order, name
  decorCost?, decorPaid
  decorStatus       'belum' | 'proses' | 'siap'
  carrierPicId?     → Pic
  photoUrl?, notes?

SeserahanItem
  id, eventId
  boxId?            → SeserahanBox (eventId sama)
  category, name
  qty               int ≥ 1
  priority          'tinggi' | 'sedang' | 'rendah'
  estUnitPrice?     int
  packed            boolean        (Sudah masuk box)
  isSurprise        boolean
  createdBy         → User         (pemilik kejutan)
  notes?, order
  -- status, qty_dibeli, nilai_item: DIHITUNG, tidak disimpan

SeserahanItemOption     (maks 3 per item)
  id, itemId, label, url?, unitPrice?, photoUrl?, notes?
  isChosen          boolean (maks 1 per item)

SeserahanPurchase
  id, itemId
  qty               int ≥ 1
  totalPrice        int
  purchasedAt       date
  optionId?         → SeserahanItemOption
  storeOrUrl?
  buyerPicId?       → Pic
  status            'dibeli' | 'diterima' | 'dibatalkan'

RecipientProfile
  id, weddingId, side 'cpw' | 'cpp'
  fields { … ukuran & preferensi … }, custom [{label, value}]

ChecklistItem (tambahan untuk M2)
  linkedSource?     { module: 'seserahan', eventId, kind: 'belanja' | 'hias' }
  statusOverride?   status | null
```

**Akses kejutan:** item dengan `isSurprise = true` hanya dikirim lengkap ke `createdBy`; anggota lain hanya menerima agregat (jumlah & total). Ini harus ditegakkan di **server/query**, bukan hanya disembunyikan di UI.

---

## 10. Keputusan yang masih terbuka

- [ ] **Template & harga §7** masih draft Claude. Cek ulang dengan sheet Seserahan Tracker.
- [ ] **Prayer Set Hindu, Buddha, Konghucu** perlu divalidasi ke orang yang paham.
- [ ] **Nama tugas Checklist** yang ditautkan default (tergantung isi 120 tugas di M2).
- [ ] Koordinasi dengan **PIC M3** soal kolom Pihak, baris read-only, dan Mahar.

## 11. Di luar cakupan v02

- Integrasi marketplace (cek harga/ongkir otomatis).
- Notifikasi push / WhatsApp.
- Export PDF (ikut keputusan export di SPEC §12).
- Box atau rangkaian sebagai kejutan.

---

## 12. Implementasi UI v1

Route: **`/app/seserahan`** · kode: [`src/features/seserahan/`](../../src/features/seserahan/)

| File | Isi |
| ---- | --- |
| `types.ts` | Model data (§9) |
| `logic.ts` | Rumus murni: status item (§3), angka (§4), peringatan (§5) |
| `templates.ts` | Template item + Prayer Set per agama (§7) |
| `store.ts` | State + aksi. **Sementara disimpan di localStorage** (backend belum diputuskan, SPEC §12). Ganti implementasi di file ini saja |
| `components/` | `SeserahanApp` (halaman), `BoxBoard`, `ItemSheet`, `Sheets` (box, pengaturan, profil), `Setup` |

Responsif:
- **Mobile:** tab rangkaian bisa di-swipe, ringkasan budget di atas list, tombol **+ Item** melayang, form = bottom sheet.
- **Desktop (≥1024px):** list di kiri, ringkasan budget + peringatan sticky di kanan, form = panel samping.

Sementara (sampai modul lain ada):
- **"Lihat sebagai Bride/Groom"** di header = simulasi login, untuk menguji mode kejutan.
- Daftar PIC = data contoh; nantinya dari Pengaturan › PIC.
- Vendor hias = teks bebas; nantinya pilih dari Vendor Hub.
- Agama & nama diisi di setup/profil; nantinya dibaca dari onboarding.
- Pertama kali dibuka, halaman memuat **data contoh**. "Atur ⚙️ › Mulai dari nol" membuka setup.

Belum dikerjakan di v1:
- Saran "Ganti item Prayer Set sesuai agama baru?" saat agama diubah (§2.6).
- Integrasi ke Budget, Checklist M2, M10, M7, Dashboard (modulnya belum ada).
- Drag & drop item ke box di desktop (sekarang lewat pilihan box).
- Upload foto box / opsi produk.
