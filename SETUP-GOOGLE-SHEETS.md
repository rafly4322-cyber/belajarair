# 🔧 Panduan Setup Google Sheets & Apps Script

## ⚠️ ERROR YANG TERJADI

Saat ini kuis mengalami error karena:
1. **Google Apps Script URL belum dikonfigurasi** (masih menggunakan `YOUR_SCRIPT_ID`)
2. **Google Sheets belum terhubung**

## 🚀 LANGKAH PERBAIKAN

### **Langkah 1: Buat Google Spreadsheet**

1. **Buka Google Sheets**: https://sheets.google.com
2. **Buat spreadsheet baru**
3. **Copy ID Spreadsheet** dari URL:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```
   Contoh: `1ABC123XYZ456...`

### **Langkah 2: Setup Google Apps Script**

1. **Di Google Sheets**, klik **Extensions** → **Apps Script**
2. **Ganti kode default** dengan isi file `google-apps-script.gs`
3. **Ganti `YOUR_SPREADSHEET_ID`** dengan ID spreadsheet Anda di baris:
   ```javascript
   const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'; // Ganti ini!
   ```
4. **Simpan script** dengan nama "Kuis Interaktif Web App"

### **Langkah 3: Deploy Web App**

1. **Klik Deploy** → **New Deployment**
2. **Pilih Type**: Web App
3. **Execute as**: Me
4. **Who has access**: Anyone
5. **Klik Deploy**
6. **Copy URL** yang diberikan (format: `https://script.google.com/macros/s/SCRIPT_ID/exec`)

### **Langkah 4: Update Konfigurasi**

1. **Buka file `script.js`**
2. **Ganti baris 12**:
   ```javascript
   // DARI:
   const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';
   
   // JADI:
   const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/SCRIPT_ID_ANDA/exec';
   ```

### **Langkah 5: Test Koneksi**

1. **Refresh halaman kuis**
2. **Isi form dan submit**
3. **Cek Google Sheets** - data seharusnya muncul

## 📊 STRUKTUR GOOGLE SHEETS

Setelah setup, sheet akan memiliki kolom:
- **A**: Nama
- **B**: Kelas  
- **C**: Asal Sekolah
- **D**: Skor
- **E**: Tanggal
- **F**: Waktu
- **G**: Total Pertanyaan
- **H**: Jawaban Benar

## 🔍 TROUBLESHOOTING

### **Error 500 Internal Server Error**
- Pastikan Google Apps Script sudah di-deploy
- Cek apakah URL sudah benar
- Pastikan akses "Anyone" sudah dipilih

### **Data Tidak Tersimpan**
- Cek console browser untuk error
- Pastikan spreadsheet ID sudah benar
- Cek apakah script sudah di-save

### **Leaderboard Tidak Muncul**
- Pastikan ada data di Google Sheets
- Cek koneksi internet
- Refresh halaman

## 📝 CONTOH KONFIGURASI

```javascript
// Di script.js
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/1ABC123XYZ456/exec';

// Di google-apps-script.gs  
const SPREADSHEET_ID = '1ABC123XYZ456_DEF789GHI012';
```

## ✅ CHECKLIST

- [ ] Google Spreadsheet dibuat
- [ ] Apps Script di-deploy sebagai Web App
- [ ] URL di script.js sudah diupdate
- [ ] Spreadsheet ID di Apps Script sudah diupdate
- [ ] Test submit kuis berhasil
- [ ] Data muncul di Google Sheets

---

**Setelah mengikuti langkah ini, semua error akan teratasi dan kuis akan berfungsi normal!**
