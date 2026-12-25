import { rupiah } from "@/core/format"
import { kemasan } from "@/demo/kemasan"

// Voucher ongkir ini harus ada di Scalev dengan angka yang sama.
const voucherOngkir = {
  kode: "GRATISONGKIR",
  potongan: 15_000,
  minimal: 50_000,
}
const mulai = `mulai belanja ${rupiah(voucherOngkir.minimal)}`
const sampai = `Gratis ongkir sampai ${rupiah(voucherOngkir.potongan)}`

// Isi toko untuk template Rutin (skincare). Menimpa isian yang sama di
// toko.config.ts. Isian yang tidak ada di sini tetap diambil dari sana.
export const skincare = {
  nama: "Skincare Mas Baim",
  pengumuman: `Toko contoh. ${sampai}, ${mulai}`,
  tentang: "Perawatan kulit harian yang urutannya gampang diikuti.",
  contohCari: ["niacinamide", "pelembap", "tabir surya"],
  // Urutan kategori = urutan pemakaian, dari langkah pertama sampai terakhir.
  kategori: [
    {
      nama: "Pembersih",
      awalan: [
        "pembersih",
        "gel pembersih",
        "susu pembersih",
        "minyak pembersih",
        "sabun",
        "cleanser",
      ],
      gambar: kemasan["gel-pembersih-ringan"].foto,
      posisi: "50% 50%",
    },
    {
      nama: "Toner",
      awalan: ["toner", "essence"],
      gambar: kemasan["toner-air-beras"].foto,
      posisi: "50% 50%",
    },
    {
      nama: "Serum",
      awalan: ["serum", "ampoule"],
      gambar: kemasan["serum-niacinamide"].foto,
      posisi: "50% 50%",
    },
    {
      nama: "Pelembap",
      awalan: ["pelembap", "krim", "moisturizer"],
      gambar: kemasan["krim-ceramide"].foto,
      posisi: "50% 50%",
    },
    {
      nama: "Tabir surya",
      awalan: ["tabir", "sunscreen"],
      gambar: kemasan["tabir-surya-spf-50"].foto,
      posisi: "50% 50%",
    },
  ],
  jaminan: [
    { ikon: "garansi", judul: "Segel utuh", teks: "Dicek sebelum dikirim." },
    {
      ikon: "ongkir",
      judul: sampai,
      teks: `Otomatis, ${mulai}.`,
    },
    {
      ikon: "refund",
      judul: "Bisa refund",
      teks: "Kalau bocor, pecah, atau salah kirim.",
    },
    { ikon: "cod", judul: "Bisa COD", teks: "Bayar saat paket sampai." },
  ],
  voucherOngkir,
  // Ongkir contoh dipotong lewat voucher di atas, bukan gratis penuh.
  gratisOngkirMulai: Infinity,
}

// Kalimat di kaki halaman. Kosongkan ("") setelah nomor BPOM asli tercantum.
export const catatanKaki =
  "Ini toko contoh: sebelum berjualan, pemilik toko perlu mencantumkan nomor BPOM asli di tiap produk."

// Kategori yang hanya dipakai pagi.
export const kategoriPagi = "Tabir surya"

export type Waktu = "pagi" | "malam"

// Rak di beranda: barang per kondisi kulit, ditulis urut pemakaian.
// Paling banyak lima barang per rutinitas. warna: warna ubin di belakang rak.
export const rutinitas: {
  id: string
  nama: string
  warna: string
  pagi: string[]
  malam: string[]
}[] = [
  {
    id: "kusam",
    nama: "Kusam",
    warna: "#f7c98b",
    pagi: [
      "gel-pembersih-ringan",
      "toner-air-beras",
      "serum-vitamin-c",
      "pelembap-gel-lidah-buaya",
      "tabir-surya-spf-50",
    ],
    malam: [
      "gel-pembersih-ringan",
      "toner-air-beras",
      "serum-niacinamide",
      "krim-ceramide",
    ],
  },
  {
    id: "berminyak",
    nama: "Berminyak",
    warna: "#a9d3b4",
    pagi: [
      "gel-pembersih-ringan",
      "serum-niacinamide",
      "pelembap-gel-lidah-buaya",
      "tabir-surya-spf-50",
    ],
    malam: [
      "gel-pembersih-ringan",
      "toner-bha",
      "serum-niacinamide",
      "pelembap-gel-lidah-buaya",
    ],
  },
  {
    id: "kering",
    nama: "Kering",
    warna: "#a5cbe6",
    pagi: [
      "susu-pembersih-lembut",
      "serum-hyaluronic-acid",
      "krim-ceramide",
      "tabir-surya-spf-50",
    ],
    malam: [
      "susu-pembersih-lembut",
      "toner-air-beras",
      "serum-hyaluronic-acid",
      "krim-ceramide",
    ],
  },
  {
    id: "sensitif",
    nama: "Sensitif",
    warna: "#d3bfe4",
    pagi: ["susu-pembersih-lembut", "krim-ceramide", "tabir-surya-spf-50"],
    malam: ["susu-pembersih-lembut", "serum-hyaluronic-acid", "krim-ceramide"],
  },
]

// jarang: catatan di rak untuk barang yang tidak dipakai setiap hari.
// Cara pakai di halaman barang. Ikuti petunjuk di kemasan produkmu.
export const caraPakai: Record<
  string,
  { waktu: Waktu[]; takaran: string; jarang?: string }
> = {
  "gel-pembersih-ringan": { waktu: ["pagi", "malam"], takaran: "Satu pompa" },
  "susu-pembersih-lembut": { waktu: ["pagi", "malam"], takaran: "Dua pompa" },
  "minyak-pembersih-riasan": { waktu: ["malam"], takaran: "Tiga pompa" },
  "toner-air-beras": {
    waktu: ["pagi", "malam"],
    takaran: "Tuang seukuran koin ke telapak tangan",
  },
  "toner-bha": {
    waktu: ["malam"],
    takaran: "Satu kapas, mulai dua kali seminggu",
    jarang: "Cukup dua kali seminggu",
  },
  "serum-niacinamide": {
    waktu: ["pagi", "malam"],
    takaran: "Tiga tetes untuk seluruh wajah",
  },
  "serum-vitamin-c": {
    waktu: ["pagi"],
    takaran: "Tiga tetes, lanjutkan dengan tabir surya",
  },
  "serum-hyaluronic-acid": {
    waktu: ["pagi", "malam"],
    takaran: "Tiga tetes di kulit yang masih lembap",
  },
  "serum-retinol": {
    waktu: ["malam"],
    takaran: "Dua tetes, mulai dua kali seminggu",
    jarang: "Cukup dua kali seminggu",
  },
  "pelembap-gel-lidah-buaya": {
    waktu: ["pagi", "malam"],
    takaran: "Seukuran kacang tanah",
  },
  "krim-ceramide": {
    waktu: ["pagi", "malam"],
    takaran: "Seukuran kacang tanah",
  },
  "tabir-surya-spf-50": {
    waktu: ["pagi"],
    takaran:
      "Dua garis sepanjang jari telunjuk dan jari tengah, ulangi tiap dua jam di luar ruangan",
  },
}

// Bagian "Cari dari kandungannya". cari: kata yang ada di nama atau ringkasan.
export const kandungan = [
  {
    nama: "Niacinamide",
    cari: "niacinamide",
    guna: "Untuk kulit berminyak dan warna kulit yang tidak rata.",
  },
  {
    nama: "Ceramide",
    cari: "ceramide",
    guna: "Untuk kulit kering yang gampang terasa ketarik.",
  },
  {
    nama: "Hyaluronic acid",
    cari: "hyaluronic",
    guna: "Untuk menahan air di permukaan kulit.",
  },
  {
    nama: "Vitamin C",
    cari: "vitamin c",
    guna: "Untuk kulit kusam, dipakai pagi hari.",
  },
  {
    nama: "Salicylic acid (BHA)",
    cari: "bha",
    guna: "Untuk pori yang gampang tersumbat.",
  },
  {
    nama: "Retinol",
    cari: "retinol",
    guna: "Untuk garis halus, dipakai malam hari.",
  },
]

// Bagian "Baru mulai?" di beranda. Kosongkan ([]) untuk menghilangkannya.
export const saranPemula = [
  {
    judul: "Coba di sedikit kulit",
    teks: "Oles di belakang telinga dan tunggu sehari. Kalau perih atau merah, jangan dilanjutkan.",
  },
  {
    judul: "Satu barang baru dulu",
    teks: "Beri jeda dua minggu sebelum menambah yang lain, supaya tahu mana yang cocok.",
  },
  {
    judul: "Pisahkan retinol dan BHA",
    teks: "Pakai di malam yang berbeda supaya kulit tidak gampang iritasi.",
  },
  {
    judul: "Hamil atau menyusui?",
    teks: "Jangan pakai retinol. Untuk barang lain, tanya dokter lebih dulu.",
  },
]
