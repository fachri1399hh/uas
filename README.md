# Portal Lowongan — Catatan singkat

- `index.html` — entry point. Memuat `styles.css` dan `app.js`.
- `styles.css` — styling terpisah.
- `app.js` — logika front-end: fetch ke `API_URL` (default `./jobs.json`) dan fallback data.
- `jobs.json` — dataset contoh (digunakan sebagai fallback lokal).

Cara pakai

1. Buka `index.html` di browser (double-click atau serve lewat static server).
2. Untuk gunakan API eksternal, ubah `API_URL` pada `app.js` ke endpoint yang mengembalikan array pekerjaan atau objek `{ jobs: [] }`.

Catatan

- Jika API eksternal punya struktur berbeda, pastikan field seperti `title`, `company`, `description` dipetakan oleh `mapRemoteToJob` di `app.js`.
