import type { Produk, StatusStok, Varian } from "@/core/tipe"
import { foto } from "@/demo/foto"

// Semua nama, harga, stok, dan deskripsi di sini karangan.
type Pilihan = { opsi?: string[]; harga: number; berat: number; sisa?: number }

const status = (sisa: number): StatusStok =>
  sisa === 0 ? "out_of_stock" : sisa <= 5 ? "low_stock" : "in_stock"

function varian(sku: string, pilihan: Pilihan[]): Varian[] {
  return pilihan.map(({ opsi = [], harga, berat, sisa = 24 }, i) => ({
    id: `${sku}-${i + 1}`,
    nama: opsi.join(", ") || "Standar",
    opsi,
    harga,
    berat,
    sku: `${sku}-${i + 1}`,
    sisa,
    stok: status(sisa),
  }))
}

type Bahan = Omit<
  Produk,
  "varian" | "tersedia" | "namaOpsi" | "jalurKategori"
> & { namaOpsi?: string[]; sku: string; pilihan: Pilihan[] }

function produk({ sku, pilihan, namaOpsi = [], ...p }: Bahan): Produk {
  const v = varian(sku, pilihan)
  return {
    ...p,
    namaOpsi,
    jalurKategori: `Rumah > ${p.kategori}`,
    varian: v,
    tersedia: v.some((x) => x.stok !== "out_of_stock"),
  }
}

const teks = (pembuka: string, poin: string[], perawatan: string) =>
  `<p>${pembuka}</p><h3>Detail</h3><ul>${poin.map((t) => `<li>${t}</li>`).join("")}</ul><h3>Perawatan</h3><p>${perawatan}</p>`

export const produkContoh: Produk[] = [
  produk({
    slug: "kursi-lengan-motif",
    nama: "Kursi Lengan Motif",
    kategori: "Kursi",
    ringkas: "Kursi baca berlapis kain motif dengan kaki kayu.",
    gambar: [foto.kursi],
    posisiGambar: "35% 50%",
    sku: "KRS",
    pilihan: [{ harga: 2450000, berat: 14500, sisa: 4 }],
    deskripsi: teks(
      "Dudukannya dalam dan sandarannya sedikit miring, enak untuk membaca lama. Motif jingganya cukup kuat untuk jadi satu-satunya warna di ruangan.",
      [
        "Rangka dan kaki kayu",
        "Pelapis kain bermotif",
        "Ukuran 72 × 78 × 85 cm",
        "Bantal pada foto tidak termasuk",
      ],
      "Sedot debu seminggu sekali. Bersihkan noda dengan kain lembap, jangan direndam."
    ),
  }),
  produk({
    slug: "sofa-hijau",
    nama: "Sofa Hijau",
    kategori: "Sofa",
    ringkas: "Sofa dua dudukan warna hijau lembut.",
    gambar: [foto.sofaHijau],
    sku: "SFH",
    pilihan: [{ harga: 5900000, berat: 38000, sisa: 2 }],
    deskripsi: teks(
      "Lebarnya pas untuk ruang tamu kecil atau di bawah jendela. Warnanya tenang dan mudah dipadukan.",
      [
        "Rangka kayu, pelapis kain",
        "Lebar 165 cm",
        "Dua dudukan",
        "Bantal hias tidak termasuk",
      ],
      "Sedot debu di sela dudukan. Jauhkan dari sinar matahari langsung."
    ),
  }),
  produk({
    slug: "meja-tamu-putih",
    nama: "Meja Tamu Putih",
    kategori: "Meja",
    ringkas: "Meja rendah mengilap dengan rangka logam.",
    gambar: [foto.mejaTamu],
    posisiGambar: "75% 50%",
    namaOpsi: ["Lebar"],
    sku: "MJT",
    pilihan: [
      { opsi: ["80 cm"], harga: 1650000, berat: 21000, sisa: 9 },
      { opsi: ["100 cm"], harga: 1950000, berat: 26000, sisa: 5 },
    ],
    deskripsi: teks(
      "Permukaannya memantulkan cahaya, jadi ruang kecil terasa lebih lega. Ada rak bawah untuk buku dan majalah.",
      ["Papan lapis cat mengilap", "Rangka logam", "Tinggi 42 cm"],
      "Lap dengan kain lembut. Pakai tatakan untuk gelas panas."
    ),
  }),
  produk({
    slug: "lampu-meja-kuningan",
    nama: "Lampu Meja Kuningan",
    kategori: "Dekorasi",
    ringkas: "Tiang kuningan dengan kap putih.",
    gambar: [foto.lampu],
    sku: "LMP",
    pilihan: [{ harga: 540000, berat: 2100, sisa: 11 }],
    deskripsi: teks(
      "Kap putihnya menyebarkan cahaya merata, cukup untuk membaca di samping tempat tidur.",
      [
        "Tiang logam warna kuningan",
        "Tinggi 48 cm",
        "Bohlam E27 tidak termasuk",
      ],
      "Cabut kabel sebelum membersihkan. Lap tiang dengan kain kering."
    ),
  }),
  produk({
    slug: "kursi-kayu-kuning",
    nama: "Kursi Kayu Kuning",
    kategori: "Kursi",
    ringkas: "Rangka kayu dengan dudukan kain kuning.",
    gambar: [foto.ruangTamu],
    posisiGambar: "86% 50%",
    sku: "KRK",
    pilihan: [{ harga: 1890000, berat: 9800, sisa: 7 }],
    deskripsi: teks(
      "Warnanya hangat dan rangkanya ringan, mudah dipindah ke mana saja.",
      [
        "Rangka kayu",
        "Dudukan dan sandaran kain",
        "Lebar 66 cm",
        "Bantal hias tidak termasuk",
      ],
      "Lap rangka dengan kain kering. Sarung dudukan bisa dilepas."
    ),
  }),
  produk({
    slug: "sofa-putih",
    nama: "Sofa Putih",
    kategori: "Sofa",
    ringkas: "Sofa empuk dengan sandaran kepala.",
    gambar: [foto.sofaPutih],
    posisiGambar: "62% 100%",
    namaOpsi: ["Dudukan"],
    sku: "SFP",
    pilihan: [
      { opsi: ["2 dudukan"], harga: 6400000, berat: 46000, sisa: 6 },
      { opsi: ["3 dudukan"], harga: 7800000, berat: 58000, sisa: 3 },
    ],
    deskripsi: teks(
      "Sandarannya tinggi dan busanya padat, nyaman untuk menonton lama.",
      [
        "Rangka kayu, pelapis kulit sintetis",
        "2 dudukan 155 cm, 3 dudukan 205 cm",
        "Bantal hias tidak termasuk",
      ],
      "Lap dengan kain lembap. Hindari cairan pemutih."
    ),
  }),
  produk({
    slug: "dipan-laci",
    nama: "Dipan Laci",
    kategori: "Kamar tidur",
    ringkas: "Tempat tidur satu orang dengan laci di bawahnya.",
    gambar: [foto.kamarKerja],
    posisiGambar: "14% 50%",
    sku: "DPN",
    pilihan: [{ harga: 4350000, berat: 62000, sisa: 5 }],
    deskripsi: teks(
      "Laci di bagian bawah cukup untuk sprei, selimut, dan baju musim hujan.",
      ["Papan lapis", "Untuk kasur 90 × 200 cm", "Kasur tidak termasuk"],
      "Lap dengan kain kering. Jangan menarik laci melebihi batas."
    ),
  }),
  produk({
    slug: "paket-ruang-tamu",
    nama: "Paket Ruang Tamu",
    kategori: "Sofa",
    ringkas: "Sofa, kursi lengan, dan meja tamu dalam satu paket.",
    gambar: [foto.ruangPutih],
    sku: "PKT",
    pilihan: [{ harga: 9900000, berat: 92000, sisa: 3 }],
    isiPaket: [
      { nama: "Sofa Putih, 2 dudukan", jumlah: 1 },
      { nama: "Kursi Lengan Abu", jumlah: 1 },
      { nama: "Meja Tamu Putih, 80 cm", jumlah: 1 },
    ],
    deskripsi: teks(
      "Tiga barang yang sudah serasi, jadi tidak perlu mencocokkan sendiri.",
      ["Sofa Putih 2 dudukan", "Kursi Lengan Abu", "Meja Tamu Putih 80 cm"],
      "Ikuti petunjuk perawatan tiap barang."
    ),
  }),
  produk({
    slug: "kursi-lengan-abu",
    nama: "Kursi Lengan Abu",
    kategori: "Kursi",
    ringkas: "Kursi tunggal berkancing dengan busa tebal.",
    gambar: [foto.ruangPutih],
    posisiGambar: "92% 50%",
    sku: "KRA",
    pilihan: [{ harga: 2750000, berat: 18500, sisa: 6 }],
    deskripsi: teks(
      "Teman yang pas untuk sofa putih, atau berdiri sendiri di sudut baca.",
      ["Rangka kayu, pelapis kain", "Lebar 82 cm"],
      "Sedot debu seminggu sekali."
    ),
  }),
  produk({
    slug: "meja-kerja-laci",
    nama: "Meja Kerja Laci",
    kategori: "Meja",
    ringkas: "Meja panjang dengan laci susun di satu sisi.",
    gambar: [foto.kamarKerja],
    posisiGambar: "88% 50%",
    sku: "MJK",
    pilihan: [{ harga: 2850000, berat: 34000, sisa: 8 }],
    deskripsi: teks(
      "Cukup panjang untuk laptop, buku catatan, dan lampu tanpa terasa sesak.",
      [
        "Papan lapis",
        "Panjang 140 cm",
        "Tiga laci",
        "Kursi dan komputer tidak termasuk",
      ],
      "Lap dengan kain lembap lalu keringkan."
    ),
  }),
  produk({
    slug: "sofa-abu-panjang",
    nama: "Sofa Abu Panjang",
    kategori: "Sofa",
    ringkas: "Sofa rendah berlapis kain abu untuk ruang luas.",
    gambar: [foto.sofaAbu],
    posisiGambar: "22% 50%",
    sku: "SFA",
    pilihan: [{ harga: 8600000, berat: 71000, sisa: 2 }],
    deskripsi: teks(
      "Dudukannya lebar, enak untuk selonjoran sepanjang sore.",
      [
        "Rangka kayu, pelapis kain",
        "Lebar 230 cm",
        "Bantal hias tidak termasuk",
      ],
      "Sedot debu di sela dudukan setiap minggu."
    ),
  }),
  produk({
    slug: "ranjang-besi",
    nama: "Ranjang Besi",
    kategori: "Kamar tidur",
    ringkas: "Kepala ranjang besi lengkung bergaya klasik.",
    gambar: [foto.ranjangBesi],
    posisiGambar: "20% 50%",
    namaOpsi: ["Lebar"],
    sku: "RJB",
    pilihan: [
      { opsi: ["160 cm"], harga: 3600000, berat: 41000, sisa: 4 },
      { opsi: ["180 cm"], harga: 4100000, berat: 47000, sisa: 0 },
    ],
    deskripsi: teks(
      "Lengkungannya sederhana dan tidak termakan mode.",
      ["Besi cat bubuk", "Panjang 200 cm", "Kasur dan sprei tidak termasuk"],
      "Kencangkan baut enam bulan sekali."
    ),
  }),
  produk({
    slug: "vas-putih",
    nama: "Vas Putih",
    kategori: "Dekorasi",
    ringkas: "Bentuk ramping untuk beberapa tangkai bunga.",
    gambar: [foto.vasPutih, foto.vasBiru],
    namaOpsi: ["Ukuran"],
    sku: "VSP",
    pilihan: [
      { opsi: ["Kecil"], harga: 129000, berat: 450, sisa: 20 },
      { opsi: ["Besar"], harga: 179000, berat: 800, sisa: 3 },
    ],
    deskripsi: teks(
      "Lehernya sempit, jadi tiga tangkai bunga saja sudah terlihat penuh.",
      ["Keramik", "Kecil 18 cm, besar 26 cm", "Bunga tidak termasuk"],
      "Ganti air setiap dua hari."
    ),
  }),
  produk({
    slug: "lilin-toples",
    nama: "Lilin Toples",
    kategori: "Dekorasi",
    ringkas: "Lilin wangi dalam toples kaca dengan tutup logam.",
    gambar: [foto.lilinToples, foto.lilinMeja],
    namaOpsi: ["Aroma", "Ukuran"],
    sku: "LLN",
    pilihan: [
      { opsi: ["Kayu manis", "Kecil"], harga: 78000, berat: 300, sisa: 16 },
      { opsi: ["Kayu manis", "Besar"], harga: 118000, berat: 520, sisa: 7 },
      { opsi: ["Vanila", "Kecil"], harga: 78000, berat: 300, sisa: 4 },
      { opsi: ["Vanila", "Besar"], harga: 118000, berat: 520, sisa: 0 },
      { opsi: ["Kopi", "Kecil"], harga: 82000, berat: 300, sisa: 12 },
      { opsi: ["Kopi", "Besar"], harga: 124000, berat: 520, sisa: 10 },
    ],
    deskripsi: teks(
      "Wanginya lembut dan tidak memenuhi seluruh rumah. Toplesnya bisa dipakai lagi setelah lilin habis.",
      [
        "Lilin kedelai, sumbu kapas",
        "Kecil menyala sekitar 25 jam, besar sekitar 40 jam",
      ],
      "Potong sumbu sampai 5 mm sebelum dinyalakan. Jangan ditinggal saat menyala."
    ),
  }),
  produk({
    slug: "vas-botol-hijau",
    nama: "Vas Botol Hijau",
    kategori: "Dekorasi",
    ringkas: "Glasir hijau kebiruan, tiap vas sedikit berbeda.",
    gambar: [foto.vasHijau],
    namaOpsi: ["Ukuran"],
    sku: "VSH",
    pilihan: [
      { opsi: ["Kecil"], harga: 159000, berat: 600, sisa: 18 },
      { opsi: ["Besar"], harga: 219000, berat: 1100, sisa: 9 },
    ],
    deskripsi: teks(
      "Warna glasirnya berubah dari hijau ke biru, jadi tidak ada dua vas yang sama persis.",
      ["Keramik glasir", "Kecil 16 cm, besar 24 cm", "Dijual satuan"],
      "Lap dengan kain lembap."
    ),
  }),
  produk({
    slug: "nampan-kayu-bulat",
    nama: "Nampan Kayu Bulat",
    kategori: "Dekorasi",
    ringkas: "Irisan kayu utuh untuk alas hiasan meja.",
    gambar: [foto.nampan],
    posisiGambar: "50% 70%",
    sku: "NMP",
    pilihan: [{ harga: 210000, berat: 1500, sisa: 6 }],
    deskripsi: teks(
      "Dipotong dari satu batang, kulit kayunya dibiarkan di bagian tepi.",
      [
        "Kayu utuh",
        "Diameter sekitar 32 cm",
        "Hiasan pada foto tidak termasuk",
      ],
      "Olesi minyak kayu tiga bulan sekali. Jangan direndam."
    ),
  }),
  produk({
    slug: "jam-weker",
    nama: "Jam Weker",
    kategori: "Dekorasi",
    ringkas: "Jam meja klasik dengan dua lonceng.",
    gambar: [foto.jam],
    posisiGambar: "30% 50%",
    sku: "JAM",
    pilihan: [{ harga: 145000, berat: 350, sisa: 0 }],
    deskripsi: teks(
      "Loncengnya nyaring, cocok untuk yang susah bangun pagi.",
      ["Logam", "Satu baterai AA, tidak termasuk"],
      "Lepas baterai kalau lama tidak dipakai."
    ),
  }),
]
