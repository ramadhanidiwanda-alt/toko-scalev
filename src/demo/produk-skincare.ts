import type { Produk } from "@/core/tipe"
import { produk } from "@/demo/buat-produk"
import { kemasan, type KunciKemasan } from "@/demo/kemasan"

// Semua nama, harga, stok, dan deskripsi di sini karangan.
// Sebelum menjual barang asli, ganti isinya sesuai kemasan dan izin edarnya.
type Bahan = Omit<
  Parameters<typeof produk>[0],
  "slug" | "gambar" | "induk" | "namaOpsi"
> & { slug: KunciKemasan }

const rawat = (b: Bahan): Produk =>
  produk({
    ...b,
    induk: "Perawatan kulit",
    namaOpsi: b.pilihan.some((p) => p.opsi) ? ["Ukuran"] : [],
    gambar: [kemasan[b.slug].foto, kemasan[b.slug].tekstur],
  })

const daftar = (poin: string[]) =>
  `<ul>${poin.map((t) => `<li>${t}</li>`).join("")}</ul>`

const teks = (
  pembuka: string,
  detail: string[],
  pakai: string,
  perhatian: string[]
) =>
  `<p>${pembuka}</p><h3>Detail</h3>${daftar(detail)}<h3>Cara pakai</h3><p>${pakai}</p><h3>Perhatian</h3>${daftar(perhatian)}`

const ujiTempel =
  "Coba dulu sedikit di belakang telinga atau lengan bagian dalam, tunggu 24 jam."
const berhenti = "Hentikan pemakaian kalau kulit perih, merah, atau gatal."
const hindariMata = "Hindari mata. Kalau terkena, bilas dengan air."

export const produkSkincare: Produk[] = [
  rawat({
    slug: "gel-pembersih-ringan",
    nama: "Gel Pembersih Ringan",
    kategori: "Pembersih",
    ringkas: "Gel pembersih wajah dengan glycerin, busanya tipis.",
    sku: "GPR",
    pilihan: [
      { opsi: ["100 ml"], harga: 59000, berat: 150, sisa: 40 },
      { opsi: ["200 ml"], harga: 99000, berat: 270, sisa: 18 },
    ],
    deskripsi: teks(
      "Pembersih harian untuk mengangkat minyak dan debu. Glycerin membantu kulit tidak terasa kering setelah dibilas.",
      [
        "Tekstur gel bening, busa tipis",
        "Kandungan utama: glycerin",
        "Untuk kulit normal sampai berminyak",
      ],
      "Pagi dan malam. Basahi wajah, ratakan satu pompa sambil dipijat pelan, lalu bilas sampai bersih.",
      [hindariMata, berhenti]
    ),
  }),
  rawat({
    slug: "serum-niacinamide",
    nama: "Serum Niacinamide 5%",
    kategori: "Serum",
    ringkas: "Serum ringan dengan niacinamide 5% untuk kulit berminyak.",
    sku: "NIA",
    pilihan: [
      { opsi: ["20 ml"], harga: 89000, berat: 90, sisa: 32 },
      { opsi: ["30 ml"], harga: 119000, berat: 115, sisa: 14 },
    ],
    deskripsi: teks(
      "Serum encer yang mudah diratakan dan tidak lengket. Niacinamide membantu wajah tampak tidak terlalu berkilap dan warnanya tampak lebih rata.",
      [
        "Tekstur cair dan ringan",
        "Kandungan utama: niacinamide 5%",
        "Botol kaca dengan pipet",
      ],
      "Pagi dan malam, setelah toner. Ratakan tiga tetes untuk seluruh wajah, lalu lanjutkan dengan pelembap.",
      [ujiTempel, berhenti]
    ),
  }),
  rawat({
    slug: "tabir-surya-spf-50",
    nama: "Tabir Surya SPF 50",
    kategori: "Tabir surya",
    ringkas: "Tabir surya SPF 50 PA++++ dengan zinc oxide untuk wajah.",
    sku: "SPF",
    pilihan: [
      { opsi: ["30 ml"], harga: 79000, berat: 50, sisa: 36 },
      { opsi: ["50 ml"], harga: 119000, berat: 75, sisa: 20 },
    ],
    deskripsi: teks(
      "Langkah terakhir di pagi hari. Kremnya ringan, jadi nyaman dipakai di bawah riasan.",
      [
        "Perlindungan SPF 50 PA++++",
        "Kandungan utama: zinc oxide",
        "Untuk wajah dan leher",
      ],
      "Pagi, setelah pelembap. Pakai dua garis sepanjang jari telunjuk dan jari tengah, 15 menit sebelum keluar. Ulangi tiap dua jam di luar ruangan, juga setelah berkeringat atau berenang.",
      [
        "Tidak ada tabir surya yang menahan sinar matahari sepenuhnya. Tetap pakai topi dan cari tempat teduh.",
        hindariMata,
        berhenti,
      ]
    ),
  }),
  rawat({
    slug: "krim-ceramide",
    nama: "Krim Ceramide",
    kategori: "Pelembap",
    ringkas: "Pelembap krim dengan ceramide untuk kulit kering.",
    sku: "CRM",
    pilihan: [{ harga: 125000, berat: 160, sisa: 22 }],
    deskripsi: teks(
      "Krim yang cukup kental untuk kulit yang gampang terasa ketarik. Ceramide membantu menjaga kelembapan kulit.",
      ["Isi 50 ml dalam toples", "Kandungan utama: ceramide", "Tanpa pewangi"],
      "Pagi dan malam, setelah serum. Ambil seukuran kacang tanah dengan jari yang bersih, lalu ratakan di wajah dan leher.",
      [ujiTempel, berhenti]
    ),
  }),
  rawat({
    slug: "paket-dasar-tiga-langkah",
    nama: "Paket Dasar Tiga Langkah",
    kategori: "Paket",
    ringkas: "Pembersih, pelembap, dan tabir surya untuk mulai dari dasar.",
    sku: "PKD",
    pilihan: [{ harga: 179000, berat: 290, sisa: 12 }],
    isiPaket: [
      {
        nama: "Gel Pembersih Ringan, 100 ml",
        jumlah: 1,
        slug: "gel-pembersih-ringan",
      },
      {
        nama: "Pelembap Gel Lidah Buaya, 50 ml",
        jumlah: 1,
        slug: "pelembap-gel-lidah-buaya",
      },
      {
        nama: "Tabir Surya SPF 50, 30 ml",
        jumlah: 1,
        slug: "tabir-surya-spf-50",
      },
    ],
    deskripsi: teks(
      "Tiga langkah yang cukup untuk memulai. Lebih hemat daripada membeli satu per satu.",
      [
        "Gel Pembersih Ringan 100 ml",
        "Pelembap Gel Lidah Buaya 50 ml",
        "Tabir Surya SPF 50 30 ml",
      ],
      "Pagi: pembersih, pelembap, lalu tabir surya. Malam: pembersih, lalu pelembap.",
      [ujiTempel, "Baca juga perhatian di halaman tiap barang."]
    ),
  }),
  rawat({
    slug: "toner-air-beras",
    nama: "Toner Air Beras",
    kategori: "Toner",
    ringkas: "Toner ringan dengan air beras, dipakai setelah cuci muka.",
    sku: "TAB",
    pilihan: [
      { opsi: ["100 ml"], harga: 69000, berat: 150, sisa: 26 },
      { opsi: ["200 ml"], harga: 115000, berat: 265, sisa: 5 },
    ],
    deskripsi: teks(
      "Toner cair yang membuat kulit terasa segar dan lembap sebelum serum.",
      [
        "Tekstur cair seperti air",
        "Kandungan utama: air beras dan glycerin",
        "Tidak perlu dibilas",
      ],
      "Pagi dan malam, setelah cuci muka. Tuang seukuran koin ke telapak tangan, lalu tepuk pelan ke wajah.",
      [ujiTempel, berhenti]
    ),
  }),
  rawat({
    slug: "serum-vitamin-c",
    nama: "Serum Vitamin C 10%",
    kategori: "Serum",
    ringkas: "Serum pagi dengan vitamin C 10% untuk kulit kusam.",
    sku: "VTC",
    pilihan: [{ harga: 129000, berat: 90, sisa: 3 }],
    deskripsi: teks(
      "Serum untuk wajah yang tampak kusam. Dipakai pagi hari dan selalu diikuti tabir surya.",
      [
        "Isi 20 ml dalam botol kaca gelap",
        "Kandungan utama: vitamin C 10%",
        "Simpan di tempat sejuk dan gelap",
      ],
      "Pagi, setelah toner. Ratakan tiga tetes, tunggu meresap, lanjutkan dengan pelembap dan tabir surya.",
      [
        ujiTempel,
        "Kalau kulit terasa perih atau merah, bilas dan hentikan pemakaian.",
        "Jangan dipakai lagi kalau warnanya sudah berubah jadi cokelat.",
      ]
    ),
  }),
  rawat({
    slug: "pelembap-gel-lidah-buaya",
    nama: "Pelembap Gel Lidah Buaya",
    kategori: "Pelembap",
    ringkas: "Pelembap gel dengan lidah buaya, ringan di kulit berminyak.",
    sku: "PGA",
    pilihan: [
      { opsi: ["50 ml"], harga: 65000, berat: 75, sisa: 30 },
      { opsi: ["100 ml"], harga: 109000, berat: 130, sisa: 16 },
    ],
    deskripsi: teks(
      "Gel yang cepat meresap dan terasa dingin saat diratakan. Cocok untuk cuaca panas.",
      [
        "Tekstur gel, tidak berminyak",
        "Kandungan utama: ekstrak lidah buaya",
        "Untuk kulit normal sampai berminyak",
      ],
      "Pagi dan malam, setelah serum. Ratakan seukuran kacang tanah di wajah dan leher.",
      [ujiTempel, berhenti]
    ),
  }),
  rawat({
    slug: "susu-pembersih-lembut",
    nama: "Susu Pembersih Lembut",
    kategori: "Pembersih",
    ringkas: "Susu pembersih dengan oat, tanpa busa, untuk kulit kering.",
    sku: "SPL",
    pilihan: [
      { opsi: ["100 ml"], harga: 49000, berat: 150, sisa: 28 },
      { opsi: ["200 ml"], harga: 85000, berat: 270, sisa: 15 },
    ],
    deskripsi: teks(
      "Pembersih lembut yang tidak berbusa. Wajah terasa bersih tanpa rasa ketarik.",
      [
        "Tekstur seperti susu kental",
        "Kandungan utama: ekstrak oat",
        "Tanpa pewangi, untuk kulit kering dan sensitif",
      ],
      "Pagi dan malam. Ratakan dua pompa di wajah yang lembap, pijat pelan, lalu bilas dengan air biasa.",
      [ujiTempel, hindariMata, berhenti]
    ),
  }),
  rawat({
    slug: "toner-bha",
    nama: "Toner BHA 2%",
    kategori: "Toner",
    ringkas: "Toner malam dengan salicylic acid (BHA) 2% untuk pori tersumbat.",
    sku: "BHA",
    pilihan: [{ harga: 98000, berat: 150, sisa: 19 }],
    deskripsi: teks(
      "Toner yang membantu mengangkat sel kulit mati dan minyak di pori. Tidak dipakai setiap hari.",
      [
        "Isi 100 ml",
        "Kandungan utama: salicylic acid (BHA) 2%",
        "Tidak perlu dibilas",
      ],
      "Malam, setelah cuci muka. Usapkan satu kapas ke wajah, mulai dua kali seminggu. Lanjutkan dengan pelembap.",
      [
        "Jangan dipakai di malam yang sama dengan retinol.",
        "Pakai tabir surya setiap pagi selama memakai BHA.",
        "Jangan dipakai kalau kamu alergi aspirin atau salisilat.",
        "Sedang hamil atau menyusui? Tanya dokter dulu.",
        ujiTempel,
        berhenti,
      ]
    ),
  }),
  rawat({
    slug: "serum-hyaluronic-acid",
    nama: "Serum Hyaluronic Acid",
    kategori: "Serum",
    ringkas: "Serum dengan hyaluronic acid untuk kulit yang terasa kering.",
    sku: "HYA",
    pilihan: [
      { opsi: ["20 ml"], harga: 85000, berat: 90, sisa: 25 },
      { opsi: ["30 ml"], harga: 115000, berat: 115, sisa: 11 },
    ],
    deskripsi: teks(
      "Serum bening yang membantu menahan air di permukaan kulit. Paling enak dipakai saat wajah masih lembap.",
      [
        "Tekstur cair sedikit kental",
        "Kandungan utama: hyaluronic acid",
        "Tanpa pewangi",
      ],
      "Pagi dan malam. Ratakan tiga tetes di kulit yang masih lembap, lalu langsung tutup dengan pelembap.",
      [ujiTempel, berhenti]
    ),
  }),
  rawat({
    slug: "serum-retinol",
    nama: "Serum Retinol 0,2%",
    kategori: "Serum",
    ringkas: "Serum malam dengan retinol 0,2% untuk kulit dengan garis halus.",
    sku: "RTN",
    pilihan: [{ harga: 145000, berat: 90, sisa: 13 }],
    deskripsi: teks(
      "Serum malam untuk membantu menyamarkan tampilan garis halus. Mulai pelan supaya kulit terbiasa.",
      [
        "Isi 20 ml dalam botol kaca gelap",
        "Kandungan utama: retinol 0,2%",
        "Simpan di tempat sejuk dan gelap",
      ],
      "Malam, di wajah yang sudah kering. Dua tetes untuk seluruh wajah, mulai dua kali seminggu. Lanjutkan dengan pelembap.",
      [
        "Tidak untuk ibu hamil, menyusui, atau yang sedang merencanakan kehamilan.",
        "Jangan dipakai di malam yang sama dengan BHA.",
        "Pakai tabir surya setiap pagi selama memakai retinol.",
        "Kulit bisa terasa kering di awal. Kurangi pemakaian, dan hentikan kalau perih.",
        ujiTempel,
      ]
    ),
  }),
  rawat({
    slug: "minyak-pembersih-riasan",
    nama: "Minyak Pembersih Riasan",
    kategori: "Pembersih",
    ringkas: "Minyak pembersih dengan minyak biji bunga matahari.",
    sku: "MPR",
    pilihan: [{ harga: 110000, berat: 160, sisa: 0 }],
    deskripsi: teks(
      "Langkah pertama di malam hari untuk meluruhkan riasan dan tabir surya.",
      [
        "Isi 100 ml",
        "Kandungan utama: minyak biji bunga matahari",
        "Berubah seperti susu saat terkena air",
      ],
      "Malam, di wajah dan tangan yang kering. Pijat pelan tiga pompa, tambahkan sedikit air, lalu bilas. Lanjutkan dengan sabun muka.",
      [ujiTempel, hindariMata, "Lantai bisa licin, bilas sampai bersih."]
    ),
  }),
]
