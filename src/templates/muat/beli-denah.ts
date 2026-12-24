import { muatRincian } from "@/core/katalog"
import { type Baris, tambah } from "@/core/keranjang"
import type { Produk } from "@/core/tipe"
import { type Barang, varianCocok } from "./denah"

export type Kelompok = {
  slug: string
  nama: string
  lebar: number
  jumlah: number
}

export type Hasil = {
  masuk: number
  gagal: { nama: string; alasan: string }[]
  cobaLagi: Kelompok[] // gagal karena jaringan
}

// Barang yang sama dan ukurannya sama dibeli sekaligus.
export function kelompokkan(isi: Barang[]): Kelompok[] {
  const daftar = new Map<string, Kelompok>()
  for (const { slug, nama, lebar } of isi) {
    const kunci = `${slug}|${lebar}`
    const jumlah = (daftar.get(kunci)?.jumlah ?? 0) + 1
    daftar.set(kunci, { slug, nama, lebar, jumlah })
  }
  return [...daftar.values()]
}

// Rincian dimuat dulu karena produk dari daftar Scalev belum membawa varian.
// Yang gagal dicatat, sisanya tetap masuk keranjang.
export async function beliDenah(
  daftar: Kelompok[],
  keranjang: Baris[]
): Promise<Hasil> {
  const rincian = await Promise.allSettled(
    daftar.map((k) => muatRincian(k.slug))
  )
  const hasil: Hasil = { masuk: 0, gagal: [], cobaLagi: [] }
  daftar.forEach((k, i) => {
    const r = rincian[i]
    const gagal = (alasan: string) => hasil.gagal.push({ nama: k.nama, alasan })
    if (r.status === "rejected") {
      hasil.cobaLagi.push(k)
      return gagal("gagal dimuat, cek internetmu")
    }
    const p: Produk | undefined = r.value
    if (!p) return gagal("tidak dijual lagi")
    const v = varianCocok(p, k.lebar)
    if (!v)
      return gagal(
        p.varian.some((x) => x.stok !== "out_of_stock")
          ? "ukuran di denah sedang habis, ukuran lain masih ada"
          : "stok habis"
      )
    const ada =
      keranjang.find((b) => b.kunci === `${p.slug}|${v.id}`)?.jumlah ?? 0
    const bisa = Math.min(k.jumlah, Math.max(0, (v.sisa ?? Infinity) - ada))
    if (bisa > 0) {
      tambah(p, v, bisa)
      hasil.masuk += bisa
    }
    if (bisa < k.jumlah)
      gagal(
        bisa > 0
          ? `stok kurang, hanya ${bisa} dari ${k.jumlah} yang masuk`
          : ada > 0
            ? "sisa stoknya sudah ada di keranjangmu"
            : "stok habis"
      )
  })
  return hasil
}
