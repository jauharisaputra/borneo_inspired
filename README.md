# Borneo Inspired — Website Konsultasi & Solusi Air

Website untuk usaha **Borneo Inspired** (pemilik: **Ferdy**). Isinya konsultasi masalah air, katalog produk, instalasi pengolahan air, sanitasi/MCK, dan booking konsultasi berbayar.

- **Front end:** HTML, CSS, JavaScript murni (tanpa framework)
- **Database:** Google Sheets lewat Google Apps Script (gratis)
- **Hosting:** GitHub Pages, Netlify, atau hosting statis lain

## Isi folder

```
index.html          Halaman utama (publik)
admin.html          Panel admin: kelola booking & penawaran
css/style.css       Tampilan
js/config.js        ← ISI API_URL DI SINI
js/data.js          Data cadangan (mode demo) + peta gejala → solusi
js/app.js           Logika halaman utama
js/admin.js         Logika panel admin
apps-script/Code.gs Backend Google Apps Script
```

## Fitur

1. **Cek Masalah Air:** pengunjung memilih gejala (air coklat, bau karat, kerak, payau, septic penuh, dan lainnya). Website lalu menampilkan kemungkinan penyebab, produk yang cocok, dan paket konsultasi yang disarankan.
2. **Paket biaya konsultasi** (diambil dari sheet *Layanan*):
   | Paket | Biaya awal |
   |---|---|
   | Konsultasi Dasar (WA/form) | Gratis |
   | Konsultasi Mendalam Online (60 menit + laporan PDF) | Rp150.000 |
   | Survei & Analisis Lokasi (dipotong dari biaya instalasi jika lanjut) | Rp350.000 |
   | Uji Lab Kualitas Air | Rp450.000 / sampel |
   | Konsultan Proyek (depot, sekolah, desa) | mulai Rp1.500.000 |
3. **Katalog produk** dengan filter kategori dan pencarian. Pengunjung bisa menambahkan produk ke *Daftar Penawaran* lalu meminta penawaran resmi.
4. **Booking konsultasi:** data tersimpan ke sheet *Konsultasi*. Pengunjung mendapat kode booking, info transfer untuk paket berbayar, dan tombol konfirmasi WhatsApp.
5. **Cek status:** pengunjung memasukkan kode dan nomor WA untuk melihat status, status bayar, dan catatan dari admin.
6. **Panel admin** (`admin.html`): mengubah status, status bayar, dan catatan. Ada statistik singkat dan tombol WA langsung ke klien.
7. Tombol WhatsApp mengambang, tampilan responsif untuk HP, dan anti-spam (honeypot).
8. Opsional: **notifikasi email** ke pemilik setiap ada booking atau pesanan.

> Harga produk dan paket adalah **perkiraan awal**. Ubah langsung di Google Sheets tanpa menyentuh kode.

---

## Cara pemasangan (±10 menit)

### 1. Siapkan Google Sheets + Apps Script
1. Buka https://sheets.new, lalu beri nama, misalnya **Database Borneo Inspired**.
2. Buka menu **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs`, lalu tempel seluruh isi file `apps-script/Code.gs`. Simpan.
4. Pilih fungsi **`setup`** di dropdown atas, lalu klik **Jalankan**. Izinkan akses (*Lanjutan → Buka proyek → Izinkan*).
5. Kembali ke Sheets. Kini sudah ada sheet **Produk, Layanan, Konsultasi, Pesanan, Pengaturan** beserta data contoh.

### 2. Atur sheet *Pengaturan*
| Kunci | Isi |
|---|---|
| `WHATSAPP` | Nomor WA Ferdy, format `628xxxx` |
| `BANK_INFO` | Contoh: `BRI 1234-xxxx a.n. Ferdy` |
| `ADMIN_KEY` | **Wajib diganti** dengan kata sandi yang kuat |
| `EMAIL` + `EMAIL_NOTIFIKASI` | Isi `YA` jika ingin notifikasi email |
| `ALAMAT`, `JAM_OPERASIONAL` | Sesuaikan |

### 3. Deploy sebagai Web App
1. Di Apps Script, klik **Terapkan (Deploy) → Deployment baru**.
2. Pilih jenis **Aplikasi web**.
   - *Jalankan sebagai:* **Saya**
   - *Yang memiliki akses:* **Siapa saja**
3. Klik **Terapkan**, lalu salin URL yang berakhiran `/exec`.

### 4. Hubungkan website
Buka `js/config.js`, lalu isi:
```js
API_URL: 'https://script.google.com/macros/s/XXXXXXXX/exec',
WHATSAPP: '628xxxxxxxxxx',
```

### 5. Online-kan (GitHub Pages)
1. Buat repository baru, misalnya `borneo-inspired`, lalu upload semua file (kecuali folder `apps-script` jika tidak ingin dipublikasikan).
2. Buka **Settings → Pages → Branch: main / root**, lalu klik **Save**.
3. Website akan tersedia di `https://<username>.github.io/borneo-inspired/`.
4. Panel admin ada di `.../admin.html`.

---

## Mengelola data

- **Tambah/ubah produk:** edit sheet *Produk*. Kolom `Aktif` = `YA` agar tampil, kolom `Unggulan` = `YA` agar muncul di urutan atas. Pilihan ikon: `drop, leaf, filter, glass, sun, store, home, rain, tank, pump, box, meter`.
- **Ubah harga konsultasi:** edit sheet *Layanan*. Pisahkan fitur dengan titik koma `;`. Isi `Populer` = `YA` untuk memberi label "Paling dipilih".
- **Booking & pesanan** masuk otomatis ke sheet *Konsultasi* dan *Pesanan*. Statusnya bisa diubah dari `admin.html` atau langsung di sheet.

> **Penting:** setiap kali `Code.gs` diubah, lakukan **Terapkan → Kelola deployment → Edit → Versi: Baru → Terapkan** agar perubahan aktif. URL tetap sama.

## Keamanan
- Harga di booking dan pesanan dihitung ulang di server dari Google Sheets, sehingga tidak bisa dimanipulasi dari browser.
- Cek status membutuhkan **kode + nomor WA** yang cocok.
- Input dibersihkan dari formula (`=`, `+`, `-`, `@`) agar aman di Sheets.
- Jangan bagikan `ADMIN_KEY`. Ganti secara berkala.

## Mode demo
Jika `API_URL` kosong, website tetap berjalan dengan data contoh dari `js/data.js`. Muncul bilah kuning "Mode demo", dan form tidak disimpan. Mode ini cocok untuk melihat tampilan sebelum database disambungkan.
