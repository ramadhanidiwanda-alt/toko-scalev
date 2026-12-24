# toko-scalev

Toko online dengan backend Scalev dan tampilan yang bisa diganti-ganti. Sedang dibangun; lihat [rancangan](docs/PRD.md).

## Menyambungkan ke Scalev

1. Di dashboard Scalev, buka tokomu, lalu **Storefront API**.
2. Di **Allowed Browser Origins**, tambahkan `http://localhost:5173`.
3. Di **Public API Keys**, klik **Generate**, lalu **Copy**.
4. Jalankan `npm run atur`, isi Store ID, lalu tempel kuncinya. Kunci tidak tampil di layar.

Pakai hanya kunci yang diawali `sfpk_`. Jangan pernah menaruh kunci rahasia di website.
