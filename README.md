# BATTLE ZONE — Multiplayer Web Game Starter

Prototype game web 3D dengan room multiplayer real-time, maksimal 20 koneksi per room, kontrol keyboard/touch, dan konfigurasi PWA.

## Jalankan di komputer
1. Install Node.js versi LTS.
2. Ekstrak ZIP, buka terminal di folder `battle-zone`.
3. Jalankan `npm install`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000`.

## Main online
Server harus di-host pada layanan yang mendukung aplikasi Node.js/WebSocket (misalnya Render atau Railway). Upload seluruh folder project ke GitHub lalu buat Web Service dari repository tersebut. Build command: `npm install`; start command: `npm start`. Gunakan URL HTTPS hasil deploy untuk membuka game.
Teman harus membuka URL server yang sama dan mengisi kode room yang sama (contoh `ARENA-01`). Netlify static hosting saja tidak cukup untuk menjalankan server Socket.IO.

## Pasang sebagai aplikasi Android
Setelah situs online memakai HTTPS, buka URL-nya di Chrome Android → menu ⋮ → **Install app** atau **Tambahkan ke layar utama**. Manifest dan service worker sudah disertakan.

## Batas prototype
- Ini fondasi multiplayer, bukan game setara Free Fire.
- Sinkronisasi posisi dan room sudah disiapkan melalui Socket.IO.
- Aksi FIRE saat ini adalah sistem tag jarak dekat/sederhana, bukan simulasi senjata realistis.
- Belum ada akun, matchmaking global, penyimpanan statistik, anti-cheat, sistem zona mengecil server-side, animasi profesional, atau optimasi produksi.
- Three.js dimuat dari CDN, jadi koneksi internet diperlukan untuk memuat engine 3D.
- Untuk produksi perlu validasi server lebih kuat, rate limiting, autentikasi, persistence, dan pengujian beban.
