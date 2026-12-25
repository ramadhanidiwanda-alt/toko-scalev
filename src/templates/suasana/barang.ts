import { cariPengaturan, semuaProduk } from "@/core/katalog"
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
