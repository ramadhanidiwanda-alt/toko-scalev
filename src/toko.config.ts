import { foto } from "@/demo/foto"

// Isi toko yang bebas diganti pemilik: nama, banner, kategori, dan foto ruangan.
export const toko = {
  nama: "Mebel Mas Baim",
  pengumuman: "Toko contoh, barang dan harga hanya demo",
  tentang: "Sofa, kursi, dan meja untuk rumah yang benar-benar dipakai.",
  banner: [
    {
      judul: "Ruang tamu yang bikin betah",
      teks: "Kursi dan sofa untuk tamu yang susah pulang.",
      tombol: "Lihat kursi",
      tujuan: "/katalog?kategori=Kursi",
      gambar: foto.ruangTamu,
      latar: "#1f3560",
      tinta: "#ffffff",
    },
    {
      judul: "Sofa untuk sore yang panjang",
      teks: "Dari dua dudukan sampai yang muat sekeluarga.",
      tombol: "Lihat sofa",
      tujuan: "/katalog?kategori=Sofa",
      gambar: foto.sofaHijau,
      latar: "#dce5cf",
      tinta: "#1f2d18",
    },
    {
      judul: "Kamar rapi, tidur nyenyak",
      teks: "Dipan dan ranjang yang tidak makan tempat.",
      tombol: "Lihat kamar tidur",
      tujuan: "/katalog?kategori=Kamar%20tidur",
      gambar: foto.kamar,
      latar: "#f4c95d",
      tinta: "#2b2003",
    },
  ],
  // awalan: kata pertama nama barang, untuk barang Scalev yang kategorinya belum cocok.
  kategori: [
    {
      nama: "Sofa",
      awalan: ["sofa", "puf"],
      gambar: foto.sofaPutih,
      posisi: "50% 100%",
    },
    {
      nama: "Kursi",
      awalan: ["kursi", "bangku"],
      gambar: foto.kursi,
      posisi: "35% 50%",
    },
    {
      nama: "Meja",
      awalan: ["meja"],
      gambar: foto.mejaTamu,
      posisi: "75% 50%",
    },
    {
      nama: "Kamar tidur",
      awalan: ["dipan", "ranjang", "nakas", "lemari"],
      gambar: foto.ranjangBesi,
      posisi: "20% 50%",
    },
    {
      nama: "Dekorasi",
      awalan: [
        "lampu",
        "vas",
        "lilin",
        "nampan",
        "jam",
        "cermin",
        "bantal",
        "karpet",
      ],
      gambar: foto.vasHijau,
      posisi: "50% 50%",
    },
  ],
  ruangan: {
    judul: "Belanja dari ruangan ini",
    teks: "Klik titik di foto untuk melihat barangnya.",
    gambar: foto.ruangPutih,
    alt: "Ruang tamu terang dengan sofa putih, kursi abu, dan meja tamu putih",
    // x dan y dalam persen dari kiri atas foto.
    titik: [
      { slug: "sofa-putih", x: 35, y: 52 },
      { slug: "kursi-lengan-abu", x: 82, y: 42 },
      { slug: "meja-tamu-putih", x: 70, y: 74 },
    ],
  },
  // Saran barang tambahan di checkout. Ubah tampil ke false untuk mematikannya.
  saranCheckout: { tampil: true, judul: "Sekalian tambah ini?", jumlah: 3 },
  // Janji toko. Isi sesuai aturan tokomu, hapus yang tidak berlaku.
  // Pilihan ikon: garansi, ongkir, refund, cod.
  jaminan: [
    {
      ikon: "garansi",
      judul: "Garansi 30 hari",
      teks: "Untuk cacat produksi.",
    },
    {
      ikon: "ongkir",
      judul: "Gratis ongkir",
      teks: "Belanja mulai Rp2.000.000.",
    },
    {
      ikon: "refund",
      judul: "Bisa refund",
      teks: "Kalau barang rusak atau salah kirim.",
    },
    { ikon: "cod", judul: "Bisa COD", teks: "Bayar saat barang sampai." },
  ],
  // Halaman Buat akun. Ubah ke true setelah Scalev terbukti mengirim email
  // kata sandi ke pembeli yang memesan tanpa akun.
  buatAkun: false,
  // Menu Langganan di akun pembeli. Ubah ke false kalau tokomu tidak menjualnya.
  langganan: true,
  // Pelacakan iklan lewat Scalev. Isi "meta", "tiktok", atau keduanya setelah
  // pixel dipasang di dashboard Scalev. Tidak pernah jalan di localhost.
  pelacakan: [] as ("meta" | "tiktok")[],
  // Hanya untuk ongkir contoh. Di toko asli, ongkir dihitung Scalev.
  gratisOngkirMulai: 2_000_000,
  // Hapus metode yang tidak diterima tokomu. Logo ada di public/pembayaran.
  pembayaran: [
    { nama: "QRIS", logo: ["qris"] },
    { nama: "Virtual account", logo: ["bca", "mandiri", "bri", "bni"] },
    { nama: "E-wallet", logo: ["gopay", "ovo", "dana"] },
    { nama: "Transfer bank", logo: [] },
    { nama: "COD", logo: [] },
  ],
}
