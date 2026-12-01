# Catatan & Prompt Lanjutan — Desain Bagian Layanan & Chemical

> Status terakhir: Bagian `#showcaseGerai` (slider mobile `3:4` tanpa *image blender* + popup lightbox gambar) sudah diterapkan.  
> Backup file sebelum perubahan `#showcaseGerai` tersimpan di folder `_backup_sebelum_ubah_gerai/` (`index.html`, `style.css`, `script.js`).

---

## 1. Kondisi Bagian `LAYANAN & CHEMICAL` Saat Ini
Lokasi kode:
- HTML: `index.html` (baris `987–1079`, `.product-services-grid`)
- CSS: `style.css` (baris `1985–2044`, `2969–2971`, `3205–3207`, `4130–4277`)

Temuan utama:
1. **Grid Desktop Bolong:** `.product-services-grid` memakai `grid-template-columns: repeat(4, 1fr)`, padahal jumlah kartu ada **6** (`Shoe Care`, `Helmet Care`, `Koper Care`, `Stroller Care`, `Topi Care`, `Bag Care`), sehingga baris kedua menyisakan 2 ruang kosong di kanan.
2. **Tampilan Kartu Masih Polos & Emoji:** Masih memakai emoji (`👟 🪖 🧳 🍼 🧢 👜`), belum seragam dengan gaya ikon SVG garis bersih di **Ekosistem Bisnis** / badge di **Konsep Gerai**, serta aspek *chemical*-nya belum terlalu menonjol.
3. **Tampilan Mobile:** Menggunakan `.mobile-slider` + `.slider-dots` dengan tinggi gambar `.ps-img` tetap (`140px` / `130px`).

---

## 2. Poin Keputusan Desain (Isi / Pilih Sebelum Eksekusi)

### A. Struktur Grid Desktop (untuk 6 kartu)
- [ ] **Opsi A — Grid 3 Kolom Simetris (`3 x 2`)** *(Rekomendasi: penuh rapi tanpa lubang kosong, kartu lebih lega)*
- [ ] **Opsi B — Bento Grid 4 Kolom** *(misal `Shoe Care` & `Bag Care` melebar 2 kolom agar pas tanpa sisa kosong)*
- [ ] Catatan lain: `...`

### B. Gaya Kartu & Isi Konten
- [ ] Ganti **emoji** dengan **ikon SVG line bersih + nomor/tag kategori** (misal `01 / SHOE CARE`) agar senada dengan bagian lain.
- [ ] Tambahkan **2–3 pill tag singkat** di bawah deskripsi (contoh: `Sneakers Cleaner`, `Unyellowing`, `Hydrophobic`) untuk menonjolkan variasi layanan & chemical-nya.
- [ ] Foto kartu sementara tetap pakai yang ada / mau diganti nanti: `...`

### C. Tampilan Mobile & Interaksi Klik
- [ ] Di mobile tetap **slider horizontal 1 kolom** (`.mobile-slider` + `.slider-dots`), rasio gambar diubah ke **`4:3`** atau **`3:4`** tanpa *image blender* (`pilih salah satu: 4:3 / 3:4`).
- [ ] Interaksi kartu:
  - [ ] Cukup kartu informatif (tanpa popup).
  - [ ] Bisa diklik membuka popup detail (daftar sub-layanan & chemical yang digunakan, senada dengan Ekosistem Bisnis).

---

## 3. Prompt Siap Pakai Saat Lanjut Nanti
Salin & kirim pesan ini setelah Anda isi pilihannya:

```text
Kita lanjutkan perombakan bagian LAYANAN & CHEMICAL (.product-services-grid di index.html & style.css) berdasarkan catatan di file "daftar update.md":
1. Struktur grid desktop: [isi Opsi A / Opsi B]
2. Gaya kartu & konten: [ikon SVG / tag / pill chemical]
3. Tampilan mobile & popup: [slider 1 kolom rasio 4:3 atau 3:4, tanpa/pakai popup detail]

Sebelum mengubah kode, buat folder backup baru untuk menyimpan index.html, style.css, dan script.js versi sebelum perubahan ini agar mudah rollback jika diperlukan, lalu eksekusi.
```
