import { hargaTerendah, semuaProduk } from "@/core/katalog"
import { bacaKunjungan } from "@/core/terakhir-dilihat"
import type { Produk } from "@/core/tipe"

export type Saran = { produk: Produk; seringDilihat: boolean }

// Urutan saran di checkout:
// 1. Barang yang paling sering dibuka pengunjung ini (dihitung di browsernya sendiri).
// 2. Barang dari kategori yang belum ada di keranjang, supaya saling melengkapi.
// 3. Barang yang lebih murah, supaya mudah ditambahkan.
// Barang yang habis atau sudah ada di keranjang tidak ikut.
export function saranCheckout(keranjang: Produk[], jumlah: number): Saran[] {
  const kunjungan = bacaKunjungan()
  const slug = new Set(keranjang.map((p) => p.slug))
  const kategori = new Set(keranjang.map((p) => p.kategori))
  return semuaProduk
    .filter((p) => p.tersedia && !slug.has(p.slug))
    .map((p) => ({ produk: p, kali: kunjungan[p.slug] ?? 0 }))
    .sort(
      (a, b) =>
        b.kali - a.kali ||
        Number(kategori.has(a.produk.kategori)) -
          Number(kategori.has(b.produk.kategori)) ||
        hargaTerendah(a.produk) - hargaTerendah(b.produk)
    )
    .slice(0, jumlah)
    .map(({ produk, kali }) => ({ produk, seringDilihat: kali >= 2 }))
}
