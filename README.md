# 🎯 Kuis Interaktif

Sistem kuis interaktif yang modern dan responsif dengan integrasi Google Sheets untuk menyimpan hasil kuis dan menampilkan leaderboard.

## ✨ Fitur

- **Kuis Pilihan Ganda**: 5 pertanyaan dengan 4 opsi jawaban
- **Form Input User**: Nama dan email sebelum memulai kuis
- **Progress Bar**: Menampilkan progress pengerjaan kuis
- **Skor Otomatis**: Perhitungan skor real-time
- **Integrasi Google Sheets**: Menyimpan hasil kuis secara otomatis
- **Leaderboard**: Menampilkan ranking skor tertinggi
- **Desain Responsif**: Tampilan modern dengan Tailwind CSS
- **Navigasi Keyboard**: Support arrow keys dan enter
- **Animasi**: Transisi smooth dan animasi score counting

## 🚀 Cara Instalasi

### 1. Persiapan File

1. Download semua file ke folder proyek Anda:
   - `index.html`
   - `style.css`
   - `script.js`

### 2. Setup Google Sheets & Apps Script

#### Langkah 1: Buat Google Spreadsheet
1. Buka [Google Sheets](https://sheets.google.com)
2. Buat spreadsheet baru
3. Copy **ID Spreadsheet** dari URL (contoh: `1ABC...XYZ`)
4. Rename sheet pertama menjadi `Quiz_Results`

#### Langkah 2: Setup Apps Script
1. Di Google Sheets, klik **Extensions** → **Apps Script**
2. Ganti kode default dengan isi file `google-apps-script.gs`
3. Ganti `YOUR_SPREADSHEET_ID` dengan ID spreadsheet Anda
4. Simpan script dengan nama "Kuis Interaktif Web App"

#### Langkah 3: Deploy Web App
1. Klik **Deploy** → **New Deployment**
2. Pilih **Type**: Web App
3. **Execute as**: Me
4. **Who has access**: Anyone
5. Klik **Deploy**
6. **Copy URL** yang diberikan (format: `https://script.google.com/macros/s/SCRIPT_ID/exec`)

#### Langkah 4: Update Konfigurasi
1. Buka file `script.js`
2. Ganti `YOUR_SCRIPT_ID` dengan ID script dari URL deployment
3. Simpan file

### 3. Menjalankan Kuis

1. Buka `index.html` di browser
2. Isi nama dan email
3. Mulai kuis dan nikmati pengalaman yang interaktif!

## 📁 Struktur File

```
kuis-interaktif/
├── index.html              # Halaman utama kuis
├── style.css               # Styling custom
├── script.js               # Logika kuis dan integrasi
├── google-apps-script.gs   # Kode Apps Script untuk Google Sheets
└── README.md               # Dokumentasi ini
```

## 🎮 Cara Menggunakan

### Untuk User:
1. **Input Data**: Isi nama dan email di form awal
2. **Mengerjakan Kuis**: Jawab 5 pertanyaan pilihan ganda
3. **Navigasi**: Gunakan tombol atau keyboard (arrow keys, enter)
4. **Lihat Hasil**: Skor otomatis terhitung dan tersimpan
5. **Leaderboard**: Lihat ranking skor tertinggi

### Untuk Admin:
1. **Melihat Data**: Buka Google Sheets untuk melihat semua hasil
2. **Analisis**: Data tersimpan dengan timestamp lengkap
3. **Leaderboard**: Otomatis terurut berdasarkan skor tertinggi

## ⚙️ Konfigurasi

### Mengubah Pertanyaan Kuis

Edit array `quizData` di file `script.js`:

```javascript
const quizData = [
    {
        question: "Pertanyaan Anda di sini?",
        options: ["Opsi A", "Opsi B", "Opsi C", "Opsi D"],
        correct: 0, // Index jawaban benar (0-3)
        explanation: "Penjelasan jawaban benar"
    },
    // Tambahkan pertanyaan lainnya...
];
```

### Mengubah Styling

Edit file `style.css` atau gunakan Tailwind CSS classes di `index.html`.

### Mengubah Konfigurasi Google Sheets

Edit konfigurasi di file `google-apps-script.gs`:

```javascript
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
const SHEET_NAME = 'Quiz_Results';
```

## 🔧 Troubleshooting

### Masalah Umum:

1. **Data tidak tersimpan ke Google Sheets**
   - Pastikan URL Apps Script sudah benar
   - Cek apakah Web App sudah di-deploy dengan akses "Anyone"
   - Pastikan ID Spreadsheet sudah benar

2. **Leaderboard tidak muncul**
   - Cek koneksi internet
   - Pastikan ada data di Google Sheets
   - Cek console browser untuk error

3. **Styling tidak muncul**
   - Pastikan Tailwind CSS CDN dapat diakses
   - Cek apakah file `style.css` sudah ter-load

### Debug Mode:

Buka Developer Tools (F12) di browser untuk melihat:
- Console logs untuk debugging
- Network requests ke Google Apps Script
- Error messages

## 📊 Struktur Data Google Sheets

Sheet `Quiz_Results` akan memiliki kolom:
- **A**: Nama
- **B**: Email
- **C**: Skor (0-100)
- **D**: Tanggal
- **E**: Waktu
- **F**: Total Pertanyaan
- **G**: Jawaban Benar

## 🌟 Fitur Tambahan

### Keyboard Shortcuts:
- **Arrow Left/Right**: Navigasi antar pertanyaan
- **Enter**: Submit jawaban atau lanjut ke pertanyaan berikutnya

### Responsive Design:
- Mobile-friendly
- Tablet support
- Desktop optimized

### Animasi:
- Score counting animation
- Smooth transitions
- Loading indicators

## 📝 Lisensi

Proyek ini dibuat untuk tujuan edukasi dan dapat digunakan secara bebas.

## 🤝 Kontribusi

Silakan submit issue atau pull request untuk perbaikan dan fitur tambahan.

---

**Dibuat dengan ❤️ menggunakan HTML, CSS, JavaScript, dan Google Apps Script**
