# Rencana frontend toko-scalev

Turunan dari [PRD](PRD.md). Fakta API dibaca dari dokumentasi resmi pada 23 Desember 2026. Baca ulang halaman terkait sebelum menulis tiap pemanggilan.

## Hasil yang dituju

Template toko open source. Orang lain fork repo, isi nilai dari Scalev, pilih template, lalu toko jalan. Semua dikerjakan di lokal dulu, tanpa deploy.

## Susunan

| Bagian | Isi |
|---|---|
| `src/core/` | Klien API, keranjang, checkout, akun. Tanpa tampilan. |
| `src/templates/<nama>/` | Tampilan saja. Dipilih lewat `VITE_TEMPLATE`. |
| `src/demo/` | Data contoh dengan bentuk yang sama seperti jawaban API. Dipakai kalau kunci belum diisi. |

Teknologi: Vite, React, TypeScript, Tailwind, shadcn/ui. Template: Etalase, Muat, Suasana, Rutin (skincare), dan April (baju). Browser memanggil `https://api.scalev.com` langsung, tanpa proxy.

## Peta fitur API ke halaman

Semua path diawali `/v3/stores/{store_id}`.

| Halaman | Endpoint |
|---|---|
| Beranda dan katalog | `GET /public/items`, `/public/items/count`, `/public/categories` |
| Detail produk | `GET /public/products/{slug}`, `/public/variants/pricing`, `/public/variants/{variant_id}/availability` |
| Detail paket | `GET /public/bundle-price-options/{slug}` |
| Keranjang | `GET /public/cart`, `POST` / `PATCH` / `DELETE /public/cart/items`, `POST /public/cart/merge` setelah login |
| Checkout | `GET /public/locations`, `/public/locations/{location_id}/postal-codes`, `/public/payment-methods`; `POST /public/checkout/shipping-options`, `/public/checkout/summary`, `/public/discount-codes/check`, `/public/checkout` |
| Bayar dan status pesanan | `GET` / `PATCH /public/orders/{secret_slug}`, `POST .../payment`, `POST .../transfer-proof-upload` |
| Masuk | `POST /public/auth/login`, `/otp/verify`, `/jwt/refresh`, `/jwt/blacklist`, `/forget-password`, `/save-password` |
| Akun | `/customers/me`: profil, alamat, pesanan, keranjang, checkout |
| Langganan dan kursus | `/customers/me/subscriptions`, `/subscription-items`, `/course-sections`, `/course-contents` |
| Pelacakan iklan | `POST /public/analytics/{meta,tiktok,snackvideo}/events` |
| Checkout yang ditinggalkan | `/public/checkout-intents` (perlu reCAPTCHA) |

## Data di halaman produk

| Tampilan | Kolom API |
|---|---|
| Nama, ringkasan, foto, kategori | `name`, `description`, `images`, `taxonomy.full_path` |
| Deskripsi lengkap | `rich_description` |
| Pilihan varian | `option1_name` sampai `option3_name`, `variants[].option1_value` sampai `option3_value` |
| Harga, SKU, berat, foto varian | `variants[].price`, `sku`, `weight`, `images` |
| Status dan sisa stok | `stock_status`, `available_qty` dari endpoint availability |
| Isi paket | `bundlelines[]` dari endpoint bundle price option |

Tidak ada di skema: rating, ulasan, jumlah terjual, harga coret. Bahan dan ukuran ditulis di deskripsi karena tidak punya kolom sendiri.

## Tahap

1. **Fondasi dan katalog.** Proyek Vite, klien API, mode demo, template terpilih, beranda, detail produk dan paket.
   Selesai jika: toko jalan tanpa kunci (demo) dan dengan kunci (produk asli dari Scalev).
2. **Belanja sampai bayar.** Keranjang tamu, ongkir, diskon, checkout, halaman bayar, unggah bukti transfer.
   Selesai jika: satu pesanan percobaan masuk ke dashboard Scalev.
3. **Akun pelanggan.** Masuk, OTP, lupa sandi, profil, alamat, riwayat pesanan, gabung keranjang.
4. **Fitur lanjutan.** Langganan, kursus, pelacakan iklan, checkout yang ditinggalkan.
   - Sudah dibuat dan terbukti di toko asli: halaman Buat akun.
   - Sudah dibuat, baru diuji di mode demo: langganan (lihat, berhenti, lanjutkan).
   - Sudah dibuat, mati secara bawaan: pelacakan iklan Meta dan TikTok dari sisi server Scalev (`pelacakan` di `src/toko.config.ts`). Pixel browser belum dipasang.
   - Belum: ganti paket langganan, kursus (menunggu produk kursus untuk diuji), checkout yang ditinggalkan (menunggu jawaban soal reCAPTCHA).
5. **Siap dibagikan.** Template kedua dan ketiga (Muat dan Suasana), panduan fork, dan lisensi MIT sudah dibuat. Belum: repo dibuka untuk umum.

Chat AI dan serah ke admin (tahap 3 dan 4 di PRD) dikerjakan setelah tahap 2 atau 3 di sini.

## Aturan dari API yang memengaruhi kode

- Checkout wajib berisi `customer_name` dan `customer_email`. Ongkir butuh `location_id` dan `postal_code`.
- Total selalu diambil dari `/public/checkout/summary`, bukan dihitung di browser.
- Setelah pesanan dibuat, ikuti `redirect_url`. `payment_url` sudah usang.
- Token keranjang tamu datang dari header `X-Scalev-Guest-Token` dan disimpan di browser.
- `refresh` token hanya sekali pakai. Dua tab tidak boleh menyegarkan bersamaan.
- Ada batas permintaan (429) tanpa angka resmi, jadi permintaan perlu dihemat.

## Belum jelas di dokumentasi

- Nama parameter untuk halaman berikutnya di `/public/items`. Jawabannya berisi `next_cursor`, tetapi parameternya tidak tertulis.
- Pencarian dan saring kategori di `/public/items` tidak punya parameter tertulis. Sementara, saring barang yang sudah dimuat di browser.
- Endpoint pendaftaran pelanggan baru tidak ada di Storefront API (dicek 24 Desember 2026). `POST /v3/customers` butuh kunci rahasia di server. Halaman `/daftar` memakai link lupa sandi untuk email yang pernah memesan. Terbukti di toko asli 24 Desember 2026: email baru, pesan tanpa akun, buat kata sandi dari link, lalu masuk dengan OTP. Scalev menjawab 204 juga untuk email yang tidak terdaftar, jadi website tidak bisa tahu emailnya dikirim atau tidak.
- `/public/checkout-intents` wajib memakai token reCAPTCHA, tetapi site key yang harus dipakai tidak tertulis.
- Satuan `weight` pada varian dan format isi `rich_description`. Tampilan menganggap gram dan HTML (dibersihkan dengan DOMPurify).

Semuanya dites dengan toko asli atau ditanyakan ke Scalev, tidak ditebak.

## Yang perlu disiapkan pemilik toko

- Paket Scalev Basic, Pro, atau Ultimate.
- Store ID dan kunci publik `sfpk_`, diisi sendiri ke `.env.local` saat layar tidak tayang.
- `http://localhost:5173` didaftarkan di Allowed Browser Origins.
