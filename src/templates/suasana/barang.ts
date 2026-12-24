import { rupiah } from "@/core/format"
import {
  banyakPilihan,
  cariPengaturan,
  hargaTerendah,
  semuaProduk,
} from "@/core/katalog"
import type { Produk } from "@/core/tipe"
import { toko } from "@/toko.config"
import { semuaWaktu, type Waktu } from "./waktu"

const JUMLAH = 5

// Barang dari pengaturan. Kalau kurang dari lima, misalnya karena slug tokomu
// berbeda, sisanya diambil dari barang lain yang tersedia.
export function barangSuasana(waktu: Waktu): Produk[] {
  const pilihan = new Map<string, Produk>()
  for (const slug of toko.suasana[waktu].barang) {
    const p = cariPengaturan(slug)
    if (p) pilihan.set(p.slug, p)
  }
  const lain = semuaProduk.filter((p) => p.tersedia && !pilihan.has(p.slug))
  // Mulai dari urutan berbeda supaya tiap waktu tidak menampilkan barang yang sama.
  const mulai = lain.length
    ? (semuaWaktu.indexOf(waktu) * JUMLAH) % lain.length
    : 0
  return [
    ...pilihan.values(),
    ...lain.slice(mulai),
    ...lain.slice(0, mulai),
  ].slice(0, JUMLAH)
}

// Varian termurah yang masih ada. Butuh rincian produk yang sudah dimuat.
export const varianTermurah = (p: Produk) =>
  p.varian
    .filter((v) => v.stok !== "out_of_stock" && v.sisa !== 0)
    .sort((a, b) => a.harga - b.harga)
    .at(0)

export const teksHarga = (p: Produk) =>
  `${banyakPilihan(p) ? "Mulai " : ""}${rupiah(hargaTerendah(p))}`
