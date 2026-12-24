# toko-scalev

Toko online dengan backend Scalev dan tampilan yang bisa diganti-ganti. Sedang dibangun; lihat [rancangan](docs/PRD.md).

## Menjalankan

Tanpa kunci Scalev, toko memakai barang contoh.

**Dengan Node.js**

```bash
npm install
npm run dev
```

**Dengan Docker**

```bash
docker compose up --build
```

Kalau `.env.local` sudah diisi (lihat di bawah), sertakan kuncinya:

```bash
docker compose --env-file .env.local up --build
```

Buka `http://localhost:5173`. Jalankan salah satu saja, karena port-nya sama. Kunci masuk saat build, jadi ulangi dengan `--build` setiap kali kunci berganti.

## Memilih tampilan

Ganti `template` di `src/toko.config.ts`, atau isi variabel `VITE_TEMPLATE`. Kalau dua-duanya ada, `VITE_TEMPLATE` yang dipakai.

| Template | Cocok untuk | Yang perlu diisi |
|---|---|---|
| `etalase` | Barang banyak, pembeli mencari dan menyaring | Banner dan kategori |
| `muat` | Pembeli kos dan rumah kecil yang takut salah ukuran | Ukuran barang di `src/ukuran.config.ts`, ruangan di `denah` |
| `suasana` | Pembeli yang memilih karena rasa dan gaya | Foto dan barang di `suasana` |

Untuk mencoba tanpa mengubah apa pun, jalankan `npm run dev` lalu buka `http://localhost:5173/?template=muat`. Pilihan itu diingat sampai tab ditutup.

Scalev tidak menyimpan ukuran barang. Angka di `src/ukuran.config.ts` sebagian karangan, jadi ganti dengan hasil ukuranmu sendiri sebelum berjualan.

## Menyambungkan ke Scalev

1. Di dashboard Scalev, buka tokomu, lalu **Storefront API**.
2. Di **Allowed Browser Origins**, tambahkan `http://localhost:5173`.
3. Di **Public API Keys**, klik **Generate**, lalu **Copy**.
4. Jalankan `npm run atur`, isi Store ID, lalu tempel kuncinya. Kunci tidak tampil di layar.

Pakai hanya kunci yang diawali `sfpk_`. Jangan pernah menaruh kunci rahasia di website.

## Menyimpan kunci

Repo ini boleh dibuka untuk umum karena kunci tidak pernah ditulis di dalam kode.

| Tempat | Kunci publik `sfpk_` dan Store ID |
|---|---|
| Komputer sendiri | `.env.local`, tidak ikut ke Git |
| Docker | `.env.local`, dibaca saat build |
| Cloudflare Pages | Variabel build di dashboard Cloudflare |

Kunci `sfpk_` bisa dilihat pengunjung website, dan itu normal. Kunci yang benar-benar rahasia, misalnya kunci AI, tidak boleh memakai awalan `VITE_` karena semua variabel `VITE_` ikut masuk ke website.

Supaya kunci tertahan sebelum terunggah ke GitHub, nyalakan pengecekan ini sekali setelah clone. Butuh Docker atau [gitleaks](https://github.com/gitleaks/gitleaks).

```bash
git config core.hooksPath .githooks
```

## Memasang di Cloudflare Pages

1. Unggah repo ke GitHub, lalu sambungkan dari dashboard Cloudflare.
2. Isi perintah build `npm run build` dan folder hasil `dist`.
3. Tambahkan variabel `VITE_SCALEV_STORE_ID` dan `VITE_SCALEV_API_KEY`. Tambahkan juga `VITE_TEMPLATE` kalau tampilannya beda dari `src/toko.config.ts`.
4. Daftarkan alamat tokonya di **Allowed Browser Origins** di Scalev.
