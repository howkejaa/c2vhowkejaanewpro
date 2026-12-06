# C2v KeJaa — JavaScript to Video Studio

Aplikasi web **Next.js + React + Tailwind CSS** untuk mengubah kode **JavaScript Canvas** menjadi video yang tersinkron dengan file **voice**, dirender langsung di perangkat pengguna agar server tetap ringan.

## Fitur Utama
- **Logo Teks Simple-Classy Santai:** Wordmark `C2v KeJaa` di header.
- **JavaScript Canvas Editor & Live Preview:** Mendukung variabel `ctx`, `t`, `W`, `H`, `D`, `P` serta blok komentar `/* props [...] */`, `/* config {...} */`, `/* timeline [...] */`, dan `/* captions [...] */`.
- **Wajib Upload Voice Sebelum Render:** Durasi video dan progres animasi otomatis mengikuti durasi file voice yang diunggah.
- **Client-Side Render & Peringatan Layar/Tab:** Menggunakan `Wake Lock API`, deteksi pindah tab (`visibilitychange`), dan pencampuran audio Web Audio API + `MediaRecorder`.
- **Watermark Otomatis Tengah Bawah:** Setiap video otomatis menampilkan `Create By MuridC2V KeJaa` di tengah bawah frame.
- **Navigasi Bottom Tab Bar:** Berpindah cepat antar tab **Code**, **Voice**, **Render**, dan **Hasil**.

## Menjalankan Proyek
```bash
npm install
npm run dev
```
Buka `http://localhost:3000` di browser.
