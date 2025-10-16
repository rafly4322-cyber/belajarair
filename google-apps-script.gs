/**
 * GOOGLE APPS SCRIPT - Web App untuk Kuis Interaktif
 * 
 * INSTRUKSI INSTALASI:
 * 1. Buka Google Sheets
 * 2. Klik Extensions > Apps Script
 * 3. Ganti kode default dengan kode ini
 * 4. Simpan script dengan nama "Kuis Interaktif Web App"
 * 5. Klik Deploy > New Deployment
 * 6. Pilih type: Web App
 * 7. Execute as: Me
 * 8. Who has access: Anyone
 * 9. Klik Deploy dan copy URL yang diberikan
 * 10. Ganti YOUR_SCRIPT_ID di script.js dengan ID dari URL tersebut
 * 
 * STRUKTUR GOOGLE SHEETS:
 * Buat sheet dengan nama "Quiz_Results" dengan header:
 * - A1: Nama
 * - B1: Kelas  
 * - C1: Asal Sekolah
 * - D1: Skor
 * - E1: Tanggal
 * - F1: Waktu
 * - G1: Total Pertanyaan
 * - H1: Jawaban Benar
 */

// ===========================================
// KONFIGURASI
// ===========================================

// ID Spreadsheet (ganti dengan ID spreadsheet Anda)
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';

// Nama sheet untuk menyimpan hasil kuis
const SHEET_NAME = 'Quiz_Results';

// ===========================================
// FUNGSI UTAMA WEB APP
// ===========================================

/**
 * Fungsi utama yang dipanggil oleh Web App
 * Menangani semua request (GET dan POST)
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'ping';
    if (action === 'get_all') {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) return json({ ok: true, rows: [] });
      const values = sheet.getDataRange().getValues();
      const rows = values.slice(1).map((r, i) => ({
        rowIndex: i + 2, // sheet row number
        quizId: r[0],
        name: r[1],
        class: r[2],
        school: r[3],
        score: r[4],
        datetime: r[5],
        passed: r[6]
      }));
      return json({ ok: true, rows });
    }
    if (action === 'export_csv') {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) return json({ ok: true, csv: '' });
      const values = sheet.getDataRange().getValues();
      const csv = values.map(r => r.map(v => '"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
      return ContentService.createTextOutput(csv).setMimeType(ContentService.MimeType.CSV);
    }
    if (action === 'leaderboard') {
      return json({ ok: true, data: getLeaderboardData() });
    }
    return json({ ok: true, message: 'OK', time: new Date().toISOString() });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/**
 * Handle POST requests from the web app
 * Expects JSON body with fields:
 *   action: 'submit_quiz'
 *   name, class, school, score, timestamp, totalQuestions, correctAnswers
 */
function doPost(e) {
  try {
    const contentType = e.postData && e.postData.type;
    let payload = {};

    if (contentType === 'application/json') {
      payload = JSON.parse(e.postData.contents);
    } else {
      payload = e.parameter || {};
      if (payload.score) payload.score = Number(payload.score);
      if (typeof payload.passed === 'string') payload.passed = payload.passed === 'true';
    }

    if (!payload || !payload.action) return json({ ok: false, error: 'Invalid action' });

    if (payload.action === 'update_row') {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
      const rowIndex = Number(payload.rowIndex);
      if (!rowIndex || rowIndex < 2) return json({ ok: false, error: 'rowIndex invalid' });
      const updates = [
        payload.quizId || sheet.getRange(rowIndex,1).getValue(),
        payload.name || '',
        payload.class || '',
        payload.school || '',
        Number(payload.score) || 0,
        payload.datetime || sheet.getRange(rowIndex,6).getValue(),
        typeof payload.passed === 'boolean' ? payload.passed : sheet.getRange(rowIndex,7).getValue()
      ];
      sheet.getRange(rowIndex, 1, 1, updates.length).setValues([updates]);
      return json({ ok: true, rowIndex });
    }
    if (payload.action === 'delete_row') {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
      const rowIndex = Number(payload.rowIndex);
      if (!rowIndex || rowIndex < 2) return json({ ok: false, error: 'rowIndex invalid' });
      sheet.deleteRow(rowIndex);
      return json({ ok: true, rowIndex });
    }

    if (payload.action !== 'submit_quiz') return json({ ok: false, error: 'Invalid action' });

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];

    const submittedAt = payload.timestamp ? new Date(payload.timestamp) : new Date();
    const lulusBool = typeof payload.passed === 'boolean' ? payload.passed : (typeof payload.score === 'number' ? payload.score >= 70 : false);

    const lastRow = sheet.getLastRow();
    const nextNumber = Math.max(1, lastRow);
    const quizId = 'QZ' + ('' + (nextNumber)).padStart(3, '0');

    const values = [
      quizId,
      payload.name || '',
      payload.class || '',
      payload.school || '',
      payload.score || '',
      Utilities.formatDate(submittedAt, 'Asia/Jakarta', 'dd/MM/yyyy HH:mm'),
      lulusBool
    ];

    sheet.appendRow(values);

    return json({ ok: true, id: quizId });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/**
 * Optional: enable CORS for GET preflight
 */
// JSON helper
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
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
      data.totalQuestions || 5,            // G: Total Pertanyaan
      data.correctAnswers || Math.round((data.score / 100) * 5) // H: Jawaban Benar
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
    'Jawaban Benar'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Format header
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#4285f4');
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
  
  // Freeze header row
  sheet.setFrozenRows(1);
  
  console.log('Sheet Quiz_Results berhasil dibuat');
  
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
      totalQuestions: row[6] || 5,
      correctAnswers: row[7] || 0,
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
  console.log('Testing Web App functionality...');
  
  // Test data
  const testData = {
    name: 'Test User',
    class: '11',
    school: 'SMA Test',
    score: 85,
    timestamp: new Date().toISOString(),
    totalQuestions: 5,
    correctAnswers: 4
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
    const subject = `Hasil Kuis Baru - ${data.name}`;
    const body = `
      <h2>Hasil Kuis Interaktif</h2>
      <p><strong>Nama:</strong> ${data.name}</p>
      <p><strong>Kelas:</strong> ${data.class}</p>
      <p><strong>Asal Sekolah:</strong> ${data.school}</p>
      <p><strong>Skor:</strong> ${data.score}%</p>
      <p><strong>Tanggal:</strong> ${new Date(data.timestamp).toLocaleString('id-ID')}</p>
      <p><strong>Jawaban Benar:</strong> ${data.correctAnswers}/${data.totalQuestions}</p>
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
 * Generate laporan statistik kuis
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
    
    return {
      totalParticipants,
      averageScore: Math.round(averageScore * 100) / 100,
      highestScore,
      lowestScore,
      scoreRanges,
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error generating stats:', error);
    return { error: error.message };
  }
}
