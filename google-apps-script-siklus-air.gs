/**
 * GOOGLE APPS SCRIPT - Web App untuk Kuis Siklus Air
 * 
 * INSTRUKSI INSTALASI:
 * 1. Buka Google Sheets
 * 2. Klik Extensions > Apps Script
 * 3. Ganti kode default dengan kode ini
 * 4. Simpan script dengan nama "Kuis Siklus Air Web App"
 * 5. Klik Deploy > New Deployment
 * 6. Pilih type: Web App
 * 7. Execute as: Me
 * 8. Who has access: Anyone
 * 9. Klik Deploy dan copy URL yang diberikan
 * 10. Ganti YOUR_SCRIPT_ID di script-siklus-air.js dengan ID dari URL tersebut
 * 
 * STRUKTUR GOOGLE SHEETS:
 * Buat sheet dengan nama "Quiz_Siklus_Air" dengan header:
 * - A1: Nama
 * - B1: Kelas  
 * - C1: Asal Sekolah
 * - D1: Skor
 * - E1: Tanggal
 * - F1: Waktu
 * - G1: Total Pertanyaan
 * - H1: Jawaban Benar
 * - I1: Jenis Kuis
 */

// ===========================================
// KONFIGURASI
// ===========================================

// ID Spreadsheet (ganti dengan ID spreadsheet Anda)
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';

// Nama sheet untuk menyimpan hasil kuis
const SHEET_NAME = 'Quiz_Siklus_Air';

// ===========================================
// FUNGSI UTAMA WEB APP
// ===========================================

/**
 * Fungsi utama yang dipanggil oleh Web App
 * Menangani semua request (GET dan POST)
 */
function doGet(e) {
  // Handle CORS untuk request dari browser
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Kuis Siklus Air Web App berjalan!',
      timestamp: new Date().toISOString(),
      action: 'get_leaderboard',
      data: getLeaderboardData()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Fungsi untuk menangani POST request
 * Menerima data hasil kuis dan menyimpannya ke Google Sheets
 */
function doPost(e) {
  try {
    // Parse data yang diterima
    const data = JSON.parse(e.postData.contents);
    
    // Log untuk debugging
    console.log('Data yang diterima:', data);
    
    // Validasi data
    if (!data.name || !data.class || !data.school || data.score === undefined) {
      throw new Error('Data tidak lengkap');
    }
    
    // Simpan data ke Google Sheets
    const result = saveQuizResult(data);
    
    // Return response sukses
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Data berhasil disimpan',
        data: result
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    console.error('Error processing POST request:', error);
    
    // Return response error
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ===========================================
// FUNGSI GOOGLE SHEETS
// ===========================================

/**
 * Menyimpan hasil kuis ke Google Sheets
 * @param {Object} data - Data hasil kuis dari user
 * @returns {Object} - Hasil operasi penyimpanan
 */
function saveQuizResult(data) {
  try {
    // Buka spreadsheet
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    // Buat sheet jika belum ada
    if (!sheet) {
      sheet = createQuizSheet(spreadsheet);
    }
    
    // Siapkan data untuk disimpan
    const timestamp = new Date(data.timestamp || new Date());
    const rowData = [
      data.name,                           // A: Nama
      data.class,                          // B: Kelas
      data.school,                         // C: Asal Sekolah
      data.score,                          // D: Skor
      timestamp.toLocaleDateString('id-ID'), // E: Tanggal
      timestamp.toLocaleTimeString('id-ID'), // F: Waktu
      data.totalQuestions || 20,           // G: Total Pertanyaan
      data.correctAnswers || Math.round((data.score / 100) * 20), // H: Jawaban Benar
      data.quizType || 'siklus_air'        // I: Jenis Kuis
    ];
    
    // Tambahkan data ke sheet
    sheet.appendRow(rowData);
    
    // Log sukses
    console.log('Data berhasil disimpan:', rowData);
    
    return {
      message: 'Data berhasil disimpan ke Google Sheets',
      timestamp: timestamp.toISOString(),
      row: sheet.getLastRow()
    };
    
  } catch (error) {
    console.error('Error saving to Google Sheets:', error);
    throw new Error(`Gagal menyimpan data: ${error.message}`);
  }
}

/**
 * Membuat sheet baru untuk hasil kuis
 * @param {Spreadsheet} spreadsheet - Spreadsheet object
 * @returns {Sheet} - Sheet yang baru dibuat
 */
function createQuizSheet(spreadsheet) {
  const sheet = spreadsheet.insertSheet(SHEET_NAME);
  
  // Set header
  const headers = [
    'Nama',
    'Kelas', 
    'Asal Sekolah',
    'Skor',
    'Tanggal',
    'Waktu',
    'Total Pertanyaan',
    'Jawaban Benar',
    'Jenis Kuis'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Format header
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#3b82f6');
  headerRange.setFontColor('white');
  
  // Set column widths
  sheet.setColumnWidth(1, 150); // Nama
  sheet.setColumnWidth(2, 100); // Kelas
  sheet.setColumnWidth(3, 250); // Asal Sekolah
  sheet.setColumnWidth(4, 80);  // Skor
  sheet.setColumnWidth(5, 100); // Tanggal
  sheet.setColumnWidth(6, 100); // Waktu
  sheet.setColumnWidth(7, 120); // Total Pertanyaan
  sheet.setColumnWidth(8, 120); // Jawaban Benar
  sheet.setColumnWidth(9, 120); // Jenis Kuis
  
  // Freeze header row
  sheet.setFrozenRows(1);
  
  console.log('Sheet Quiz_Siklus_Air berhasil dibuat');
  
  return sheet;
}

/**
 * Mengambil data leaderboard dari Google Sheets
 * @returns {Array} - Array data leaderboard
 */
function getLeaderboardData() {
  try {
    // Buka spreadsheet
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return [];
    }
    
    // Ambil semua data (skip header)
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // Skip header row
    const dataRows = values.slice(1);
    
    // Konversi ke format leaderboard
    const leaderboard = dataRows.map(row => ({
      name: row[0] || 'Anonymous',
      class: row[1] || '',
      school: row[2] || '',
      score: row[3] || 0,
      date: row[4] || '',
      time: row[5] || '',
      totalQuestions: row[6] || 20,
      correctAnswers: row[7] || 0,
      quizType: row[8] || 'siklus_air',
      timestamp: `${row[4]} ${row[5]}`
    }));
    
    // Sort berdasarkan skor tertinggi
    leaderboard.sort((a, b) => b.score - a.score);
    
    // Ambil top 10
    return leaderboard.slice(0, 10);
    
  } catch (error) {
    console.error('Error getting leaderboard data:', error);
    return [];
  }
}

/**
 * Fungsi untuk testing - bisa dijalankan dari Apps Script editor
 */
function testWebApp() {
  console.log('Testing Kuis Siklus Air Web App functionality...');
  
  // Test data
  const testData = {
    name: 'Test User',
    class: '5',
    school: 'SD Test',
    score: 85,
    timestamp: new Date().toISOString(),
    totalQuestions: 30,
    correctAnswers: 25,
    quizType: 'siklus_air'
  };
  
  // Test save function
  try {
    const result = saveQuizResult(testData);
    console.log('Save test result:', result);
  } catch (error) {
    console.error('Save test error:', error);
  }
  
  // Test get leaderboard
  try {
    const leaderboard = getLeaderboardData();
    console.log('Leaderboard test result:', leaderboard);
  } catch (error) {
    console.error('Leaderboard test error:', error);
  }
  
  console.log('Testing completed!');
}

// ===========================================
// FUNGSI UTILITAS
// ===========================================

/**
 * Mengirim email notifikasi ketika ada hasil kuis baru
 * @param {Object} data - Data hasil kuis
 */
function sendNotificationEmail(data) {
  try {
    const subject = `Hasil Kuis Siklus Air Baru - ${data.name}`;
    const body = `
      <h2>Hasil Kuis Siklus Air</h2>
      <p><strong>Nama:</strong> ${data.name}</p>
      <p><strong>Kelas:</strong> ${data.class}</p>
      <p><strong>Asal Sekolah:</strong> ${data.school}</p>
      <p><strong>Skor:</strong> ${data.score}%</p>
      <p><strong>Tanggal:</strong> ${new Date(data.timestamp).toLocaleString('id-ID')}</p>
      <p><strong>Jawaban Benar:</strong> ${data.correctAnswers}/${data.totalQuestions}</p>
      <p><strong>Jenis Kuis:</strong> ${data.quizType}</p>
    `;
    
    // Ganti dengan email admin Anda
    const adminEmail = 'admin@example.com';
    
    GmailApp.sendEmail(adminEmail, subject, '', {
      htmlBody: body
    });
    
    console.log('Notification email sent to:', adminEmail);
    
  } catch (error) {
    console.error('Error sending notification email:', error);
  }
}

/**
 * Membersihkan data lama (lebih dari 30 hari)
 */
function cleanupOldData() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) return;
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 30); // 30 hari yang lalu
    
    // Cari baris yang perlu dihapus (skip header)
    const rowsToDelete = [];
    
    for (let i = values.length - 1; i > 0; i--) { // Skip header
      const rowDate = new Date(values[i][4]); // Kolom tanggal
      
      if (rowDate < cutoffDate) {
        rowsToDelete.push(i + 1); // +1 karena sheet index dimulai dari 1
      }
    }
    
    // Hapus baris dari bawah ke atas
    rowsToDelete.forEach(rowIndex => {
      sheet.deleteRow(rowIndex);
    });
    
    console.log(`Cleaned up ${rowsToDelete.length} old records`);
    
  } catch (error) {
    console.error('Error cleaning up old data:', error);
  }
}

/**
 * Generate laporan statistik kuis siklus air
 * @returns {Object} - Statistik kuis
 */
function generateQuizStats() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return { error: 'Sheet tidak ditemukan' };
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    const dataRows = values.slice(1); // Skip header
    
    if (dataRows.length === 0) {
      return { error: 'Tidak ada data' };
    }
    
    const scores = dataRows.map(row => row[3]); // Kolom skor
    const classes = dataRows.map(row => row[1]); // Kolom kelas
    const totalParticipants = dataRows.length;
    const averageScore = scores.reduce((a, b) => a + b, 0) / totalParticipants;
    const highestScore = Math.max(...scores);
    const lowestScore = Math.min(...scores);
    
    // Hitung distribusi skor
    const scoreRanges = {
      '90-100': scores.filter(s => s >= 90).length,
      '80-89': scores.filter(s => s >= 80 && s < 90).length,
      '70-79': scores.filter(s => s >= 70 && s < 80).length,
      '60-69': scores.filter(s => s >= 60 && s < 70).length,
      '0-59': scores.filter(s => s < 60).length
    };
    
    // Hitung distribusi kelas
    const classDistribution = {
      'Kelas 4': classes.filter(c => c === '4').length,
      'Kelas 5': classes.filter(c => c === '5').length,
      'Kelas 6': classes.filter(c => c === '6').length
    };
    
    return {
      totalParticipants,
      averageScore: Math.round(averageScore * 100) / 100,
      highestScore,
      lowestScore,
      scoreRanges,
      classDistribution,
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error generating stats:', error);
    return { error: error.message };
  }
}

/**
 * Export data ke CSV format
 * @returns {string} - CSV data
 */
function exportToCSV() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return 'Sheet tidak ditemukan';
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // Konversi ke CSV
    const csvContent = values.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
    
    return csvContent;
    
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    return 'Error: ' + error.message;
  }
}

/**
 * Backup data ke Google Drive
 */
function backupData() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      console.log('Sheet tidak ditemukan');
      return;
    }
    
    // Buat backup dengan timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = `Backup_Kuis_Siklus_Air_${timestamp}`;
    
    // Copy sheet
    const backupSheet = sheet.copyTo(spreadsheet);
    backupSheet.setName(backupName);
    
    console.log(`Backup created: ${backupName}`);
    
  } catch (error) {
    console.error('Error creating backup:', error);
  }
}
