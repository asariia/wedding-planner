# Spek 1 — Wedding Checklist

> **Status:** draft untuk direview. Turunan dari M2 di [SPEC.md](../SPEC.md).
> **Branch:** `fitur/naa-wedding-checklist`
> **Aturan penulisan:** hanya berisi hal yang diminta langsung atau sudah tertulis di SPEC.md. Hal yang belum diputuskan ada di bagian 12, tidak diasumsikan.

---

## 1. Tujuan

Membantu calon pengantin merencanakan pernikahan lewat satu daftar yang rapi, **supaya tidak ada yang terlewat**.

**Objective yang harus terpenuhi**
1. Mudah dipakai (user-friendly): menambah, mengubah, dan mencentang item cepat dan jelas.
2. Kategori dan kebutuhan yang diinput sesuai, sehingga checklist berfungsi sebagai catatan yang benar-benar membantu.
3. Summary membuat user langsung tahu: berapa total item, berapa yang sudah selesai, dan apa yang belum.

## 2. Pengguna

**Calon pengantin** yang sedang merencanakan pernikahan (bride/groom to be, sesuai role Owner/Partner di SPEC.md).

Kebutuhan mereka: melihat semua yang harus disiapkan, tahu mana yang sudah beres, dan tahu mana yang mendekati atau melewati deadline.

## 3. Data Tiap Item

| Field | Isi | Keterangan |
| --- | --- | --- |
| Kategori | Pilihan | Dari daftar default (bagian 6) |
| Kebutuhan | Teks | Nama kebutuhan/tugas, mis. "Booking venue" |
| Status progres | Pilihan | **Belum Mulai · Cari Referensi · Hubungi Vendor · On Progress · Selesai** |
| Deadline | Tanggal | Dipakai untuk hitungan mundur |
| Hitungan mundur | Otomatis | Dihitung dari deadline, tidak diinput (bagian 5) |
| Daftar referensi | Daftar | Opsional. Lihat "Daftar referensi per kebutuhan" di bawah |
| Nama vendor | Teks | Opsional. Vendor yang dipilih (bisa diisi dari referensi) |
| Kontak vendor | Teks | Opsional |
| Link sosial media | URL | Opsional |
| Catatan | Teks | Opsional |

Item dianggap **"sudah tercentang / selesai"** jika statusnya **Selesai**. Tidak ada checkbox terpisah, supaya status dan centang tidak bisa saling bertentangan.

### Daftar referensi per kebutuhan

Tiap kebutuhan punya **daftar referensi sendiri**. Contoh: kebutuhan "Beli cincin nikah" berisi beberapa toko cincin yang ingin dikunjungi atau dibandingkan.

| Aspek | Aturan |
| --- | --- |
| Isi satu referensi | **Nama toko/vendor** (wajib), kontak, link sosial media, catatan |
| Kapan tersedia | **Selalu**, di semua status. Tidak terkunci pada status Cari Referensi |
| Aksi | Tambah, ubah, dan hapus referensi |
| Pilih jadi vendor | Satu referensi bisa dipilih sebagai vendor. Nama, kontak, dan link sosmed referensi itu **disalin** ke field vendor kebutuhan |
| Referensi terpilih | Ditandai "Vendor terpilih". Hanya satu per kebutuhan. Bisa dibatalkan |
| Tampilan di daftar | Baris kebutuhan menampilkan "Referensi (n)" berisi nama-namanya, dengan tanda ✓ pada yang terpilih. Di Card muncul "n referensi" |
| Pengingat | Kebutuhan berstatus Cari Referensi yang belum punya referensi menampilkan tombol "+ Tambah referensi toko" |

Field vendor tetap bisa diisi manual tanpa daftar referensi.

## 4. Summary

Ditampilkan di bagian atas halaman checklist.

| Angka | Arti |
| --- | --- |
| Total item | Jumlah semua item |
| Selesai | Jumlah item berstatus Selesai |
| Belum selesai | Total dikurangi Selesai |
| Persentase | Selesai ÷ Total |
| Progres per kategori | Selesai / total di tiap kategori |
| Terlambat | Item belum Selesai yang deadline-nya sudah lewat |

Angka summary berubah langsung saat status item diubah, tanpa refresh halaman.

## 5. Hitungan Mundur

Dihitung **per item**, dari deadline.

| Kondisi | Tampilan |
| --- | --- |
| Deadline di masa depan | `H-14` (sisa 14 hari) |
| Deadline hari ini | `Hari ini` |
| Deadline sudah lewat dan belum Selesai | `Terlambat 3 hari` |
| Status Selesai | Hitungan mundur tidak ditampilkan |
| Deadline kosong | Tidak ada hitungan mundur |

## 6. Kategori Default

Diambil dari SPEC.md (12 kategori):

1. Persiapan Awal
2. Legal & Administrasi
3. Venue & Acara
4. Dokumentasi
5. Mahar & Cincin
6. Seserahan
7. Bride & Groom Attire
8. Beauty & Treatment
9. Keluarga & Wedding Party
10. Undangan & Tamu
11. Catering & Hidangan
12. Souvenir

Kategori ini hanya titik awal. User bisa mengubahnya (bagian 7).

## 7. Kelola Kategori dan Kebutuhan

**Keputusan:** user boleh menambah, mengubah, dan menghapus **kategori** maupun **kebutuhan**.

### Kategori

| Aksi | Aturan |
| --- | --- |
| Tambah | User memberi nama kategori baru. Kategori baru langsung bisa dipilih di form kebutuhan |
| Ubah nama | Semua kebutuhan di kategori itu ikut memakai nama baru |
| Hapus | **Ditolak selama kategori masih berisi kebutuhan.** User harus memindahkan atau menghapus kebutuhannya dulu. Pesan penolakan menyebut jumlah kebutuhan yang tersisa |
| Kategori default | **Semua boleh diubah dan dihapus**, sama seperti kategori buatan user |

### Kebutuhan

| Aksi | Aturan |
| --- | --- |
| Tambah | Tombol "Tambah" selalu terlihat. Hanya Kategori dan Kebutuhan yang wajib diisi (lihat bagian 3) |
| Ubah | Semua field bisa diubah, termasuk memindahkan ke kategori lain |
| Hapus | Menghapus satu kebutuhan. Summary langsung menyesuaikan |

Saat menambah kebutuhan, user bisa sekaligus membuat kategori baru dari form yang sama, tanpa berpindah halaman.

## 8. Pilihan Tampilan: List dan Card

User memilih tampilan lewat pilihan **List** atau **Card** di bagian atas daftar. Data, summary, dan filter sama di kedua tampilan.

**Pilihan diingat per user:** tampilan terakhir yang dipakai dipakai lagi saat halaman dibuka berikutnya.

| | List | Card |
| --- | --- | --- |
| Bentuk | Baris per kebutuhan, dikelompokkan per kategori | Papan dengan **5 kolom, satu kolom per status** (Belum Mulai sampai Selesai) |
| Isi card | – | Kebutuhan, kategori, hitungan mundur, vendor (jika ada) |
| Ubah status | Pilihan status di tiap baris | **Drag and drop card ke kolom status lain** |

**Aturan drag and drop**
- Memindahkan card ke kolom lain **mengubah statusnya** ke status kolom itu.
- Memindahkan card ke kolom **Selesai** membuat item dihitung selesai, dan summary berubah langsung.
- Memindahkan card keluar dari kolom Selesai membuat item kembali dihitung belum selesai.
- Drag and drop hanya mengubah status. Kategori tidak berubah, dan kategori tetap terlihat di card.

## 9. Cerita Penggunaan

Dibuat dari sudut pandang calon pengantin untuk memastikan alurnya mudah.

**A. Pertama kali membuka**
Layar tidak kosong. Checklist sudah berisi kebutuhan default per kategori. Summary langsung menunjukkan `0 dari N selesai`, jadi user tahu seluas apa yang harus disiapkan.

**B. Menambah kebutuhan**
Tombol "Tambah" selalu terlihat. Form hanya mewajibkan **Kategori** dan **Kebutuhan**. Deadline, vendor, sosmed, dan catatan boleh diisi nanti.

**C. Memperbarui progres**
Status bisa diganti langsung dari daftar (satu ketukan), tanpa membuka form lengkap. Saat status jadi Selesai, summary ikut berubah.

**D. Mengecek apa yang mendesak**
Item terlambat dan item dengan deadline terdekat mudah dikenali lewat hitungan mundur.

**E. Mencari kontak vendor**
Nama dan kontak vendor terlihat di item tanpa harus mencari di tempat lain.

**F. Memeriksa progres keseluruhan**
Cukup melihat summary di atas: total, selesai, belum selesai, persen, dan terlambat.

**G. Menambah kategori dan kebutuhan sendiri**
User membuat kategori baru (mis. "Honeymoon") lalu menambah kebutuhan di dalamnya. Kategori default yang tidak relevan bisa dihapus setelah kosong.

**H. Memantau lewat papan card**
User beralih ke Card, melihat sekilas apa yang masih di Belum Mulai dan apa yang On Progress, lalu menggeser card yang sudah dikerjakan ke kolom berikutnya.

**I. Mencari referensi toko**
User memindahkan "Beli cincin nikah" ke Cari Referensi, membukanya, lalu mencatat tiga toko cincin lengkap dengan kontak, sosmed, dan catatan (mis. "ada promo"). Setelah berkunjung, user memilih satu toko sebagai vendor, dan nama serta kontaknya terisi otomatis di kebutuhan itu.

## 10. Kemudahan Penggunaan (User-Friendly)

- **Mobile-first:** semua fungsi bisa dipakai penuh di HP (lihat bagian 3 SPEC.md). Mobile menampilkan card per item, desktop menampilkan tabel. Form tambah/edit berupa bottom sheet di mobile dan modal di desktop.
- Tombol dan area ketuk minimal **44px** di mobile.
- Bahasa Indonesia santai, istilah lokal (H-, seserahan, dll).
- Format tanggal `28 Nov 2026`.
- Field opsional tidak boleh menghalangi penyimpanan item.
- Desain mengikuti token di `src/app/globals.css`.

## 11. Kriteria Selesai

- [ ] Item bisa ditambah, diubah, dan dihapus dengan semua field di bagian 3.
- [ ] Status memakai 5 pilihan yang disebutkan, dan bisa diubah langsung dari daftar.
- [ ] Hitungan mundur tampil sesuai tabel bagian 5.
- [ ] Summary menampilkan semua angka di bagian 4 dan ikut berubah saat data berubah.
- [ ] Kategori default terisi saat pertama dibuka.
- [ ] Nyaman dipakai di lebar 360px dan 1440px.
- [ ] Field vendor menyimpan nama + kontak, dan link sosmed bisa diklik.
- [ ] Kategori bisa ditambah, diubah namanya, dan dihapus; penghapusan ditolak jika kategori masih berisi kebutuhan.
- [ ] Pilihan List/Card tersedia dan pilihan terakhir diingat per user.
- [ ] Di Card, drag and drop ke kolom status lain mengubah status dan summary.
- [ ] Tiap kebutuhan punya daftar referensi yang bisa ditambah, diubah, dan dihapus, di semua status.
- [ ] Satu referensi bisa dipilih jadi vendor, dan nama, kontak, serta sosmednya tersalin ke field vendor.
- [ ] Referensi terpilih ditandai, dan daftar referensi terlihat ringkas di baris kebutuhan.

## 12. Yang Belum Diputuskan

Hal berikut **tidak diasumsikan** dan perlu jawabanmu sebelum dikerjakan:

1. **Isi daftar kebutuhan default.** SPEC.md menyebut 120 item default dari spreadsheet, tapi daftarnya belum ada di repo. Mau pakai daftar spreadsheet apa adanya, atau disusun ulang bersama?
2. **Penyimpanan data.** SPEC.md masih membuka pilihan Supabase vs localStorage. Spek 1 belum bisa menentukan cara menyimpan sebelum ini diputuskan. Ini juga menentukan bagaimana "diingat per user" untuk pilihan tampilan dijalankan.
3. **Fitur dari SPEC.md yang tidak disebut di briefmu:** PIC per item, filter (kategori/status/PIC), tampilan "minggu ini" dan "terlambat", dan link item ke Vendor Hub. Masuk Spek 1 atau ditunda?
4. **Deadline wajib atau opsional?** Item tanpa deadline tidak punya hitungan mundur.
5. **Tampilan List per kategori:** dikelompokkan per kategori (bisa dilipat) atau satu daftar panjang dengan filter?
6. **Drag and drop di HP.** Layar sentuh butuh cara menggeser (mis. tekan lama). Perlu juga cara mengubah status tanpa drag di Card (mis. menu di card)? Belum diputuskan.
7. **Nama kategori kembar.** Boleh ada dua kategori dengan nama sama, atau ditolak?
8. **Urutan card dalam satu kolom.** Mengikuti deadline terdekat, urutan dibuat, atau bisa diatur user?
9. **Memilih referensi saat field vendor sudah terisi.** Menimpa isi yang ada, atau meminta konfirmasi dulu? (Preview saat ini menimpa langsung.)
10. **Mengubah atau menghapus referensi yang sedang terpilih.** Apakah field vendor ikut berubah? (Preview saat ini: vendor adalah salinan, jadi tidak ikut berubah.)
11. **Status otomatis.** Apakah status kebutuhan ikut berubah saat referensi dipilih (mis. ke Hubungi Vendor)? (Preview saat ini: tidak berubah.)
12. **Batas jumlah referensi** per kebutuhan, dan **urutan** referensi dalam daftar. (Preview saat ini: tanpa batas, urut sesuai input.)
13. **Membatalkan centang.** Lingkaran centang di List menandai Selesai. Saat dibatalkan, status kembali ke apa? (Preview saat ini: Belum Mulai.)

### Sudah diputuskan (sebelumnya terbuka)
- Daftar referensi per kebutuhan: isi **nama + kontak + link sosmed + catatan**, **selalu tersedia** di semua status, dan satu referensi **bisa dipilih jadi vendor**.
- Tambah/ubah/hapus kategori sendiri: **boleh**, semua kategori termasuk default.
- Hapus kategori yang masih berisi kebutuhan: **ditolak** sampai kosong.
- Drag and drop di Card: **antar kolom status** (papan Kanban).
- Pilihan tampilan List/Card: **diingat per user**.
