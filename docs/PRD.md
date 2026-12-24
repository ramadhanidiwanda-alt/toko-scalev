# PRD — Toko Scalev dengan template ganti-ganti

## Tujuan
Penonton bisa fork, isi tiga nilai dari Scalev, pilih template, dan toko jalan.

## Teknologi (usulan)
- `src/`: Vite + React + TypeScript, hasil statis.
- `src/core/`: klien Storefront API, keranjang, checkout. Tidak berisi tampilan.
- `src/templates/<nama>/`: hanya tampilan. Dipilih lewat `VITE_TEMPLATE`.
- `server/`: server kecil (Hono, Node) khusus chat AI. Tidak meneruskan Storefront API.
- Tanpa kunci Scalev, aplikasi memakai data contoh (mode demo).

## Tahap
1. Katalog, detail produk, template pertama, mode demo.
2. Keranjang, ongkir, checkout, halaman bayar (ikuti `redirect_url`).
3. Tombol bantuan: chat AI (SatuPod) dengan RAG.
4. Serah ke admin manusia (WhatsApp) berisi ringkasan percakapan.
5. Template kedua dan seterusnya, webhook pembayaran, deploy.

## Chat bantuan (tahap 3–4)
- Pengetahuan: `server/knowledge/*.md` (FAQ, ongkir, retur). Versi pertama: potong per judul, cari kata kunci, kirim potongan teratas ke model. Vector database belum perlu untuk FAQ sekecil ini.
- Model lewat `POST /v1/chat/completions` (kompatibel OpenAI).
- Kalau tidak ada di pengetahuan, AI bilang tidak tahu dan menawarkan admin. Tombol "Chat admin" selalu terlihat.
- AI tidak boleh membuat atau mengubah pesanan.
- Batas pesan per sesi dan per IP; kunci SatuPod khusus dengan batas biaya.

## Syarat dari Scalev (dibaca 10 November 2026, cek ulang)
- Paket Basic, Pro, atau Ultimate.
- Origin didaftarkan, termasuk `http://localhost:5173`.
