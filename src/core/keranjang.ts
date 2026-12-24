import { useSyncExternalStore } from "react"

import { lacak } from "@/core/iklan"
import { cariProduk } from "@/core/katalog"
import type { Produk, Varian } from "@/core/tipe"

// Keranjang disimpan di browser. Isinya dikirim ke Scalev saat checkout,
// dan Scalev menghitung ulang harga serta stoknya.
const KUNCI = "toko-demo-keranjang"
type Isi = Record<string, number>
export type Baris = {
  kunci: string
  jumlah: number
  produk: Produk
  varian: Varian
}

function baca(): Isi {
  try {
    return JSON.parse(localStorage.getItem(KUNCI) ?? "{}") as Isi
  } catch {
    return {}
  }
}

let isi = baca()

export const slugKeranjang = () => Object.keys(isi).map((k) => k.split("|")[0])

const pendengar = new Set<() => void>()

export function ubahJumlah(kunci: string, selisih: number) {
  const [slug, id] = kunci.split("|")
  const sisa =
    cariProduk(slug)?.varian.find((v) => v.id === id)?.sisa ?? Infinity
  const jumlah = Math.min((isi[kunci] ?? 0) + selisih, sisa)
  const lainnya = Object.fromEntries(
    Object.entries(isi).filter(([k]) => k !== kunci)
  )
  // Barang yang sudah ada tetap di urutannya.
  simpan(jumlah <= 0 ? lainnya : { ...isi, [kunci]: jumlah })
}

function simpan(baru: Isi) {
  isi = baru
  try {
    localStorage.setItem(KUNCI, JSON.stringify(isi))
  } catch {
    // Penyimpanan diblokir: keranjang tetap jalan sampai halaman ditutup.
  }
  pendengar.forEach((f) => f())
}

export const kosongkan = () => simpan({})

export const tambah = (produk: Produk, varian: Varian, jumlah = 1) => {
  ubahJumlah(`${produk.slug}|${varian.id}`, jumlah)
  lacak("AddToCart", [{ produk, varian, jumlah }])
}

export function useKeranjang() {
  const data = useSyncExternalStore(
    (f) => {
      pendengar.add(f)
      return () => pendengar.delete(f)
    },
    () => isi
  )
  const baris = Object.entries(data).flatMap(([kunci, jumlah]): Baris[] => {
    const [slug, id] = kunci.split("|")
    const produk = cariProduk(slug)
    const varian = produk?.varian.find((v) => v.id === id)
    return produk && varian ? [{ kunci, jumlah, produk, varian }] : []
  })
  return {
    baris,
    jumlah: baris.reduce((n, b) => n + b.jumlah, 0),
    subtotal: baris.reduce((n, b) => n + b.jumlah * b.varian.harga, 0),
  }
}
