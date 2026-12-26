import { templateDiminta } from "@/core/template"
import { foto } from "@/demo/foto"
import { fashion } from "@/toko.april"
import { skincare } from "@/toko.skincare"

// Isi toko yang bebas diganti pemilik: nama, banner, kategori, dan foto ruangan.
// Template rutin menimpa sebagian isian ini dengan toko.skincare.ts,
// template april dengan toko.april.ts.
const dasar = {
  // Tampilan toko: etalase, muat, suasana, rutin, atau april.
  // Bisa ditimpa dengan VITE_TEMPLATE.
  template: "april",
  nama: "Mebel Mas Baim",
  pengumuman: "Toko contoh, barang dan harga hanya demo",
  tentang: "Sofa, kursi, dan meja untuk rumah yang benar-benar dipakai.",
  // Contoh kata di kolom pencarian.
  contohCari: ["sofa", "kursi", "meja"],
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
  // awalan: awal nama barang (huruf kecil), untuk barang Scalev yang kategorinya belum cocok.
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
  // Template Muat: ruangan awal di denah, dalam cm. x dan y dihitung dari pojok
  // kiri atas. Ukuran tiap barang ada di ukuran.config.ts.
  denah: [
    {
      nama: "Kamar kos 3 × 3",
      lebar: 300,
      panjang: 300,
      isi: [
        { slug: "dipan-laci", x: 0, y: 0 },
        { slug: "meja-kerja-laci", x: 150, y: 0 },
        { slug: "kursi-kayu-kuning", x: 187, y: 70 },
      ],
    },
    {
      nama: "Kamar kecil 2,5 × 3",
      lebar: 300,
      panjang: 250,
      isi: [
        { slug: "dipan-laci", x: 0, y: 0 },
        { slug: "meja-kerja-laci", x: 150, y: 0 },
      ],
    },
    {
      nama: "Ruang tamu 4 × 3",
      lebar: 400,
      panjang: 300,
      isi: [
        { slug: "sofa-hijau", x: 100, y: 0 },
        { slug: "meja-tamu-putih", x: 142, y: 110 },
        { slug: "kursi-lengan-motif", x: 10, y: 105 },
      ],
    },
  ],
  // Template Suasana: barang dan foto untuk tiap waktu. Barang pertama paling besar.
  // titik: barang yang ditandai di foto, x dan y dalam persen.
  suasana: {
    pagi: {
      judul: "Jendela dibuka, kopi masih panas",
      teks: "Warna muda dan barang ringan untuk rumah yang banyak cahaya.",
      gambar: foto.sofaHijau,
      posisi: "55% 60%",
      titik: { slug: "sofa-hijau", x: 48, y: 66 },
      barang: [
        "sofa-hijau",
        "kursi-lengan-motif",
        "vas-putih",
        "nampan-kayu-bulat",
        "meja-kerja-laci",
      ],
    },
    sore: {
      judul: "Pulang kerja, duduk dulu",
      teks: "Kayu, kain tebal, dan warna hangat untuk ruang yang dipakai sekeluarga.",
      gambar: foto.ruangTamu,
      posisi: "80% 50%",
      titik: { slug: "kursi-kayu-kuning", x: 34, y: 58 },
      barang: [
        "kursi-kayu-kuning",
        "sofa-abu-panjang",
        "vas-botol-hijau",
        "kursi-lengan-abu",
        "meja-tamu-putih",
      ],
    },
    malam: {
      judul: "Lampu kecil saja, sisanya gelap",
      teks: "Ranjang, lampu, dan lilin untuk kamar yang bikin cepat tidur.",
      gambar: foto.ranjangBesi,
      posisi: "30% 50%",
      titik: { slug: "ranjang-besi", x: 14, y: 46 },
      barang: [
        "ranjang-besi",
        "lampu-meja-kuningan",
        "lilin-toples",
        "dipan-laci",
        "sofa-putih",
      ],
    },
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
  // Halaman Buat akun, untuk pembeli yang sudah pernah memesan tanpa akun.
  buatAkun: true,
  // Menu Langganan di akun pembeli. Ubah ke false kalau tokomu tidak menjualnya.
  langganan: true,
  // Pelacakan iklan lewat Scalev. Isi "meta", "tiktok", atau keduanya setelah
  // pixel dipasang di dashboard Scalev. Tidak pernah jalan di localhost.
  pelacakan: [] as ("meta" | "tiktok")[],
  // Voucher ongkir yang terpasang otomatis di checkout. Buat dulu kodenya di
  // Scalev dengan angka yang sama. null = tidak ada voucher otomatis.
  voucherOngkir: null as {
    kode: string
    potongan: number
    minimal: number
  } | null,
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

export const templateAktif = templateDiminta(dasar.template)
export const toko: typeof dasar =
  templateAktif === "rutin"
    ? { ...dasar, ...skincare }
    : templateAktif === "april"
      ? { ...dasar, ...fashion }
      : dasar
