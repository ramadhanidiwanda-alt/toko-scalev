import { useEffect, useSyncExternalStore } from "react"

import { rupiah } from "@/core/format"
import {
  adaScalev,
  ambilDaftar,
  ambilRincian,
  GalatScalev,
  pakaiDemo,
} from "@/core/scalev"
import type { Produk } from "@/core/tipe"
import { pakaiFotoContoh } from "@/demo/foto-scalev"
import { produkContoh } from "@/demo/produk"

// Satu-satunya pintu ke data produk. Isinya dari Scalev, atau data contoh
// kalau kunci belum diatur.
export let semuaProduk: Produk[] = produkContoh
export let sumber: "scalev" | "contoh" = "contoh"
// Terisi kalau Scalev gagal dan komputer pembuat toko memakai data contoh.
export let peringatan = ""

export const cariProduk = (slug?: string) =>
  semuaProduk.find((p) => p.slug === slug)

// Untuk slug yang ditulis di pengaturan. Barang contoh di Scalev memakai akhiran "-contoh".
export const cariPengaturan = (slug: string) =>
  cariProduk(slug) ?? cariProduk(`${slug}-contoh`)

export const hargaTerendah = (p: Produk) =>
  p.varian.length
    ? Math.min(...p.varian.map((v) => v.harga))
    : (p.hargaMulai ?? 0)

export const banyakPilihan = (p: Produk) =>
  p.varian.length ? p.varian.length > 1 : !!p.beragam

// Varian termurah yang masih ada. Butuh rincian produk yang sudah dimuat.
export const varianTermurah = (p: Produk) =>
  p.varian
    .filter((v) => v.stok !== "out_of_stock" && v.sisa !== 0)
    .sort((a, b) => a.harga - b.harga)
    .at(0)

export const teksHarga = (p: Produk) =>
  `${banyakPilihan(p) ? "Mulai " : ""}${rupiah(hargaTerendah(p))}`

// Dipanggil sekali sebelum halaman pertama tampil.
export async function muatKatalog(slugKeranjang: string[]) {
  if (!adaScalev) return
  try {
    semuaProduk = (await ambilDaftar()).map(pakaiFotoContoh)
    sumber = "scalev"
    peringatan = ""
    // Isi keranjang butuh harga dan stok varian, jadi dimuat duluan.
    await Promise.allSettled([...new Set(slugKeranjang)].map(muatRincian))
  } catch (e) {
    // Toko yang sudah tayang tidak boleh diam-diam menampilkan barang contoh.
    if (!import.meta.env.DEV) throw e
    pakaiDemo()
    peringatan = "Scalev belum tersambung, ini barang contoh"
    console.warn(peringatan, e)
  }
}

type Keadaan = "memuat" | "ada" | "tidak-ada" | "gagal"
const keadaan = new Map<string, Keadaan>()
const berjalan = new Map<string, Promise<Produk | undefined>>()
const pendengar = new Set<() => void>()

function catat(slug: string, k: Keadaan) {
  keadaan.set(slug, k)
  pendengar.forEach((f) => f())
}

// Mengembalikan produk lengkap dengan varian, atau undefined kalau tidak ada.
export function muatRincian(slug: string): Promise<Produk | undefined> {
  const p = cariProduk(slug)
  if (sumber === "contoh" || (p && !p.belumLengkap)) return Promise.resolve(p)
  const lama = berjalan.get(slug)
  if (lama) return lama
  catat(slug, "memuat")
  const baru = ambilRincian(slug)
    .then(pakaiFotoContoh)
    .then((isi) => {
      semuaProduk = cariProduk(slug)
        ? semuaProduk.map((x) => (x.slug === slug ? isi : x))
        : [...semuaProduk, isi]
      catat(slug, isi.varian.length ? "ada" : "tidak-ada")
      return isi.varian.length ? isi : undefined
    })
    .catch((e: unknown) => {
      if (e instanceof GalatScalev && e.status === 404) {
        catat(slug, "tidak-ada")
        return undefined
      }
      catat(slug, "gagal")
      throw e
    })
    .finally(() => berjalan.delete(slug))
  berjalan.set(slug, baru)
  return baru
}

export function useRincian(slug = ""): {
  produk?: Produk
  keadaan: Keadaan
} {
  const k = useSyncExternalStore(
    (f) => {
      pendengar.add(f)
      return () => pendengar.delete(f)
    },
    () => keadaan.get(slug)
  )
  useEffect(() => {
    if (slug) muatRincian(slug).catch(() => {})
  }, [slug])
  const p = cariProduk(slug)
  if (p?.varian.length) return { produk: p, keadaan: "ada" }
  if (!slug || sumber === "contoh") return { keadaan: "tidak-ada" }
  return { produk: p, keadaan: k ?? "memuat" }
}
