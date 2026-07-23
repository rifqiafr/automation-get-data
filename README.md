# Dokumentasi Proyek: Automation Scroll YouTube Shorts

Aplikasi end-to-end untuk otomatisasi *scrolling* YouTube Shorts berdasarkan *request* pengguna melalui antarmuka web, dikelola melalui antrean Redis, dan diproses oleh worker Python.

## Arsitektur & Teknologi
- **Frontend**: React (Vite) + Tailwind CSS + Axios Interceptor
- **Backend**: Laravel 10 (REST API, Autentikasi JWT/Sanctum, MySQL)
- **Queue**: Redis
- **Worker**: Python (Automation Service)
- **Deployment**: Docker & Docker Compose

## Rangkuman Komponen Sistem

### A. Struktur Database & Backend (Laravel)
- **Skema Database**: Tabel `users` dan `scroll_jobs` (menyimpan data riwayat durasi, status, dan parameter terkait).
- **Fitur Autentikasi & API**:
  - Endpoint register dengan validasi input (email unik, panjang password, dll).
  - Endpoint login yang mengembalikan *access token* dan *refresh token*.
  - Endpoint logout untuk invalidasi/*revoke* token.
  - Endpoint *refresh token* untuk menghasilkan token akses baru.
  - Middleware/guard pelindung endpoint dan konsistensi struktur respons serta *error handling*.
  - Endpoint `POST /api/jobs` untuk *submit request job scroll* dan endpoint `GET /api/jobs/history` dengan paginasi.

### B. Python Service & Integrasi Queue
- **Otomasi**: Menjalankan *automation scroll* nyata (bukan simulasi) pada YouTube Shorts web sesuai durasi dinamis yang diterima dari *payload queue*.
- **Logging & Callback**: Melakukan pencatatan (*logging*) proses dari awal hingga selesai beserta *error handling*, lalu mengirimkan hasil akhir kembali ke backend melalui mekanisme *callback*.
- **Queue**: Backend melakukan *dispatch job* ke Redis, dan Python service mengonsumsi *job* tersebut secara asinkron.

## Cara Menjalankan Proyek

### A. Menjalankan Secara Manual
1. **Backend (Laravel)**:
   ```bash
   cd backend
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate
   php artisan serve
2. **Frontend (React)**:
   ```bash
   cd frontend
   npm install
   npm run dev
3. **Python Service (React)**:
   ```bash
   cd python-service
   pip install -r requirements.txt
   python worker.py
