# toko-scalev

Template toko online gratis. Tampilannya milikmu sendiri, sedangkan produk, pesanan, dan pembayaran diurus [Scalev](https://scalev.com).

Ada lima tampilan yang bisa dipilih:

| Template | Cocok untuk | Ciri khas |
|---|---|---|
| `etalase` | Barang banyak, pembeli suka mencari dan menyaring | Banner, kategori, belanja dari foto ruangan |
| `muat` | Pembeli kos dan rumah kecil yang takut salah ukuran | Denah kamar yang bisa diisi barang sesuai ukuran |
| `suasana` | Pembeli yang memilih karena rasa dan gaya | Warna dan barang berganti pagi, sore, malam |
| `rutin` | Toko skincare | Rak berisi barang sesuai kondisi kulit, urut dari langkah pertama |
| `april` | Toko baju | Foto besar, belanja dari padu padan, pop-up voucher, tombol WhatsApp |

Template `rutin` membawa barang contoh skincare dan `april` membawa contoh baju. Tiga lainnya memakai barang contoh mebel.

## Yang dibutuhkan

- [Node.js](https://nodejs.org) versi 24, atau minimal 22.22.
- [Git](https://git-scm.com) dan akun GitHub.
- Untuk berjualan sungguhan: akun Scalev paket Basic, Pro, atau Ultimate.

Mau melihat-lihat dulu? Akun Scalev belum perlu. Tanpa kunci, toko memakai barang contoh.

## Langkah 1: ambil dan jalankan

1. Klik **Fork** di halaman GitHub ini.
2. Clone hasil fork-nya. Ganti `NAMA-AKUN` dengan nama akun GitHub-mu.

   ```bash
   git clone https://github.com/NAMA-AKUN/toko-scalev.git
   ```

3. Masuk ke foldernya, lalu pasang dan jalankan.

   ```bash
   cd toko-scalev
   npm install
   npm run dev
   ```

4. Buka `http://localhost:5173`.

## Langkah 2: pilih tampilan

Coba dulu tanpa mengubah apa pun:

- `http://localhost:5173/?template=etalase`
- `http://localhost:5173/?template=muat`
- `http://localhost:5173/?template=suasana`
- `http://localhost:5173/?template=rutin`
- `http://localhost:5173/?template=april`

Kalau kunci Scalev sudah diisi, tambahkan `&contoh=1` untuk melihat barang contohnya. Kembali ke barang Scalev dengan `?contoh=0`. Supaya menetap, tulis `VITE_BARANG_CONTOH=1` di berkas baru `.env.development.local`.

Pilihan itu diingat sampai tab ditutup, dan hanya berlaku di komputermu.

Kalau sudah cocok, buka `src/toko.config.ts` dan ganti baris ini:

```ts
template: "muat",
```

## Langkah 3: isi dengan data tokomu

| Template | Yang diganti | Tempatnya |
|---|---|---|
| Semua | Nama toko, pengumuman, kategori, jaminan, pembayaran | `src/toko.config.ts` |
| `etalase` | `banner` dan `ruangan` | `src/toko.config.ts` |
| `muat` | Contoh kamar di `denah` | `src/toko.config.ts` |
| `muat` | Ukuran tiap barang | `src/ukuran.config.ts` |
| `suasana` | Foto dan daftar barang di `suasana` | `src/toko.config.ts` |
| `rutin` | Nama toko, kategori, jaminan, isi rak, cara pakai, kandungan, saran, catatan kaki | `src/toko.skincare.ts` |
| `april` | Nama toko, kategori, jaminan, banner, video, deretan barang, WhatsApp, pop-up, media sosial, halaman info | `src/toko.april.ts` |

Untuk template `rutin`, isian di `src/toko.skincare.ts` menimpa isian yang sama di `src/toko.config.ts`. Metode pembayaran tetap diatur di `src/toko.config.ts`. Samakan nama kategori di Scalev dengan yang ada di berkas itu supaya urutan pakainya benar. Template `april` bekerja dengan cara yang sama lewat `src/toko.april.ts`.

> Pakai template `april`? Pop-up dan formulir emailnya belum menyimpan email, karena Scalev tidak menyediakan tempatnya. Sambungkan dulu ke layanan newsletter lewat `src/templates/april/langganan-email.ts`. Isi juga nomor WhatsApp khusus toko, jangan nomor pribadi.
>
> Voucher di pop-up harus dibuat dulu di Scalev, lalu tulis kodenya di `popup.kode`. Selama masih `CONTOH10`, pop-up tidak tampil di toko asli. Begitu juga tombol WhatsApp dan ikon media sosial yang belum diisi.

Barang ditulis dengan **slug**, yaitu bagian terakhir alamat produknya. Contoh: di `/produk/sofa-hijau`, slug-nya `sofa-hijau`.

Untuk voucher ongkir yang terpasang otomatis di checkout, isi `voucherOngkir`. Buat kodenya dulu di Scalev dengan angka yang sama dan izinkan voucher di toko itu. Isi `null` kalau tidak dipakai.

Pastikan jaminan dan metode pembayaran yang ditulis memang berlaku di tokomu.

> [!IMPORTANT]
> Pakai template `muat`? Ukur barangmu sendiri. Scalev tidak menyimpan ukuran barang, dan angka contoh di `src/ukuran.config.ts` sebagian karangan. Pembeli memakainya untuk memutuskan barangnya muat atau tidak.

> [!IMPORTANT]
> Menjual skincare? Semua barang, kandungan, dan cara pakai contoh di template `rutin` karangan. Ganti dengan data produkmu, ikuti petunjuk di kemasannya, dan cantumkan nomor BPOM yang asli.

## Langkah 4: sambungkan ke Scalev

1. Di dashboard Scalev, buka tokomu, lalu **Storefront API**.
2. Di **Allowed Browser Origins**, tambahkan `http://localhost:5173`.
3. Di **Public API Keys**, klik **Generate**, lalu **Copy**.
4. Jalankan perintah ini, isi Store ID, lalu tempel kuncinya. Kunci tidak tampil di layar.

   ```bash
   npm run atur
   ```

5. Kalau `npm run dev` sedang menyala, hentikan dengan `Ctrl+C`, lalu jalankan lagi.

Pakai hanya kunci yang diawali `sfpk_`. Jangan pernah menaruh kunci rahasia di website.

## Langkah 5: pasang online

Contoh dengan Cloudflare Pages:

1. Unggah perubahanmu ke GitHub, lalu sambungkan repo-nya dari dashboard Cloudflare.
2. Isi perintah build `npm run build` dan folder hasil `dist`.
3. Tambahkan variabel `VITE_SCALEV_STORE_ID` dan `VITE_SCALEV_API_KEY`.
4. Daftarkan alamat tokonya di **Allowed Browser Origins** di Scalev.
5. Buat satu pesanan percobaan sampai selesai sebelum mulai berjualan.

Variabel `VITE_TEMPLATE` boleh ditambahkan kalau tampilannya mau beda dari `src/toko.config.ts`. Kalau dua-duanya ada, `VITE_TEMPLATE` yang dipakai.

## Kalau ada masalah

| Yang terlihat | Coba ini |
|---|---|
| Tulisan "Scalev belum tersambung, ini barang contoh" | Jalankan `npm run atur` lagi dan baca pesannya. Biasanya kunci salah, atau alamat belum ada di Allowed Browser Origins. |
| "Toko belum bisa dibuka" di toko online | Daftarkan alamat tokonya di Allowed Browser Origins, lalu cek variabel di Cloudflare. |
| Tampilan tidak berganti | Tutup tab, lalu buka lagi. Pilihan dari `?template=` masih diingat. |
| Barang tidak bisa ditaruh di denah | Isi ukurannya di `src/ukuran.config.ts`, dan pastikan slug-nya sama. |

## Menyimpan kunci

Kunci tidak pernah ditulis di dalam kode, jadi repo ini aman dibuka untuk umum.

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

## Menjalankan dengan Docker

Pengganti `npm run dev`. Jalankan salah satu saja, karena port-nya sama.

```bash
docker compose up --build
```

Kalau `.env.local` sudah diisi, sertakan kuncinya:

```bash
docker compose --env-file .env.local up --build
```

Kunci masuk saat build, jadi ulangi dengan `--build` setiap kali kunci berganti.

## Membuat template sendiri

Buat folder di `src/templates/`, lalu daftarkan di `src/templates/daftar.ts`. Contoh paling lengkap ada di `src/templates/suasana/`. Keranjang, checkout, akun, dan pesanan sudah disediakan `Rangka`, jadi kamu cukup membuat bagian yang tampilannya berbeda.

Rancangan proyek ada di [docs/PRD.md](docs/PRD.md) dan [docs/RENCANA.md](docs/RENCANA.md).

## Lisensi

Kode di repo ini berlisensi [MIT](LICENSE). Boleh dipakai, diubah, dan dijual, termasuk untuk toko komersial. Sertakan berkas `LICENSE` kalau kamu membagikan ulang kodenya.

Yang tidak ikut lisensi MIT:

- **Foto contoh** dari StockSnap, berlisensi CC0. Daftarnya di [docs/FOTO.md](docs/FOTO.md).
- **Logo pembayaran** adalah merek dagang pemiliknya. Tampilkan hanya metode yang benar-benar diterima tokomu.
- **Ikon WhatsApp dan media sosial** di template `april` menggambarkan merek dagang pemiliknya.
- **Huruf dan pustaka** lain mengikuti lisensinya masing-masing.

Proyek ini bukan produk resmi Scalev.
