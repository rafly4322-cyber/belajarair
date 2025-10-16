/**
 * KUIS INTERAKTIF - Script Utama
 * File ini berisi semua logika untuk menjalankan kuis interaktif
 * termasuk koneksi ke Google Sheets melalui Google Apps Script Web App
 */

// ===========================================
// KONFIGURASI DAN VARIABEL GLOBAL
// ===========================================

// URL Google Apps Script Web App (GANTI DENGAN URL ANDA)
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';

// Data kuis - Array berisi semua pertanyaan dan jawaban
const quizData = [
    {
        question: "Apa ibukota Indonesia?",
        options: ["Jakarta", "Surabaya", "Bandung", "Medan"],
        correct: 0,
        explanation: "Jakarta adalah ibukota dan kota terbesar di Indonesia."
    },
    {
        question: "Siapa presiden pertama Indonesia?",
        options: ["Soeharto", "Soekarno", "B.J. Habibie", "Megawati"],
        correct: 1,
        explanation: "Soekarno adalah presiden pertama Republik Indonesia (1945-1967)."
    },
    {
        question: "Berapa jumlah provinsi di Indonesia saat ini?",
        options: ["32", "34", "36", "38"],
        correct: 1,
        explanation: "Indonesia memiliki 34 provinsi termasuk 5 daerah khusus dan istimewa."
    },
    {
        question: "Apa nama gunung tertinggi di Indonesia?",
        options: ["Gunung Merapi", "Gunung Semeru", "Puncak Jaya", "Gunung Kerinci"],
        correct: 2,
        explanation: "Puncak Jaya (4.884 mdpl) di Papua adalah puncak tertinggi di Indonesia."
    },
    {
        question: "Bahasa resmi Indonesia adalah?",
        options: ["Bahasa Jawa", "Bahasa Indonesia", "Bahasa Melayu", "Bahasa Sunda"],
        correct: 1,
        explanation: "Bahasa Indonesia adalah bahasa resmi dan bahasa nasional Indonesia."
    }
];

// Variabel global untuk menyimpan state kuis
let currentQuestionIndex = 0;
let userAnswers = [];
let userInfo = {};
let quizStarted = false;
let quizCompleted = false;

// ===========================================
// FUNGSI UTILITAS
// ===========================================

/**
 * Menampilkan notifikasi toast
 * @param {string} message - Pesan yang akan ditampilkan
 * @param {string} type - Tipe notifikasi (success, error, info)
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 toast-enter`;
    
    // Set warna berdasarkan tipe
    switch(type) {
        case 'error':
            toast.classList.add('bg-red-500');
            break;
        case 'info':
            toast.classList.add('bg-blue-500');
            break;
        default:
            toast.classList.add('bg-green-500');
    }
    
    toast.classList.remove('hidden');
    
    // Auto hide setelah 3 detik
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

/**
 * Menampilkan loading overlay
 * @param {boolean} show - Tampilkan atau sembunyikan loading
 */
function showLoading(show = true) {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (show) {
        loadingOverlay.classList.remove('hidden');
    } else {
        loadingOverlay.classList.add('hidden');
    }
}

/**
 * Menghitung skor berdasarkan jawaban yang benar
 * @returns {number} Skor dalam persentase
 */
function calculateScore() {
    let correctAnswers = 0;
    userAnswers.forEach((answer, index) => {
        if (answer === quizData[index].correct) {
            correctAnswers++;
        }
    });
    return Math.round((correctAnswers / quizData.length) * 100);
}

/**
 * Mendapatkan pesan motivasi berdasarkan skor
 * @param {number} score - Skor dalam persentase
 * @returns {string} Pesan motivasi
 */
function getScoreMessage(score) {
    if (score >= 90) return "Luar biasa! Pengetahuan Anda sangat baik! 🌟";
    if (score >= 80) return "Bagus sekali! Anda memiliki pemahaman yang solid! 👍";
    if (score >= 70) return "Bagus! Sedikit lagi untuk mencapai sempurna! 💪";
    if (score >= 60) return "Cukup baik! Terus belajar dan berlatih! 📚";
    return "Jangan menyerah! Coba lagi untuk hasil yang lebih baik! 🎯";
}

// ===========================================
// FUNGSI UI DAN NAVIGASI
// ===========================================

/**
 * Menampilkan form input user dan menyembunyikan elemen lainnya
 */
function showUserForm() {
    document.getElementById('userForm').classList.remove('hidden');
    document.getElementById('quizContainer').classList.add('hidden');
    document.getElementById('resultsContainer').classList.add('hidden');
    document.getElementById('leaderboardContainer').classList.add('hidden');
    document.getElementById('progressSection').classList.add('hidden');
    
    // Reset state
    currentQuestionIndex = 0;
    userAnswers = [];
    userInfo = {};
    quizStarted = false;
    quizCompleted = false;
}

/**
 * Menampilkan kuis dan menyembunyikan elemen lainnya
 */
function showQuiz() {
    document.getElementById('userForm').classList.add('hidden');
    document.getElementById('quizContainer').classList.remove('hidden');
    document.getElementById('resultsContainer').classList.add('hidden');
    document.getElementById('leaderboardContainer').classList.add('hidden');
    document.getElementById('progressSection').classList.remove('hidden');
    
    quizStarted = true;
    displayQuestion();
    updateProgress();
}

/**
 * Menampilkan hasil kuis
 */
function showResults() {
    document.getElementById('userForm').classList.add('hidden');
    document.getElementById('quizContainer').classList.add('hidden');
    document.getElementById('resultsContainer').classList.remove('hidden');
    document.getElementById('leaderboardContainer').classList.add('hidden');
    document.getElementById('progressSection').classList.add('hidden');
    
    quizCompleted = true;
    displayResults();
}

/**
 * Menampilkan leaderboard
 */
function showLeaderboard() {
    document.getElementById('leaderboardContainer').classList.remove('hidden');
    loadLeaderboard();
}

/**
 * Menyembunyikan leaderboard
 */
function hideLeaderboard() {
    document.getElementById('leaderboardContainer').classList.add('hidden');
}

// ===========================================
// FUNGSI KUIS
// ===========================================

/**
 * Menampilkan pertanyaan saat ini
 */
function displayQuestion() {
    const question = quizData[currentQuestionIndex];
    const questionText = document.getElementById('questionText');
    const answerOptions = document.getElementById('answerOptions');
    
    // Update teks pertanyaan
    questionText.textContent = `${currentQuestionIndex + 1}. ${question.question}`;
    
    // Generate opsi jawaban
    answerOptions.innerHTML = '';
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = `option-btn w-full text-left p-4 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 ${userAnswers[currentQuestionIndex] === index ? 'selected' : ''}`;
        button.innerHTML = `<span class="font-medium">${String.fromCharCode(65 + index)}.</span> ${option}`;
        button.onclick = () => selectAnswer(index);
        answerOptions.appendChild(button);
    });
    
    // Update tombol navigasi
    updateNavigationButtons();
}

/**
 * Memilih jawaban untuk pertanyaan saat ini
 * @param {number} answerIndex - Index jawaban yang dipilih
 */
function selectAnswer(answerIndex) {
    userAnswers[currentQuestionIndex] = answerIndex;
    
    // Update tampilan opsi
    const options = document.querySelectorAll('.option-btn');
    options.forEach((option, index) => {
        option.classList.remove('selected');
        if (index === answerIndex) {
            option.classList.add('selected');
        }
    });
    
    // Enable tombol next/submit
    updateNavigationButtons();
}

/**
 * Update tombol navigasi berdasarkan state saat ini
 */
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    // Previous button
    if (currentQuestionIndex > 0) {
        prevBtn.classList.remove('hidden');
    } else {
        prevBtn.classList.add('hidden');
    }
    
    // Next/Submit button
    if (userAnswers[currentQuestionIndex] !== undefined) {
        if (currentQuestionIndex === quizData.length - 1) {
            nextBtn.classList.add('hidden');
            submitBtn.classList.remove('hidden');
        } else {
            nextBtn.classList.remove('hidden');
            submitBtn.classList.add('hidden');
        }
    } else {
        nextBtn.classList.add('hidden');
        submitBtn.classList.add('hidden');
    }
}

/**
 * Update progress bar dan teks progress
 */
function updateProgress() {
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    const progress = ((currentQuestionIndex + 1) / quizData.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `${currentQuestionIndex + 1} dari ${quizData.length}`;
}

/**
 * Pindah ke pertanyaan berikutnya
 */
function nextQuestion() {
    if (currentQuestionIndex < quizData.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
        updateProgress();
    }
}

/**
 * Pindah ke pertanyaan sebelumnya
 */
function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
        updateProgress();
    }
}

/**
 * Menampilkan hasil kuis
 */
function displayResults() {
    const score = calculateScore();
    const finalScoreElement = document.getElementById('finalScore');
    const scoreTextElement = document.getElementById('scoreText');
    const scorePercentageElement = document.getElementById('scorePercentage');
    const scoreMessageElement = document.getElementById('scoreMessage');
    
    // Animasi score counting
    let currentScore = 0;
    const increment = Math.ceil(score / 30); // Animate over 30 steps
    
    const scoreInterval = setInterval(() => {
        currentScore += increment;
        if (currentScore >= score) {
            currentScore = score;
            clearInterval(scoreInterval);
        }
        
        finalScoreElement.textContent = currentScore;
        scoreTextElement.textContent = `Skor kamu: ${currentScore} dari 100`;
        scorePercentageElement.textContent = `${currentScore}%`;
    }, 50);
    
    // Set pesan motivasi
    scoreMessageElement.textContent = getScoreMessage(score);
    
    // Kirim data ke Google Sheets
    sendDataToGoogleSheets(score);
}

// ===========================================
// FUNGSI KONEKSI KE GOOGLE SHEETS
// ===========================================

/**
 * Mengirim data hasil kuis ke Google Sheets
 * @param {number} score - Skor akhir pengguna
 */
async function sendDataToGoogleSheets(score) {
    try {
        showLoading(true);
        
        const isPassed = score >= 70; // passing threshold
        
        const data = {
            action: 'submit_quiz',
            name: userInfo.name,
            class: userInfo.class,
            school: userInfo.school,
            score: score,
            passed: isPassed, // boolean for checkbox columns
            timestamp: new Date().toISOString(),
            totalQuestions: quizData.length,
            correctAnswers: Math.round((score / 100) * quizData.length)
        };
        
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        showToast('Data berhasil dikirim ke server!', 'success');
        
    } catch (error) {
        console.error('Error sending data to Google Sheets:', error);
        showToast('Gagal mengirim data ke server. Coba lagi nanti.', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Memuat dan menampilkan leaderboard dari Google Sheets
 */
async function loadLeaderboard() {
    const leaderboardContent = document.getElementById('leaderboardContent');
    
    // Show loading state
    leaderboardContent.innerHTML = `
        <div class="text-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p class="text-gray-600 mt-2">Memuat leaderboard...</p>
        </div>
    `;
    
    try {
        // Simulasi data leaderboard (ganti dengan request ke Google Sheets)
        // Untuk demo, kita gunakan data statis
        const mockLeaderboard = [
            { name: "Ahmad", class: "11", school: "SMA Negeri 1 Jakarta", score: 95, timestamp: "2024-01-15" },
            { name: "Siti", class: "12", school: "SMA Negeri 2 Bandung", score: 90, timestamp: "2024-01-15" },
            { name: "Budi", class: "10", school: "SMA Negeri 3 Surabaya", score: 85, timestamp: "2024-01-14" },
            { name: "Dewi", class: "11", school: "SMA Negeri 4 Medan", score: 80, timestamp: "2024-01-14" },
            { name: "Rudi", class: "12", school: "SMA Negeri 5 Yogyakarta", score: 75, timestamp: "2024-01-13" }
        ];
        
        // Simulasi delay network
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        displayLeaderboard(mockLeaderboard);
        
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        leaderboardContent.innerHTML = `
            <div class="text-center py-8">
                <p class="text-red-600">Gagal memuat leaderboard. Silakan coba lagi nanti.</p>
            </div>
        `;
    }
}

/**
 * Menampilkan leaderboard
 * @param {Array} leaderboardData - Data leaderboard dari server
 */
function displayLeaderboard(leaderboardData) {
    const leaderboardContent = document.getElementById('leaderboardContent');
    
    if (!leaderboardData || leaderboardData.length === 0) {
        leaderboardContent.innerHTML = `
            <div class="text-center py-8">
                <p class="text-gray-600">Belum ada data leaderboard.</p>
            </div>
        `;
        return;
    }
    
    let html = '<div class="space-y-3">';
    
    leaderboardData.forEach((entry, index) => {
        const rank = index + 1;
        const rankClass = rank <= 3 ? `rank-${rank}` : 'bg-gray-100';
        
        html += `
            <div class="leaderboard-entry flex items-center justify-between p-4 rounded-lg ${rankClass} transition-all duration-200">
                <div class="flex items-center space-x-4">
                    <div class="text-2xl font-bold ${rank <= 3 ? 'text-white' : 'text-gray-600'}">
                        ${rank <= 3 ? '🏆' : rank}
                    </div>
                    <div>
                        <div class="font-semibold ${rank <= 3 ? 'text-white' : 'text-gray-800'}">${entry.name}</div>
                        <div class="text-sm ${rank <= 3 ? 'text-white' : 'text-gray-600'}">Kelas ${entry.class} - ${entry.school}</div>
                        <div class="text-xs ${rank <= 3 ? 'text-white' : 'text-gray-500'}">${new Date(entry.timestamp).toLocaleDateString('id-ID')}</div>
                    </div>
                </div>
                <div class="text-2xl font-bold ${rank <= 3 ? 'text-white' : 'text-blue-600'}">
                    ${entry.score}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    leaderboardContent.innerHTML = html;
}

// ===========================================
// EVENT LISTENERS
// ===========================================

/**
 * Setup semua event listeners
 */
function setupEventListeners() {
    // Form input user
    document.getElementById('userInfoForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('userName').value.trim();
        const userClass = document.getElementById('userClass').value;
        const school = document.getElementById('userSchool').value.trim();
        
        if (!name || !userClass || !school) {
            showToast('Mohon isi semua field dengan lengkap!', 'error');
            return;
        }
        
        userInfo = { name, class: userClass, school };
        showToast(`Selamat datang, ${name}! Mari mulai kuis.`, 'success');
        showQuiz();
    });
    
    // Tombol navigasi kuis
    document.getElementById('nextBtn').addEventListener('click', nextQuestion);
    document.getElementById('prevBtn').addEventListener('click', prevQuestion);
    document.getElementById('submitBtn').addEventListener('click', function() {
        if (userAnswers.every(answer => answer !== undefined)) {
            showResults();
        } else {
            showToast('Mohon jawab semua pertanyaan terlebih dahulu!', 'error');
        }
    });
    
    // Tombol hasil
    document.getElementById('retakeBtn').addEventListener('click', showUserForm);
    document.getElementById('leaderboardBtn').addEventListener('click', showLeaderboard);
    
    // Tombol leaderboard
    document.getElementById('closeLeaderboardBtn').addEventListener('click', hideLeaderboard);
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!quizStarted || quizCompleted) return;
        
        switch(e.key) {
            case 'ArrowLeft':
                if (currentQuestionIndex > 0) prevQuestion();
                break;
            case 'ArrowRight':
                if (currentQuestionIndex < quizData.length - 1 && userAnswers[currentQuestionIndex] !== undefined) {
                    nextQuestion();
                }
                break;
            case 'Enter':
                if (userAnswers[currentQuestionIndex] !== undefined) {
                    if (currentQuestionIndex === quizData.length - 1) {
                        showResults();
                    } else {
                        nextQuestion();
                    }
                }
                break;
        }
    });
}

// ===========================================
// INISIALISASI APLIKASI
// ===========================================

/**
 * Inisialisasi aplikasi ketika halaman dimuat
 */
function initApp() {
    console.log('🎯 Kuis Interaktif dimulai!');
    console.log(`📊 Total pertanyaan: ${quizData.length}`);
    
    // Setup event listeners
    setupEventListeners();
    
    // Tampilkan form user sebagai halaman awal
    showUserForm();
    
    // Log konfigurasi
    console.log('🔧 Konfigurasi:');
    console.log('- Google Script URL:', GOOGLE_SCRIPT_URL);
    console.log('- Total pertanyaan:', quizData.length);
    
    // Warning jika URL belum dikonfigurasi
    if (GOOGLE_SCRIPT_URL.includes('YOUR_SCRIPT_ID')) {
        console.warn('⚠️  PERINGATAN: URL Google Apps Script belum dikonfigurasi!');
        console.warn('   Silakan ganti YOUR_SCRIPT_ID dengan ID script Anda yang sebenarnya.');
    }
}

// Jalankan aplikasi ketika DOM sudah dimuat
document.addEventListener('DOMContentLoaded', initApp);
