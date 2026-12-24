import type { Produk, Varian } from "@/core/tipe"

// Ukuran barang dalam cm, dipakai template Muat. Scalev tidak punya kolom ukuran,
// jadi isi sendiri di sini dengan slug produkmu. Barang tanpa ukuran tetap dijual,
// hanya tidak bisa ditaruh di denah.
// Angka di bawah untuk barang contoh dan sebagian karangan. Ukur barangmu sendiri.
export type Ukuran = {
  jenis: "sofa" | "kursi" | "meja" | "kerja" | "kasur" | "lemari" // bentuk gambarnya
  lebar: number
  dalam: number
  tinggi: number
  warna?: string // warna gambar di denah, bebas. Kosong = dipilihkan.
  varian?: Record<string, number> // lebar lain, dengan nilai opsi sebagai kunci
}

const ukuran: Record<string, Ukuran> = {
  "dipan-laci": { jenis: "kasur", lebar: 96, dalam: 206, tinggi: 60 },
  "meja-kerja-laci": {
    jenis: "kerja",
    warna: "#cfd3d4",
    lebar: 140,
    dalam: 60,
    tinggi: 75,
  },
  "kursi-kayu-kuning": {
    jenis: "kursi",
    warna: "#e2932b",
    lebar: 66,
    dalam: 72,
    tinggi: 78,
  },
  "sofa-hijau": {
    jenis: "sofa",
    warna: "#9cc4b8",
    lebar: 165,
    dalam: 76,
    tinggi: 82,
  },
  "meja-tamu-putih": {
    jenis: "meja",
    warna: "#fafafa",
    lebar: 80,
    dalam: 60,
    tinggi: 42,
    varian: { "100 cm": 100 },
  },
  "kursi-lengan-motif": {
    jenis: "kursi",
    warna: "#e8833a",
    lebar: 72,
    dalam: 78,
    tinggi: 85,
  },
  "ranjang-besi": {
    jenis: "kasur",
    lebar: 164,
    dalam: 206,
    tinggi: 110,
    varian: { "180 cm": 184 },
  },
  "sofa-putih": {
    jenis: "sofa",
    warna: "#efece2",
    lebar: 155,
    dalam: 92,
    tinggi: 96,
    varian: { "3 dudukan": 205 },
  },
  "kursi-lengan-abu": {
    jenis: "kursi",
    warna: "#a89d97",
    lebar: 82,
    dalam: 80,
    tinggi: 84,
  },
  "sofa-abu-panjang": {
    jenis: "sofa",
    warna: "#a5a19e",
    lebar: 230,
    dalam: 95,
    tinggi: 78,
  },
  "sofa-sudut-krem": {
    jenis: "sofa",
    warna: "#e6dcc3",
    lebar: 220,
    dalam: 160,
    tinggi: 85,
  },
  "sofa-bed-lipat": { jenis: "sofa", lebar: 180, dalam: 90, tinggi: 80 },
  "puf-bulat": { jenis: "kursi", lebar: 45, dalam: 45, tinggi: 42 },
  "kursi-makan-kayu": { jenis: "kursi", lebar: 45, dalam: 50, tinggi: 85 },
  "kursi-kerja-jaring": { jenis: "kursi", lebar: 60, dalam: 60, tinggi: 100 },
  "bangku-panjang": { jenis: "meja", lebar: 110, dalam: 38, tinggi: 45 },
  "meja-makan-empat-kursi": {
    jenis: "meja",
    lebar: 120,
    dalam: 75,
    tinggi: 75,
  },
  "meja-samping-bulat": { jenis: "meja", lebar: 45, dalam: 45, tinggi: 50 },
  "meja-tv-rendah": { jenis: "lemari", lebar: 150, dalam: 40, tinggi: 45 },
  "meja-rias": { jenis: "kerja", lebar: 90, dalam: 45, tinggi: 76 },
  "rak-buku-lima-susun": { jenis: "lemari", lebar: 70, dalam: 30, tinggi: 175 },
  "rak-sepatu": { jenis: "lemari", lebar: 75, dalam: 30, tinggi: 90 },
  "lemari-pakaian-dua-pintu": {
    jenis: "lemari",
    lebar: 90,
    dalam: 55,
    tinggi: 190,
  },
  "lemari-laci-empat": { jenis: "lemari", lebar: 80, dalam: 45, tinggi: 100 },
  "lemari-pajangan-kaca": {
    jenis: "lemari",
    lebar: 80,
    dalam: 40,
    tinggi: 180,
  },
  "nakas-satu-laci": { jenis: "lemari", lebar: 45, dalam: 40, tinggi: 50 },
  "dipan-kayu-queen": { jenis: "kasur", lebar: 168, dalam: 208, tinggi: 100 },
  "cermin-berdiri": { jenis: "lemari", lebar: 50, dalam: 40, tinggi: 160 },
}

export const warnaPilihan = (slug: string) =>
  Object.hasOwn(ukuran, slug) ? ukuran[slug].warna : undefined

export function ukuranProduk(p: Produk, v?: Varian): Ukuran | undefined {
  // Barang contoh di Scalev memakai akhiran "-contoh".
  const slug = p.slug.replace(/-contoh$/, "")
  if (!Object.hasOwn(ukuran, slug)) return undefined
  const u = ukuran[slug]
  const lain = v?.opsi.find((o) => u.varian && Object.hasOwn(u.varian, o))
  return lain ? { ...u, lebar: u.varian![lain] } : u
}
