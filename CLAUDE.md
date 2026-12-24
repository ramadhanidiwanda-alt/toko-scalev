# toko-scalev

Toko online open source: frontend milik sendiri, backend Scalev (Storefront API v3). Dibangun sambil live di TikTok, jadi **semua yang tampil di layar dilihat publik**.

## Aturan keras
- Jangan membaca atau mencetak `.env.local` atau nilai kunci apa pun. Contoh nama variabel ada di `.env.example`.
- Browser memanggil `https://api.scalev.com` langsung. Jangan buat proxy atau backend untuk katalog, keranjang, checkout, pembayaran, atau akun pelanggan.
- Hanya kunci publik `sfpk_` di frontend. Kunci SatuPod hanya di `server/`.
- Cek dokumentasi resmi (https://dev.scalev.com/docs) sebelum menulis pemanggilan API. Jangan menebak field.
- Tanpa data pelanggan asli. Pakai produk contoh.

## Rancangan
Lihat [docs/PRD.md](docs/PRD.md). Jelaskan langkah dengan bahasa Indonesia yang sederhana karena ditonton pemula.
