import { fotoFashion as foto } from "@/demo/foto-fashion"

// Isi toko untuk template April (fashion). Menimpa isian yang sama di
// toko.config.ts. Isian yang tidak ada di sini tetap diambil dari sana.
export const fashion = {
  nama: "Fashion Mas Baim",
  pengumuman: "Toko contoh, barang dan harga hanya demo",
  tentang: "Baju harian yang gampang dipadukan.",
  contohCari: ["kardigan", "gaun", "jaket"],
  kategori: [
    {
      nama: "Atasan",
      awalan: ["blus", "sweater", "kemeja", "kaus", "atasan"],
      gambar: foto.blusPutih,
      posisi: "50% 40%",
    },
    {
      nama: "Gaun",
      awalan: ["gaun", "dress"],
      gambar: foto.gaunKrem,
      posisi: "50% 30%",
    },
    {
      nama: "Luaran",
      awalan: ["jaket", "kardigan", "blazer", "luaran"],
      gambar: foto.jaketBulu,
      posisi: "50% 50%",
    },
    {
      nama: "Bawahan",
      awalan: ["celana", "rok", "bawahan"],
      gambar: foto.celanaBeludru,
      posisi: "50% 60%",
    },
  ],
  jaminan: [
    {
      ikon: "garansi",
      judul: "Tukar ukuran",
      teks: "Dalam 7 hari, label masih terpasang.",
    },
    {
      ikon: "ongkir",
      judul: "Gratis ongkir",
      teks: "Belanja mulai Rp500.000.",
    },
    {
      ikon: "refund",
      judul: "Bisa refund",
      teks: "Kalau barang cacat atau salah kirim.",
    },
    { ikon: "cod", judul: "Bisa COD", teks: "Bayar saat barang sampai." },
  ],
  gratisOngkirMulai: 500_000,
}

// Tombol WhatsApp. nomor: pakai nomor khusus toko, diawali 62, angka saja.
// Kosong = di mode demo penerimanya dipilih sendiri, di toko asli tombolnya hilang.
export const whatsapp = {
  nomor: "",
  pesan: "Halo Admin, saya mau tanya soal produk.",
}

// Pop-up email di kunjungan pertama. Emailnya BELUM disimpan ke mana pun:
// Scalev tidak menyediakan tempatnya. Sambungkan dulu ke layanan newsletter,
// lalu ganti isi fungsi kirimEmail di templates/april/langganan-email.ts.
export const popup = {
  tampil: true,
  jedaDetik: 1,
  judul: "Diskon 10% untuk belanja pertama",
  teks: "Daftarkan emailmu dan pakai kode vouchernya saat checkout.",
  tombol: "Daftar sekarang",
  tolak: "Tidak, terima kasih",
  // Tampil setelah layanan newsletter tersambung. Sebelumnya, pop-up menulis
  // sendiri bahwa emailnya tidak disimpan.
  catatan: "Kamu akan menerima kabar lewat email dan bisa berhenti kapan saja.",
  // Buat kode yang sama di Scalev. CONTOH10 hanya jalan di mode
  // demo, dan selama belum diganti pop-up tidak tampil di toko asli.
  kode: "CONTOH10",
  gambar: foto.jaketBulu,
}

export const slideUtama = [
  {
    gambar: foto.bannerJaket,
    gambarHp: foto.jaketBulu,
    posisi: "50% 35%",
    alt: "Perempuan memakai jaket kerah bulu cokelat",
    tujuan: "/katalog?kategori=Luaran",
  },
  {
    gambar: foto.bannerBlus,
    gambarHp: foto.blusPutih,
    posisi: "50% 30%",
    alt: "Perempuan memakai blus putih di bangku taman",
    tujuan: "/katalog?kategori=Atasan",
  },
  {
    gambar: foto.bannerGaun,
    gambarHp: foto.gaunKrem,
    posisi: "50% 30%",
    alt: "Perempuan memakai gaun di teras terang",
    tujuan: "/katalog?kategori=Gaun",
  },
  {
    gambar: foto.bannerTaman,
    gambarHp: foto.celanaBeludru,
    posisi: "50% 30%",
    alt: "Perempuan memakai blus putih dan celana beludru",
    tujuan: "/katalog?kategori=Bawahan",
  },
]

// Bagian video selebar layar. berkas: alamat video MP4 milikmu.
// Kosong = fotonya saja yang tampil.
export const video = {
  berkas: "",
  poster: foto.lapangan,
  posterHp: foto.blusPutihDekat,
  alt: "Perempuan duduk di lapangan dengan blus putih dan celana gelap",
}

// Deretan produk di beranda, paling banyak lima per baris di layar lebar.
// barang: slug pilihanmu. Kalau tidak ada yang cocok, deretannya disembunyikan.
// otomatis: diisi dari katalog, "terbaru" atau "termurah" (yang stoknya ada).
export const deretan: {
  judul: string
  tujuan: string
  barang?: string[]
  otomatis?: "terbaru" | "termurah"
}[] = [
  {
    judul: "Paling laris",
    tujuan: "/katalog",
    barang: [
      "jaket-kerah-bulu",
      "blus-lengan-puff",
      "kardigan-rajut-abu",
      "gaun-garis-biru",
      "sweater-rajut-merah",
    ],
  },
  {
    judul: "Baru datang",
    tujuan: "/katalog",
    barang: [
      "jaket-kancing-zaitun",
      "sweater-merah-muda",
      "gaun-panjang-krem",
      "kardigan-putih-tulang",
      "celana-beludru-ungu",
    ],
    otomatis: "terbaru",
  },
  {
    judul: "Harga hemat",
    tujuan: "/katalog?urut=termurah",
    otomatis: "termurah",
  },
]

// "Belanja gayanya": x dan y titik dalam persen dari kiri atas foto.
export const gaya = [
  {
    gambar: foto.celanaBeludru,
    alt: "Blus putih dipadukan dengan celana beludru ungu tua",
    titik: [
      { slug: "blus-lengan-puff", x: 48, y: 36 },
      { slug: "celana-beludru-ungu", x: 40, y: 56 },
    ],
  },
  {
    gambar: foto.jaketBulu,
    alt: "Jaket kerah bulu cokelat di atas baju hitam",
    titik: [{ slug: "jaket-kerah-bulu", x: 40, y: 60 }],
  },
]

// Deretan foto Instagram. Fotonya diisi manual, tidak diambil dari Instagram.
export const instagram = {
  judul: "Ikuti kami di Instagram",
  foto: [
    foto.flanel,
    foto.topi,
    foto.sepatu,
    foto.jalan,
    foto.tangga,
    foto.bannerTaman,
  ],
}

// Isi dengan alamat akunmu. Yang kosong ("") atau belum ada nama akunnya
// tidak tampil di toko asli.
export const sosial = {
  instagram: "https://www.instagram.com/",
  tiktok: "https://www.tiktok.com/",
  youtube: "https://www.youtube.com/",
  facebook: "https://www.facebook.com/",
}

// Halaman informasi di /info/<slug>. Ganti isinya dengan aturan tokomu.
export const info: { slug: string; judul: string; isi: string[] }[] = [
  {
    slug: "pembayaran",
    judul: "Cara pembayaran",
    isi: [
      "Pilih metode pembayaran saat checkout, lalu ikuti petunjuk di halaman pesanan.",
      "Pesanan diproses setelah pembayaran diterima.",
    ],
  },
  {
    slug: "pengiriman",
    judul: "Pengiriman",
    isi: [
      "Ongkir dan perkiraan waktu sampai muncul di checkout setelah alamat diisi.",
      "Contoh isi. Tulis jadwal kirim tokomu di sini.",
    ],
  },
  {
    slug: "penukaran",
    judul: "Penukaran barang",
    isi: [
      "Ukuran bisa ditukar dalam 7 hari selama label masih terpasang.",
      "Contoh isi. Tulis syarat penukaran tokomu di sini.",
    ],
  },
  {
    slug: "tanya-jawab",
    judul: "Tanya jawab",
    isi: [
      "Bagaimana memilih ukuran? Cek keterangan di halaman barang, atau tanya lewat WhatsApp.",
      "Apakah harus punya akun? Tidak, kamu bisa checkout sebagai tamu.",
    ],
  },
  {
    slug: "cara-pesan",
    judul: "Cara pesan",
    isi: [
      "Pilih barang dan ukurannya, lalu masukkan ke keranjang.",
      "Isi alamat, pilih pengiriman dan pembayaran, lalu buat pesanan.",
    ],
  },
  {
    slug: "tentang",
    judul: "Tentang kami",
    isi: [
      "Ini toko contoh dari template open source. Tulis cerita tokomu di sini.",
    ],
  },
  {
    slug: "syarat",
    judul: "Syarat dan ketentuan",
    isi: [
      "Contoh isi. Tulis syarat dan ketentuan tokomu di sini sebelum berjualan.",
    ],
  },
  {
    slug: "privasi",
    judul: "Kebijakan privasi",
    isi: [
      "Contoh isi. Jelaskan data pembeli apa yang disimpan dan untuk apa sebelum berjualan.",
    ],
  },
]
