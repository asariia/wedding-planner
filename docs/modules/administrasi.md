# M6 · Administrasi Nikah — Spec Modul

> **Status:** draft untuk review · **Prioritas:** P1 · **Route:** `/app/administrasi`
> **Induk:** [`docs/SPEC.md`](../SPEC.md) §6 M6 · **Referensi:** sheet "Administrasi" (23 item + 2 langkah pendaftaran)

---

## 1. Tujuan

Mengubah sheet Administrasi menjadi **checklist dokumen nikah yang dikerjakan berdua** (calon pengantin wanita dan pria) dengan status yang jelas, supaya pasangan tahu persis: _dokumen apa yang sudah beres, apa yang sedang diurus, dan apa yang belum disentuh_ — sebelum mendaftar ke KUA.

**Prinsip: tiga tampilan, satu status per dokumen di layar.**
Halaman punya tiga tab: **Semua**, **Calon Pengantin Pria**, dan **Calon Pengantin Wanita**. Di dalam tiap tab, setiap dokumen hanya menampilkan **satu status** (tidak ada lagi dua kolom CPP dan CPW per dokumen).
- Tab **Calon Pengantin Pria / Wanita** menampilkan status milik pihak itu saja.
- Tab **Semua** adalah **gabungan keduanya**.

**Yang berubah dari sheet**

| Di sheet                                                  | Di web app                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------- |
| Dua kolom centang (CPP & CPW) di setiap baris             | **Tiga tab** (Semua · Pria · Wanita), satu status per baris di tiap tab    |
| Checkbox hanya centang / tidak                            | **3 status:** Belum Mulai · Sedang Berproses · Selesai                     |
| 23 item dalam satu daftar panjang                         | **Dikelompokkan** per tahap pengurusan (RT/RW → Kelurahan → KUA)           |
| Item kondisional (N5, akta cerai, izin atasan) tetap tampil dan bikin progress "kurang" | Bisa ditandai **Tidak berlaku** dan **tidak dihitung** di progress |
| Keterangan "N1, N2… diurus di Kelurahan" ada di footer    | Muncul sebagai **badge "Diurus di"** langsung di tiap item                 |
| Tidak ada tenggat, PIC, atau catatan                      | Ada tenggat, PIC, catatan                                                  |
| Baris "Lain-lain" tetap                                   | **Dokumen tambahan** buatan sendiri                                        |
| "Daftar ke KUA" cuma dropdown                             | **Milestone** dengan tanggal, plus indikator **"Siap daftar KUA"**         |

---

## 2. Tampilan: Semua · Calon Pengantin Pria · Calon Pengantin Wanita

Tab berada tepat di bawah judul halaman. Tiap tab menampilkan progress sendiri (`6/17 selesai`); tab milik user yang login diberi tanda "· kamu" (mengikuti role bride/groom saat onboarding). Tab dapat dipilih dengan klik/tap maupun keyboard (← → Home End).

| Hal                         | **Semua** (gabungan)                                                                | **Calon Pengantin Pria** / **Calon Pengantin Wanita**              |
| --------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Dokumen yang tampil         | Semua dokumen                                                                       | Hanya dokumen yang berlaku untuk pihak itu (mis. vaksin TT hanya di tab Wanita) |
| Status yang ditampilkan     | **Gabungan:** semua pihak selesai → Selesai; ada yang berjalan/selesai → Berproses; belum ada → Belum | Status pihak itu saja                                  |
| Mengetuk kotak status       | Mengubah **kedua pihak sekaligus** (hanya pihak yang berlaku untuk dokumen itu)     | Mengubah **pihak itu saja**                                        |
| "Tandai semua selesai" grup | Untuk kedua pihak                                                                   | Untuk pihak itu                                                    |
| Progress ring, bar, chip, progress grup | **Penjumlahan tab Pria + tab Wanita** (mis. Pria 0/17 + Wanita 1/18 = **1/35**) | Dihitung dari dokumen pihak itu                          |
| Filter status               | Dokumen cocok bila **salah satu** pihak berstatus itu                               | Status pihak itu                                                   |
| "Langkah berikutnya"        | Dari status gabungan                                                                | Dari status pihak itu                                              |

**Catatan penting**
- Kartu **"Siap daftar KUA"** selalu memakai tampilan **Semua**, apa pun tab yang sedang dibuka: siap hanya jika semua dokumen berlaku sudah Selesai untuk kedua pihak.
- **Tab Semua selalu representatif dari tab Pria dan Wanita.** Setiap perubahan di salah satu tab langsung tercermin di angka Semua, karena Semua adalah penjumlahan keduanya. Contoh: Wanita menyelesaikan 1 dokumen → tab Wanita **1/18**, tab Pria **0/17**, tab Semua **1/35**.
- Contoh status gabungan di baris: KTP Calon Pengantin Pria sudah Selesai, milik Calon Pengantin Wanita belum → di tab **Semua** baris tampil **Berproses** dengan keterangan kecil _"Pria selesai"_; di tab Pria **Selesai**; di tab Wanita **Belum Mulai**.
- Angka Semua menghitung dokumen **per calon pengantin** (KTP Pria dan KTP Wanita dihitung dua dokumen), sehingga total Semua = total Pria + total Wanita. Teks di ringkasan menjelaskannya: _"Gabungan: 17 dokumen Pria + 18 dokumen Wanita"_.
- Di **panel detail** (§3.5), tab Semua menampilkan penjelasan: _"Saat ini: Calon Pengantin Pria Selesai · Calon Pengantin Wanita Belum Mulai"_, supaya status gabungan tidak membingungkan.

---

## 3. Struktur Halaman & Perilaku

### 3.1 Header ringkasan (mengikuti tab)
- Progress ring besar `selesai / berlaku` dan teks _"14 dari 18 dokumen selesai"_, satu progress bar.
- Chip hitungan: `✓ Selesai` · `◐ Berproses` · `○ Belum` · `— Tidak berlaku`.
- **Kartu "Siap daftar KUA":** berubah dari _"Belum siap — 7 dokumen lagi"_ menjadi _"Siap daftar! 🎉"_ (selalu gabungan, lihat §2).
- **Kartu "Langkah berikutnya":** 1–2 dokumen paling mendesak di tab aktif (terlambat dulu, lalu berproses, lalu belum).

### 3.2 Toolbar
- **Filter status:** Semua status · Belum · Berproses · Selesai.
- **Cari** nama dokumen, kode formulir (mis. "N1"), atau tempat pengurusan.
- Tombol **+ Tambah dokumen**.

### 3.3 Daftar dokumen (dikelompokkan, bisa collapse)
Tiap grup punya header: nama grup · mini progress · tombol **"Tandai semua selesai"**.

| # | Grup                         | Item (dari sheet)                                                                                                                                                                                       |
| - | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | **Tingkat RT/RW**            | Surat pengantar dari RT/RW                                                                                                                                                                              |
| 2 | **Fotokopi dokumen**         | KTP · KK · Akta Kelahiran · Ijazah terakhir · KTP orang tua · Buku Nikah orang tua · KTP 2 orang saksi nikah                                             |
| 3 | **Surat Kelurahan / Desa**   | Pengantar nikah (**N1**) · Permohonan kehendak nikah (**N2**) · Permohonan pencatatan isbat (**N3**) · Persetujuan kedua calon pengantin (**N4**) · Izin orang tua (**N5**)\* · Akta Cerai\* · Akta Kematian (**N6**)\* · Rekomendasi Nikah (**N10**)\* |
| 4 | **Perlengkapan**             | Foto latar biru (2×3 = 4 lembar, 4×6 = 1 lembar) · Meterai 10.000                                                                                                                                       |
| 5 | **Kesehatan**                | Surat Keterangan Sehat · Keterangan sudah vaksin TT (hanya muncul di tab Wanita) · Sertifikat **ELSIMIL** (SIGA mobile)                                                                                                 |
| 6 | **Pendaftaran & Lainnya**    | Daftar Online (simkah4.kemenag.go.id) · Surat Izin Atasan\* (calon TNI/POLRI) · dokumen tambahan                                                                                                        |
| ★ | **Daftar ke KUA & Bimbingan** | Daftar ke KUA · Bimbingan pranikah _(lihat §4)_                                                                                                                                                         |

`*` = **kondisional** (lihat §3.5). Isi item tidak diubah dari sheet, hanya diurutkan sesuai alur pengurusan.

### 3.4 Status

| Status              | Ikon | Arti                                          | Hitung di progress |
| ------------------- | ---- | --------------------------------------------- | ------------------ |
| **Belum Mulai**     | ○    | Belum diurus                                  | 0                  |
| **Sedang Berproses**| ◐    | Sudah dimulai (mis. sudah ke RT, menunggu TTD)| 0 _(keputusan: tidak dihitung)_ |
| **Selesai**         | ✓    | Dokumen sudah di tangan / sudah diserahkan    | 1                  |
| **Tidak berlaku**   | —    | Kondisional yang tidak relevan                | dikeluarkan dari total |

**Interaksi tiga-status yang tetap terasa seperti centang:**
- **Tap sekali** pada kotak → langsung **Selesai**.
- **Tap lagi** → kembali **Belum Mulai**.
- **Panah kecil di sebelahnya** → menu 4 pilihan (Belum / Berproses / Selesai / Tidak berlaku).
- Status selalu ditampilkan dengan **ikon + teks**, bukan warna saja (aksesibilitas).
- Efek ketukan bergantung pada tab (lihat §2): tab Semua mengubah kedua pihak, tab pihak mengubah pihak itu.

### 3.5 Item kondisional & profil administrasi
Item bertanda `*` punya syarat. Ada **kartu "Profil Administrasi"** (4 toggle, bisa diubah kapan saja):

| Pertanyaan                               | Mengatur item                         |
| ---------------------------------------- | ------------------------------------- |
| Ada calon pengantin berusia < 21 tahun?  | Izin orang tua **(N5)**               |
| Ada yang berstatus duda / janda?         | Akta Cerai · Akta Kematian **(N6)**   |
| Mendaftar di KUA yang tidak sesuai alamat?| Rekomendasi Nikah **(N10)**          |
| Ada calon yang TNI / POLRI?              | Surat Izin Atasan                     |

Jawaban "Tidak" → item otomatis **Tidak berlaku** di semua tab (tampil redup, status terkunci). Jawaban "Ya" → item aktif dan wajib, dengan status terakhir yang tersimpan.

### 3.6 Dokumen tambahan
Pengganti baris "Lain-lain". Pengguna bisa **menambah** dokumen sendiri (nama, kelompok, "Diurus di", dan **muncul di tampilan**: kedua calon pengantin / Pria saja / Wanita saja), **mengubah namanya**, dan **menghapusnya**. Dokumen bawaan tidak bisa dihapus, hanya ditandai Tidak berlaku. Dokumen tambahan berlabel "Tambahan".

### 3.7 Panel detail (bottom sheet di mobile, panel samping di desktop)
Dibuka dengan mengetuk nama dokumen.

| Field            | Tipe                                                                 |
| ---------------- | -------------------------------------------------------------------- |
| Nama dokumen     | teks (hanya bisa diedit untuk dokumen tambahan)                      |
| Status           | 4 pilihan; mengikuti tab aktif (tab Semua = gabungan, mengubah keduanya) |
| **Diurus di**    | badge: RT/RW · Kelurahan · Kecamatan · KUA · Online · Mandiri        |
| Kode formulir    | `N1`–`N10` (opsional, hanya bawaan)                                   |
| Tenggat          | tanggal → ditampilkan "5 hari lagi" / "Hari ini" / "Terlambat 3 hari"|
| PIC              | teks bebas (nanti: pilihan dari daftar PIC, lihat §11)               |
| Catatan          | teks (mis. "KTP bapak masih dibawa Ibu")                              |
| Lampiran         | foto/scan dokumen — **P2** (butuh storage)                            |

> **Tenggat:** idealnya dihitung "H-" dari tanggal nikah. Selama tanggal nikah belum tersedia (butuh onboarding), tenggat dihitung terhadap hari ini.

### 3.8 Footer
Teks keterangan dari sheet, dibuat interaktif: **"N1, N2, N3, N4, N6, N10 diurus di Kantor Kelurahan"** + tombol **Buka SIMKAH ↗** (`https://simkah4.kemenag.go.id/`).

---

## 4. Langkah KUA & Bimbingan Pranikah

Dua baris terakhir di sheet (dropdown "Not yet") dijadikan **milestone**, tampil beda dari dokumen biasa (kartu lebar). Milestone **tidak terpengaruh tab** karena didaftarkan sebagai pasangan.

| Milestone              | Status                                | Field tambahan                                         |
| ---------------------- | ------------------------------------- | ------------------------------------------------------ |
| **Daftar ke KUA**      | Belum · Berproses · Selesai           | Tanggal daftar                                          |
| **Bimbingan pranikah** | Belum · Berproses · Selesai           | Tanggal sesi                                            |

- Milestone **Daftar ke KUA** terkunci secara lunak: jika dokumen wajib belum beres, tampil konfirmasi _"Masih ada 7 dokumen belum selesai. Tetap tandai?"_ (tidak diblokir, hanya diingatkan).
- Petunjuk di kartu: **mendaftar umumnya paling lambat 10 hari kerja sebelum akad** (aturan umum KUA — **cek ke KUA setempat**, bisa berbeda).

---

## 5. Responsif

| Mobile (< 768px)                                                                                             | Desktop (≥ 1024px)                                                             |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Tab ditumpuk vertikal (3 baris), tiap tab memuat nama lengkap + progress                                     | Tab 3 kolom sejajar                                                            |
| **Card** per dokumen: nama, badge "Diurus di", satu tombol status                                            | **Tabel** meniru sheet asli: kolom Dokumen · Diurus di · Status                |
| Grup = accordion dengan header progress                                                                       | Grup = section dengan header baris berwarna                                    |
| Detail dokumen = **bottom sheet** full-height                                                                 | Detail dokumen = **panel samping**                                             |
| Tombol sentuh ≥ 44px                                                                                          | Navigasi keyboard penuh (Tab / Space / Enter / Esc, panah di tab)              |

Wajib dites di lebar **360px** dan **1440px**.

---

## 6. Sentuhan "Masterpiece"

1. **"Langkah berikutnya"** — satu kartu yang menunjuk 1–2 dokumen paling mendesak di tab aktif.
2. **Satu klik untuk grup** — _"Tandai semua selesai"_ per grup.
3. **Perayaan halus saat siap** — kartu "Siap daftar KUA" berubah dengan animasi singkat (hormati `prefers-reduced-motion`).
4. **Penjelasan status gabungan** — di panel detail tab Semua, rincian per pihak ditampilkan agar jelas kenapa status "Berproses".
5. **Tab milik kamu ditandai** — "· kamu" pada tab sesuai role, supaya tidak salah centang.
6. **Aktivitas bersama** — _"Dimas menandai KK selesai · 2 jam lalu"_ (butuh backend; **P2**).
7. **Tautan keluar yang berguna** — tombol langsung ke SIMKAH.
8. **Empty state** hangat, mis. _"Tidak ada dokumen di filter ini. Semua sudah selesai 🎉"_.
9. **Ingatkan sebelum terlambat** — dokumen lewat tenggat tampil "Terlambat 3 hari" dan naik ke "Langkah berikutnya"; nanti juga di "to-do minggu ini" Dashboard.

---

## 7. Keterhubungan Modul

```
Tanggal nikah ──▶ H- tenggat tiap item (setelah onboarding ada)
Role bride/groom ──▶ tab "· kamu"
PIC ──▶ kolom PIC (nanti: pilihan dari daftar PIC di Pengaturan)
Administrasi ──▶ Dashboard : progress ring + "Siap daftar KUA" + item terlambat (tampilan Semua)
Administrasi ──▶ Budget    : (opsional P2) biaya administrasi (meterai, fotokopi, vaksin) → kategori "Administrasi & Legal"
Administrasi ──▶ Checklist : item Checklist kategori "Legal & Administrasi" menautkan ke modul ini (tidak diinput dua kali)
```

---

## 8. Model Data

Status **disimpan per pihak** (agar tab Pria/Wanita bisa berdiri sendiri), tetapi **ditampilkan satu per dokumen** sesuai tab.

```ts
type Status = "belum" | "proses" | "selesai" | "na";   // na = tidak berlaku
type Party  = "cpp" | "cpw";
type View   = "all" | Party;                            // tab yang aktif

type AdminDocument = {
  id: string;
  weddingId: string;
  group: "rt-rw" | "fotokopi" | "kelurahan" | "perlengkapan" | "kesehatan" | "pendaftaran";
  title: string;                       // "Fotokopi KTP" (tanpa keterangan CPP/CPW di nama)
  formCode?: "N1" | "N2" | "N3" | "N4" | "N5" | "N6" | "N10";
  handledAt: "RT/RW" | "Kelurahan" | "Kecamatan" | "KUA" | "Online" | "Mandiri";
  appliesTo: "both" | Party;           // dokumen muncul di tab mana
  conditionKey?: "under21" | "divorcedOrWidowed" | "outOfDomicile" | "military"; // terhubung ke Profil Administrasi
  cppStatus: Status;
  cpwStatus: Status;
  deadline?: string;                   // ISO date
  pic?: string;                        // nama bebas; nanti picId
  note?: string;
  isCustom: boolean;
  sortOrder: number;
};

type AdminProfile = {                  // 1 baris per Wedding
  under21: boolean;
  divorcedOrWidowed: boolean;
  outOfDomicile: boolean;
  military: boolean;
};

type AdminMilestone = {                // "Daftar ke KUA" & "Bimbingan pranikah"
  key: "daftar-kua" | "bimbingan";
  status: "belum" | "proses" | "selesai";
  date?: string;
};
```

**Status yang ditampilkan (`viewStatus`)**
```
efektif(pihak)  = "na" bila conditionKey ada dan toggle profilnya mati; selain itu status tersimpan pihak itu
tab Pria/Wanita = efektif(pihak itu)                        (null bila dokumen tidak berlaku untuk pihak itu → disembunyikan)
tab Semua       = gabungan dari efektif(cpp) dan efektif(cpw) yang berlaku:
                    semua "na"                         → "na"
                    semua (yang bukan na) "selesai"    → "selesai"
                    ada "proses" atau "selesai"        → "proses"
                    selainnya                          → "belum"
```

**Mengubah status (`applyStatus`)**
```
tab Semua       → set cppStatus dan cpwStatus (hanya pihak yang berlaku untuk dokumen)
tab Pria/Wanita → set status pihak itu saja
```

**Rumus progress** (dipakai Dashboard untuk tab Semua)
```
tab Pria / Wanita:
  dokumen berlaku = dokumen dengan viewStatus ≠ null dan ≠ "na"
  progress        = jumlah dokumen "selesai" / jumlah dokumen berlaku

tab Semua  =  PENJUMLAHAN tab Pria + tab Wanita (done, total, proses, belum, na masing-masing dijumlah)
              contoh: Pria 0/17 + Wanita 1/18 = 1/35

siapDaftarKua = progress Semua: done == total  (artinya semua dokumen berlaku selesai untuk kedua pihak)
```

**Filter status di tab Semua** memakai `matchesStatus`: dokumen cocok bila salah satu pihak yang berlaku berstatus itu.

---

## 9. Data Default (seed saat onboarding)

23 item dari sheet dimasukkan apa adanya (nama tidak diubah), dengan pemetaan:

| Item                                          | group        | appliesTo | handledAt  | formCode | kondisi            |
| --------------------------------------------- | ------------ | --------- | ---------- | -------- | ------------------ |
| Surat pengantar dari RT/RW                    | rt-rw        | both      | RT/RW      | —        | —                  |
| Fotokopi KTP / KK / Akta Kelahiran / Ijazah   | fotokopi     | both      | Mandiri    | —        | —                  |
| Fotokopi KTP / Buku Nikah (Orang tua)         | fotokopi     | both      | Mandiri    | —        | —                  |
| Fotokopi KTP 2 orang saksi nikah              | fotokopi     | both      | Mandiri    | —        | —                  |
| Surat pengantar nikah Kepala Desa/Lurah       | kelurahan    | both      | Kelurahan  | N1       | —                  |
| Surat permohonan kehendak nikah               | kelurahan    | both      | Kelurahan  | N2       | —                  |
| Surat permohonan pencatatan isbat             | kelurahan    | both      | Kelurahan  | N3       | —                  |
| Surat persetujuan kedua calon pengantin       | kelurahan    | both      | Kelurahan  | N4       | —                  |
| Surat izin orang tua                          | kelurahan    | both      | Kelurahan  | N5       | `under21`          |
| Surat Akta Cerai                              | kelurahan    | both      | Mandiri    | —        | `divorcedOrWidowed`|
| Surat Akta Kematian                           | kelurahan    | both      | Kelurahan  | N6       | `divorcedOrWidowed`|
| Surat Rekomendasi Nikah                       | kelurahan    | both      | Kecamatan  | N10      | `outOfDomicile`    |
| Foto latar biru                               | perlengkapan | both      | Mandiri    | —        | —                  |
| Meterai 10.000                                | perlengkapan | both      | Mandiri    | —        | —                  |
| Surat Keterangan Sehat                        | kesehatan    | both      | Mandiri    | —        | —                  |
| Keterangan sudah vaksin TT                    | kesehatan    | **cpw**   | Mandiri    | —        | —                  |
| Sertifikat ELSIMIL (SIGA mobile)              | kesehatan    | both      | Online     | —        | —                  |
| Daftar Online (simkah4.kemenag.go.id)         | pendaftaran  | both      | Online     | —        | —                  |
| Surat Izin Atasan (TNI/POLRI)                 | pendaftaran  | both      | Mandiri    | —        | `military`         |

> Semua dokumen muncul di tab Pria dan Wanita (`both`) kecuali vaksin TT (`cpw`). Kolom `handledAt` adalah pemetaan dari sheet dan keterangan di footer-nya.

---

## 10. Kriteria Selesai (Acceptance)

- [x] Halaman `/app/administrasi` memuat 23 item default + 2 milestone, terkelompok sesuai §3.3. Branch: `fitur/sasa-administrator`.
- [x] Ada tiga tab: **Semua**, **Calon Pengantin Pria**, **Calon Pengantin Wanita**; tiap dokumen hanya menampilkan **satu status** di tiap tab.
- [x] Tab Semua menampilkan status gabungan dan mengubah kedua pihak sekaligus; tab Pria/Wanita hanya memengaruhi pihak itu.
- [x] Dokumen khusus satu pihak (vaksin TT) hanya muncul di tab Wanita dan tab Semua.
- [x] Tap kotak mengubah status ke **Selesai**; menu memberi pilihan **Belum / Berproses / Selesai / Tidak berlaku**.
- [x] Profil Administrasi (4 toggle) mengaktifkan/menonaktifkan item kondisional di semua tab dan progress ikut berubah.
- [x] Progress ring, bar, chip, dan progress per tab konsisten dengan rumus §8; angka tab Semua selalu sama dengan jumlah tab Pria + tab Wanita.
- [x] Kartu **"Siap daftar KUA"** selalu memakai gabungan dan berubah saat semua dokumen berlaku Selesai.
- [x] Filter status dan pencarian bekerja bersamaan dengan tab.
- [x] Dokumen tambahan bisa ditambah (termasuk pilihan muncul di tab mana), diubah, dihapus; dokumen bawaan tidak bisa dihapus.
- [x] Panel detail berisi status, tenggat, PIC, catatan, dan rincian per pihak di tab Semua.
- [x] Data tersimpan di browser dan tetap ada setelah refresh; data dari build lama (satu status) dimigrasi otomatis.
- [ ] Layout card di 360px dan tabel di 1440px dicek di browser, tanpa scroll horizontal di mobile.
- [ ] Navigasi keyboard penuh (termasuk panah di tab); status tidak hanya dibedakan warna; tombol ≥ 44px di mobile (sudah dibuat, belum diuji di browser).
- [ ] Mengikuti design token `globals.css` dari design system (sementara memakai token lokal `administrasi.css`).

---

## 11. Keputusan

| Topik                         | Keputusan                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| Tampilan per pihak            | **Tiga tab: Semua · Calon Pengantin Pria · Calon Pengantin Wanita.** Di tiap tab dokumen hanya punya satu status; tab Semua = gabungan keduanya. Tidak ada kolom CPP/CPW per dokumen. |
| Nama dokumen                  | **Tanpa keterangan CPP/CPW** (mis. "Fotokopi KTP", bukan "Fotokopi KTP (CPP & CPW)"). Pembagian per pihak hanya lewat tab. |
| Angka di tab Semua            | **Penjumlahan tab Pria + tab Wanita**, supaya setiap perubahan di salah satu tab langsung terlihat di Semua. |
| Mengubah dari tab Semua       | Mengubah kedua pihak sekaligus.                                                                    |
| "Siap daftar KUA"             | Selalu dihitung dari tampilan Semua.                                                               |
| "Berproses" di progress       | Dihitung 0. Hanya "Selesai" yang menambah progress.                                                |
| Cakupan dokumen               | Versi KUA (akad) saja untuk rilis ini. Versi pemberkatan / catatan sipil ditunda.                  |
| Lampiran foto/scan            | P2, menunggu keputusan backend & storage di SPEC §12.                                              |
| Tenggat default KUA           | 10 hari kerja sebelum akad (petunjuk di kartu milestone). Teks UI menyarankan cek ke KUA setempat. |
| PIC                           | Hanya nama, sesuai SPEC §2. Tidak ada pengingat ke PIC. Sebelum modul Pengaturan (daftar PIC) ada, kolom PIC berupa teks bebas; nanti diganti pilihan dari daftar PIC. |
| Nama branch                   | `fitur/sasa-administrator` dipakai untuk M6 Administrasi (sama dengan `fitur/administrasi` di SPEC §11). |
