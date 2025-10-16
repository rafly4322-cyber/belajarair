# 🌊 Kuis Interaktif Siklus Air untuk Siswa SD

Sistem kuis interaktif yang komprehensif tentang siklus air untuk siswa SD kelas 4, 5, dan 6 dengan tingkat kesulitan yang berbeda-beda.

## ✨ Fitur Utama

### 🎯 **Kuis Berdasarkan Kelas**
- **Kelas 4 SD**: 20 soal (dasar dan ilustratif)
- **Kelas 5 SD**: 30 soal (mulai analitis, ada soal cerita)
- **Kelas 6 SD**: 40 soal (lebih kompleks dan literatif)

### 📚 **Jenis Soal**
- **Soal Umum**: Pertanyaan langsung tentang siklus air
- **Soal Literasi**: Cerita singkat berbasis literasi sains (25-30% dari total soal)

### 🎨 **Desain Modern**
- Tema biru muda yang lembut dan edukatif
- Logo UNRAM sebagai watermark transparan
- Animasi transisi yang smooth
- Responsif untuk semua perangkat

### 📊 **Sistem Skoring**
- Setiap jawaban benar bernilai 5 poin
- Skor maksimal: 100 poin
- Pesan motivasi berdasarkan performa

### 🗄️ **Integrasi Database**
- Menyimpan hasil ke Google Sheets
- Leaderboard real-time
- Data lengkap: nama, kelas, sekolah, skor, waktu

## 📁 Struktur File

```
kuis-siklus-air/
├── index-siklus-air.html          # Interface utama
├── style-siklus-air.css           # Styling biru muda
├── script-siklus-air.js           # Logika kuis
├── questions.js                   # Database soal
├── google-apps-script-siklus-air.gs # Backend Google Sheets
├── assets/
│   └── images/
│       └── logo-unram.png         # Logo UNRAM
└── README-SIKLUS-AIR.md           # Dokumentasi ini
```

## 🚀 Cara Instalasi

### **Langkah 1: Persiapan File**
1. Download semua file ke folder proyek
2. Pastikan logo UNRAM ada di `assets/images/logo-unram.png`

### **Langkah 2: Setup Google Sheets**
1. **Buat Google Spreadsheet** baru
2. **Copy ID Spreadsheet** dari URL
3. **Rename sheet** menjadi `Quiz_Siklus_Air`

### **Langkah 3: Setup Google Apps Script**
1. **Extensions** → **Apps Script**
2. **Copy kode** dari `google-apps-script-siklus-air.gs`
3. **Ganti `YOUR_SPREADSHEET_ID`** dengan ID spreadsheet Anda
4. **Simpan** dengan nama "Kuis Siklus Air Web App"

### **Langkah 4: Deploy Web App**
1. **Deploy** → **New Deployment**
2. **Type**: Web App
3. **Execute as**: Me
4. **Who has access**: Anyone
5. **Copy URL** deployment

### **Langkah 5: Update Konfigurasi**
1. **Buka `script-siklus-air.js`**
2. **Ganti baris 12**:
   ```javascript
   const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/SCRIPT_ID_ANDA/exec';
   ```

### **Langkah 6: Jalankan Kuis**
1. **Buka `index-siklus-air.html`** di browser
2. **Isi form** dan pilih kelas
3. **Mulai kuis** dan nikmati pengalaman edukatif!

## 📊 Struktur Data Google Sheets

| Kolom | Header | Deskripsi |
|-------|--------|-----------|
| A | Nama | Nama lengkap siswa |
| B | Kelas | Kelas yang dipilih (4, 5, 6) |
| C | Asal Sekolah | Nama sekolah |
| D | Skor | Skor akhir (0-100) |
| E | Tanggal | Tanggal submit |
| F | Waktu | Waktu submit |
| G | Total Pertanyaan | Jumlah soal (20/30/40) |
| H | Jawaban Benar | Jumlah jawaban benar |
| I | Jenis Kuis | "siklus_air" |

## 🎓 Contoh Soal

### **Kelas 4 (Dasar)**
```
Pertanyaan: "Apa yang terjadi pada air ketika dipanaskan?"
A. Air menjadi dingin
B. Air menguap menjadi uap air ✓
C. Air menjadi es
D. Air hilang
```

### **Kelas 5 (Analitis)**
```
Pertanyaan: "Apa perbedaan antara evaporasi dan transpirasi?"
A. Tidak ada perbedaan
B. Evaporasi dari air, transpirasi dari tumbuhan ✓
C. Evaporasi lebih cepat
D. Transpirasi lebih banyak
```

### **Kelas 6 (Kompleks)**
```
Pertanyaan: "Apa yang dimaksud dengan water footprint?"
A. Jejak air yang ditinggalkan
B. Total volume air yang digunakan untuk memproduksi barang dan jasa ✓
C. Volume air di sungai
D. Jumlah air hujan
```

## 📖 Soal Literasi

### **Contoh Soal Literasi:**
```
Cerita: Desa Sukamaju mengalami kekeringan. Penduduk kesulitan mendapat air bersih. 
Apa yang bisa dilakukan untuk mengatasi masalah ini?

A. Menebang pohon lebih banyak
B. Membuat sumur resapan dan menanam pohon ✓
C. Membuang sampah ke sungai
D. Menggunakan air laut untuk minum
```

## 🎨 Kustomisasi

### **Mengubah Soal**
Edit file `questions.js`:
```javascript
const questionsClass4 = [
    {
        question: "Pertanyaan Anda di sini?",
        options: ["Opsi A", "Opsi B", "Opsi C", "Opsi D"],
        correctAnswer: 1, // Index jawaban benar (0-3)
        type: "umum", // atau "literasi"
        explanation: "Penjelasan jawaban benar"
    }
];
```

### **Mengubah Styling**
Edit file `style-siklus-air.css`:
```css
/* Mengubah warna tema */
body {
    background-color: #f0f4ff; /* Ganti dengan warna lain */
}

/* Mengubah ukuran watermark */
body::before {
    width: 500px;  /* Ganti ukuran */
    height: 500px;
}
```

### **Mengubah Jumlah Soal**
Edit file `script-siklus-air.js`:
```javascript
function selectQuestionsByClass(userClass) {
    switch(userClass) {
        case '4':
            currentQuestions = [...questionsClass4.slice(0, 15)]; // 15 soal
            totalQuestions = 15;
            break;
    }
}
```

## 🔧 Troubleshooting

### **Error 500 Internal Server Error**
- Pastikan Google Apps Script sudah di-deploy
- Cek apakah URL sudah benar
- Pastikan akses "Anyone" sudah dipilih

### **Data Tidak Tersimpan**
- Cek console browser untuk error
- Pastikan spreadsheet ID sudah benar
- Cek apakah script sudah di-save

### **Logo Tidak Muncul**
- Pastikan file `logo-unram.png` ada di `assets/images/`
- Cek nama file harus tepat (case-sensitive)
- Refresh browser (Ctrl+F5)

### **Leaderboard Tidak Muncul**
- Pastikan ada data di Google Sheets
- Cek koneksi internet
- Refresh halaman

## 📱 Responsive Design

- **Desktop**: Tampilan penuh dengan semua fitur
- **Tablet**: Layout menyesuaikan dengan ukuran layar
- **Mobile**: Interface yang user-friendly untuk smartphone

## 🎯 Fitur Edukatif

### **Progress Tracking**
- Progress bar yang menunjukkan kemajuan
- Counter soal yang sedang dikerjakan
- Indikator jenis soal (umum/literasi)

### **Feedback System**
- Pesan motivasi berdasarkan skor
- Penjelasan jawaban benar
- Animasi transisi yang menarik

### **Accessibility**
- Keyboard navigation (arrow keys, enter)
- Clear typography dengan font Poppins
- High contrast colors untuk readability

## 📈 Analytics & Reporting

### **Statistik yang Tersedia**
- Total peserta per kelas
- Distribusi skor
- Rata-rata skor
- Skor tertinggi/terendah

### **Export Data**
- CSV export untuk analisis
- Backup otomatis
- Email notifikasi untuk admin

## 🌟 Keunggulan Sistem

1. **Adaptif**: Soal disesuaikan dengan tingkat kelas
2. **Interaktif**: UI yang engaging dan user-friendly
3. **Komprehensif**: Mencakup aspek kognitif dan literasi
4. **Terintegrasi**: Database real-time dengan Google Sheets
5. **Responsif**: Bekerja optimal di semua perangkat
6. **Edukatif**: Menggunakan pendekatan pembelajaran yang menyenangkan

## 📞 Support

Jika mengalami masalah atau membutuhkan bantuan:
1. Cek troubleshooting guide di atas
2. Pastikan semua file sudah sesuai
3. Verifikasi konfigurasi Google Apps Script

---

**Dibuat dengan ❤️ untuk pembelajaran sains yang menyenangkan!**

*Universitas Mataram - Kuis Interaktif Siklus Air*
