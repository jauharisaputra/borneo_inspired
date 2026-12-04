/**
 * BORNEO INSPIRED — Backend Google Apps Script + Google Sheets
 * Pemilik: Ferdy
 *
 * CARA PAKAI SINGKAT (lihat README.md untuk detail):
 * 1. Buat Google Sheet baru → Ekstensi → Apps Script → tempel seluruh file ini.
 * 2. Pilih fungsi `setup` → Jalankan (izinkan akses). Semua sheet & data contoh dibuat otomatis.
 * 3. Deploy → Deployment baru → Jenis: Aplikasi web
 *      Jalankan sebagai: Saya | Yang memiliki akses: Siapa saja
 * 4. Salin URL /exec ke js/config.js (API_URL).
 * 5. Ganti ADMIN_KEY di sheet "Pengaturan".
 */

const TZ = 'Asia/Jakarta';
// ID Google Sheet database (dipakai bila script tidak menempel langsung di sheet)
const SHEET_ID = '1OUj2e043HIDMvhJ6_Cyrv1I9jF1n9zovUrTL2twTwiU';
function ss_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SHEET_ID);
}
const SH = {
  PRODUK: 'Produk',
  LAYANAN: 'Layanan',
  KONSULTASI: 'Konsultasi',
  PESANAN: 'Pesanan',
  PENGATURAN: 'Pengaturan'
};

const HEADERS = {
  Produk: ['ID', 'Nama', 'Kategori', 'Deskripsi', 'Harga', 'Satuan', 'Ikon', 'Unggulan', 'Aktif'],
  Layanan: ['ID', 'Nama Paket', 'Harga', 'Satuan', 'Durasi', 'Fitur (pisahkan dengan ;)', 'Metode', 'Populer', 'Aktif'],
  Konsultasi: ['Kode', 'Waktu', 'Nama', 'WhatsApp', 'Email', 'Kota/Kecamatan', 'Alamat', 'Sumber Air',
    'Gejala/Masalah', 'Keterangan', 'Paket', 'Biaya', 'Metode', 'Jadwal Diminta', 'Status', 'Status Bayar', 'Catatan Admin'],
  Pesanan: ['Kode', 'Waktu', 'Nama', 'WhatsApp', 'Alamat', 'Item', 'Estimasi Total', 'Butuh Instalasi',
    'Catatan', 'Status', 'Catatan Admin'],
  Pengaturan: ['Kunci', 'Nilai', 'Keterangan']
};

/* =========================================================
 *  SETUP — jalankan sekali dari editor Apps Script
 * ========================================================= */
function setup() {
  const ss = ss_();
  Object.keys(HEADERS).forEach(function (name) {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]);
    }
    sh.getRange(1, 1, 1, HEADERS[name].length)
      .setFontWeight('bold').setBackground('#0b3b4f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });

  seedIfEmpty_(SH.PENGATURAN, [
    ['NAMA_USAHA', 'Borneo Inspired', 'Nama usaha yang tampil di website'],
    ['PEMILIK', 'Ferdy', 'Nama pemilik'],
    ['WHATSAPP', '6281234567890', 'Nomor WA format 62xxx (tanpa + dan spasi)'],
    ['EMAIL', '', 'Email usaha (opsional)'],
    ['ALAMAT', 'Kalimantan Barat', 'Alamat/area layanan'],
    ['JAM_OPERASIONAL', 'Senin–Sabtu, 08.00–17.00 WIB', 'Jam layanan'],
    ['BANK_INFO', 'Isi di sheet Pengaturan: Bank – No. Rekening – a.n. Ferdy', 'Info transfer untuk konsultasi berbayar'],
    ['ADMIN_KEY', 'ganti-kunci-ini-' + Math.floor(Math.random() * 1e6), 'Kunci login halaman admin — WAJIB DIGANTI'],
    ['EMAIL_NOTIFIKASI', 'TIDAK', 'Isi YA agar setiap booking/pesanan dikirim ke EMAIL']
  ]);

  seedIfEmpty_(SH.LAYANAN, [
    ['L01', 'Konsultasi Dasar', 0, 'gratis', '±20 menit', 'Chat WhatsApp atau form;Diagnosa awal dari foto/keluhan;Saran produk & langkah awal', 'Online', 'TIDAK', 'YA'],
    ['L02', 'Konsultasi Mendalam Online', 150000, 'per sesi', '60 menit', 'Video call 1 jam;Analisis foto, video & hasil uji air;Rekomendasi tertulis (PDF);Estimasi biaya (RAB) sederhana;Gratis tanya-jawab 7 hari', 'Online', 'YA', 'YA'],
    ['L03', 'Survei & Analisis Lokasi', 350000, 'per kunjungan', '2–3 jam', 'Kunjungan ke lokasi;Uji TDS, pH & zat besi di tempat;Desain sistem & RAB lengkap;Biaya dipotong dari instalasi jika lanjut;Transport luar kota menyesuaikan', 'Kunjungan', 'TIDAK', 'YA'],
    ['L04', 'Uji Lab Kualitas Air', 450000, 'per sampel', '5–10 hari kerja', 'Pengambilan & pengiriman sampel;Uji parameter fisika-kimia di lab mitra;Penjelasan hasil uji;Rekomendasi pengolahan', 'Kunjungan', 'TIDAK', 'YA'],
    ['L05', 'Konsultan Proyek', 1500000, 'mulai per proyek', 'Sesuai proyek', 'Depot air minum, sekolah, perumahan, desa;Perencanaan IPA / sanitasi komunal;Gambar kerja & RAB;Pendampingan sampai serah terima', 'Kunjungan', 'TIDAK', 'YA'],
    ['L06', 'Konsultasi Kebun Sawit Online', 250000, 'per sesi', '90 menit', 'Video call dengan pemilik/manajer kebun;Analisis peta, foto & data curah hujan;Rekomendasi tata air & kualitas air semprot;Laporan tertulis (PDF)', 'Online', 'TIDAK', 'YA'],
    ['L07', 'Survei Tata Air Kebun Sawit', 1250000, 'mulai per kunjungan', '1 hari', 'Survei kanal, pintu air & muka air tanah;Uji pH & kualitas air di lokasi;Desain tata air & RAB;Untuk kebun mandiri, plasma & perusahaan;Transport luar kota menyesuaikan', 'Kunjungan', 'TIDAK', 'YA']
  ]);

  seedIfEmpty_(SH.PRODUK, [
    ['P01', 'Filter Air Gambut 2 Tabung', 'Filter & Penjernih', 'Menjernihkan air coklat/gambut dan menetralkan pH asam. Tabung FRP + media karbon aktif & penetral.', 4500000, 'paket', 'leaf', 'YA', 'YA'],
    ['P02', 'Filter Air Sumur (Anti Besi)', 'Filter & Penjernih', 'Menghilangkan bau karat, air kuning & noda besi. Tabung FRP 1054 + manganese greensand.', 2750000, 'paket', 'filter', 'YA', 'YA'],
    ['P03', 'Water Softener', 'Filter & Penjernih', 'Mengurangi kesadahan/kapur penyebab kerak putih di keran, kloset & pemanas air.', 3250000, 'paket', 'drop', 'TIDAK', 'YA'],
    ['P04', 'Filter Housing 3 Tahap 20"', 'Filter & Penjernih', 'Sedimen + karbon blok + karbon granul untuk jalur air utama rumah.', 850000, 'set', 'filter', 'TIDAK', 'YA'],
    ['P05', 'RO Rumahan 5 Tahap 75 GPD', 'Air Minum', 'Air siap minum langsung dari keran dapur. Lengkap tangki & kran khusus.', 2100000, 'unit', 'glass', 'YA', 'YA'],
    ['P06', 'UV Sterilizer 12 GPM', 'Air Minum', 'Membunuh bakteri E. coli & mikroba tanpa bahan kimia.', 1350000, 'unit', 'sun', 'TIDAK', 'YA'],
    ['P07', 'Paket Depot Air Minum Isi Ulang', 'Paket Usaha', 'Sistem RO/ultrafiltrasi + UV + ozon untuk usaha depot. Termasuk pelatihan operasional.', 38000000, 'mulai dari', 'store', 'YA', 'YA'],
    ['P08', 'Septic Tank Biofilter 1,2 m³', 'Sanitasi & MCK', 'Septic ramah lingkungan, tidak mencemari sumur. Cocok untuk tanah gambut & air tanah dangkal.', 4800000, 'unit', 'home', 'YA', 'YA'],
    ['P09', 'Paket Renovasi MCK Sehat', 'Sanitasi & MCK', 'Kloset, saluran, septic biofilter & instalasi air bersih untuk 1 kamar mandi.', 8500000, 'mulai dari', 'home', 'TIDAK', 'YA'],
    ['P10', 'Penampungan Air Hujan (PAH)', 'Penampungan & Pompa', 'Talang, saringan awal (first-flush), filter & toren. Solusi musim kemarau.', 3900000, 'paket', 'rain', 'TIDAK', 'YA'],
    ['P11', 'Toren Air 1.050 Liter', 'Penampungan & Pompa', 'Tangki air food grade, tahan UV.', 1650000, 'unit', 'tank', 'TIDAK', 'YA'],
    ['P12', 'Pompa Pendorong Otomatis', 'Penampungan & Pompa', 'Menjaga tekanan air stabil ke seluruh keran rumah.', 1200000, 'unit', 'pump', 'TIDAK', 'YA'],
    ['P13', 'Media Karbon Aktif 25 kg', 'Media & Suku Cadang', 'Menghilangkan bau, warna & rasa. Untuk isi ulang tabung filter.', 450000, 'karung', 'box', 'TIDAK', 'YA'],
    ['P14', 'Media Manganese Greensand 25 kg', 'Media & Suku Cadang', 'Media penghilang zat besi (Fe) & mangan (Mn).', 1100000, 'karung', 'box', 'TIDAK', 'YA'],
    ['P15', 'Pasir Silika 25 kg', 'Media & Suku Cadang', 'Media penyaring kotoran & lumpur.', 75000, 'karung', 'box', 'TIDAK', 'YA'],
    ['P16', 'Alat Uji TDS & pH Digital', 'Media & Suku Cadang', 'Cek sendiri kualitas air sebelum & sesudah filter.', 185000, 'set', 'meter', 'TIDAK', 'YA'],
    ['P17', 'Paket Penyiraman Bibitan Sawit', 'Perkebunan Sawit', 'Pompa, pipa utama & sprinkler/irigasi tetes untuk pembibitan sawit (main nursery).', 6500000, 'mulai dari', 'palm', 'YA', 'YA'],
    ['P18', 'Pintu Air Kanal Kebun Gambut', 'Perkebunan Sawit', 'Pintu air / sekat kanal untuk menjaga muka air tanah gambut tetap ideal sepanjang tahun.', 4500000, 'mulai dari', 'tank', 'TIDAK', 'YA'],
    ['P19', 'Paket Air Bersih Mess Kebun', 'Perkebunan Sawit', 'Sumur/penampungan, filter air gambut & toren untuk mess karyawan atau kantor kebun.', 15000000, 'mulai dari', 'home', 'TIDAK', 'YA']
  ]);

  // format kolom harga
  ss.getSheetByName(SH.PRODUK).getRange('E2:E').setNumberFormat('#,##0');
  ss.getSheetByName(SH.LAYANAN).getRange('C2:C').setNumberFormat('#,##0');
  ss.getSheetByName(SH.KONSULTASI).getRange('L2:L').setNumberFormat('#,##0');
  ss.getSheetByName(SH.PESANAN).getRange('G2:G').setNumberFormat('#,##0');

  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  safeAlert_('Setup selesai! Jangan lupa ganti ADMIN_KEY & WHATSAPP di sheet Pengaturan, lalu Deploy sebagai Aplikasi web.');
}

function seedIfEmpty_(name, rows) {
  const sh = ss_().getSheetByName(name);
  if (sh.getLastRow() <= 1 && rows.length) {
    sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  }
}

function safeAlert_(msg) {
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { Logger.log(msg); }
}

/* =========================================================
 *  API
 * ========================================================= */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    switch (p.action) {
      case 'init':
        return json_({ ok: true, produk: getProduk_(), layanan: getLayanan_(), pengaturan: publicSettings_() });
      case 'status':
        return json_(cekStatus_(p.kode, p.wa));
      default:
        return json_({ ok: true, message: 'Borneo Inspired API aktif' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Format data tidak valid' });
  }
  try {
    switch (body.action) {
      case 'booking': return json_(simpanBooking_(body.data || {}));
      case 'order': return json_(simpanPesanan_(body.data || {}));
      case 'status': return json_(cekStatus_(body.kode, body.wa));
      case 'admin_list': return json_(adminList_(body.key));
      case 'admin_update': return json_(adminUpdate_(body));
      default: return json_({ ok: false, error: 'Aksi tidak dikenal' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* =========================================================
 *  DATA HELPERS
 * ========================================================= */
function rows_(name) {
  const sh = ss_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getDataRange().getValues();
  const head = values.shift();
  return values.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    const o = {};
    head.forEach(function (h, i) { o[h] = r[i]; });
    return o;
  });
}

function isYes_(v) { return /^(ya|yes|true|1|aktif)$/i.test(String(v).trim()); }

function settings_() {
  const out = {};
  rows_(SH.PENGATURAN).forEach(function (r) { out[String(r['Kunci']).trim()] = r['Nilai']; });
  return out;
}

function publicSettings_() {
  const s = settings_();
  delete s.ADMIN_KEY;
  delete s.EMAIL_NOTIFIKASI;
  return s;
}

function getProduk_() {
  return rows_(SH.PRODUK).filter(function (r) { return isYes_(r['Aktif']); }).map(function (r) {
    return {
      id: String(r['ID']), nama: r['Nama'], kategori: r['Kategori'], deskripsi: r['Deskripsi'],
      harga: Number(r['Harga']) || 0, satuan: r['Satuan'], ikon: r['Ikon'] || 'drop', unggulan: isYes_(r['Unggulan'])
    };
  });
}

function getLayanan_() {
  return rows_(SH.LAYANAN).filter(function (r) { return isYes_(r['Aktif']); }).map(function (r) {
    return {
      id: String(r['ID']), nama: r['Nama Paket'], harga: Number(r['Harga']) || 0, satuan: r['Satuan'],
      durasi: r['Durasi'], fitur: String(r['Fitur (pisahkan dengan ;)'] || '').split(';').map(function (s) { return s.trim(); }).filter(String),
      metode: r['Metode'], populer: isYes_(r['Populer'])
    };
  });
}

/** Bersihkan input: potong panjang & cegah formula injection */
function clean_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max || 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function cleanWa_(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.indexOf('0') === 0) d = '62' + d.slice(1);
  return d;
}

function kode_(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = '';
  for (let i = 0; i < 4; i++) r += chars.charAt(Math.floor(Math.random() * chars.length));
  return prefix + '-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + r;
}

function notify_(subject, text) {
  const s = settings_();
  if (isYes_(s.EMAIL_NOTIFIKASI) && s.EMAIL) {
    try { MailApp.sendEmail(String(s.EMAIL), subject, text); } catch (e) { Logger.log(e); }
  }
}

/* =========================================================
 *  BOOKING KONSULTASI
 * ========================================================= */
function simpanBooking_(d) {
  const nama = clean_(d.nama, 80);
  const wa = cleanWa_(d.wa);
  if (!nama) throw new Error('Nama wajib diisi');
  if (wa.length < 9) throw new Error('Nomor WhatsApp tidak valid');
  if (d.website) throw new Error('Spam terdeteksi'); // honeypot

  const paket = getLayanan_().filter(function (l) { return l.id === String(d.paketId); })[0];
  if (!paket) throw new Error('Paket konsultasi tidak ditemukan');

  const kode = kode_('BI');
  const biaya = paket.harga; // harga diambil dari sheet, bukan dari browser
  const row = [
    kode, new Date(), nama, "'" + wa, clean_(d.email, 100), clean_(d.kota, 100), clean_(d.alamat, 300),
    clean_(d.sumber, 60), clean_(Array.isArray(d.gejala) ? d.gejala.join(', ') : d.gejala, 400), clean_(d.keterangan, 1000),
    paket.nama, biaya, clean_(d.metode || paket.metode, 30), clean_(d.jadwal, 60),
    'Baru', biaya > 0 ? 'Belum Bayar' : 'Gratis', ''
  ];

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ss_().getSheetByName(SH.KONSULTASI).appendRow(row);
  } finally {
    lock.releaseLock();
  }

  notify_('[Borneo Inspired] Booking baru ' + kode,
    'Nama: ' + nama + '\nWA: ' + wa + '\nPaket: ' + paket.nama + '\nBiaya: Rp' + biaya +
    '\nMasalah: ' + row[8] + '\nKeterangan: ' + row[9]);

  const s = settings_();
  return { ok: true, kode: kode, paket: paket.nama, biaya: biaya, bankInfo: biaya > 0 ? s.BANK_INFO : '' };
}

/* =========================================================
 *  PESANAN / PERMINTAAN PENAWARAN PRODUK
 * ========================================================= */
function simpanPesanan_(d) {
  const nama = clean_(d.nama, 80);
  const wa = cleanWa_(d.wa);
  if (!nama) throw new Error('Nama wajib diisi');
  if (wa.length < 9) throw new Error('Nomor WhatsApp tidak valid');
  if (d.website) throw new Error('Spam terdeteksi');
  if (!Array.isArray(d.items) || !d.items.length) throw new Error('Keranjang kosong');

  const katalog = {};
  getProduk_().forEach(function (p) { katalog[p.id] = p; });

  let total = 0;
  const lines = [];
  d.items.slice(0, 50).forEach(function (it) {
    const p = katalog[String(it.id)];
    const qty = Math.max(1, Math.min(999, parseInt(it.qty, 10) || 1));
    if (p) {
      total += p.harga * qty;
      lines.push(qty + 'x ' + p.nama + ' @' + p.harga);
    }
  });
  if (!lines.length) throw new Error('Produk tidak valid');

  const kode = kode_('BIP');
  const row = [kode, new Date(), nama, "'" + wa, clean_(d.alamat, 300), lines.join('\n'), total,
    d.instalasi ? 'Ya' : 'Tidak', clean_(d.catatan, 1000), 'Baru', ''];

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ss_().getSheetByName(SH.PESANAN).appendRow(row);
  } finally {
    lock.releaseLock();
  }

  notify_('[Borneo Inspired] Permintaan penawaran ' + kode,
    'Nama: ' + nama + '\nWA: ' + wa + '\nItem:\n' + lines.join('\n') + '\nEstimasi: Rp' + total);

  return { ok: true, kode: kode, total: total };
}

/* =========================================================
 *  CEK STATUS (butuh kode + no WA)
 * ========================================================= */
function cekStatus_(kode, wa) {
  kode = String(kode || '').trim().toUpperCase();
  wa = cleanWa_(wa);
  if (!kode || wa.length < 9) return { ok: false, error: 'Isi kode dan nomor WhatsApp' };
  const isOrder = kode.indexOf('BIP-') === 0;
  const list = rows_(isOrder ? SH.PESANAN : SH.KONSULTASI);
  const r = list.filter(function (x) {
    return String(x['Kode']).toUpperCase() === kode && cleanWa_(x['WhatsApp']) === wa;
  })[0];
  if (!r) return { ok: false, error: 'Data tidak ditemukan. Periksa kembali kode & nomor WA.' };
  return isOrder
    ? { ok: true, jenis: 'Pesanan', kode: kode, status: r['Status'], item: r['Item'], total: r['Estimasi Total'], catatan: r['Catatan Admin'] }
    : { ok: true, jenis: 'Konsultasi', kode: kode, status: r['Status'], paket: r['Paket'], bayar: r['Status Bayar'], jadwal: r['Jadwal Diminta'], catatan: r['Catatan Admin'] };
}

/* =========================================================
 *  ADMIN
 * ========================================================= */
function checkKey_(key) {
  const real = String(settings_().ADMIN_KEY || '');
  if (!real || String(key || '') !== real) throw new Error('Kunci admin salah');
}

function fmtRows_(list) {
  return list.map(function (r) {
    const o = {};
    Object.keys(r).forEach(function (k) {
      o[k] = r[k] instanceof Date ? Utilities.formatDate(r[k], TZ, 'dd/MM/yyyy HH:mm') : r[k];
    });
    return o;
  }).reverse().slice(0, 300);
}

function adminList_(key) {
  checkKey_(key);
  return { ok: true, konsultasi: fmtRows_(rows_(SH.KONSULTASI)), pesanan: fmtRows_(rows_(SH.PESANAN)) };
}

function adminUpdate_(b) {
  checkKey_(b.key);
  const name = b.jenis === 'pesanan' ? SH.PESANAN : SH.KONSULTASI;
  const sh = ss_().getSheetByName(name);
  const data = sh.getDataRange().getValues();
  const head = data[0];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(b.kode)) {
      const f = b.fields || {};
      ['Status', 'Status Bayar', 'Catatan Admin'].forEach(function (col) {
        const c = head.indexOf(col);
        if (c > -1 && f[col] !== undefined) sh.getRange(i + 1, c + 1).setValue(clean_(f[col], 500));
      });
      return { ok: true };
    }
  }
  throw new Error('Kode tidak ditemukan');
}
