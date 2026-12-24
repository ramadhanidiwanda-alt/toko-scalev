import { useSyncExternalStore } from "react"

import { cariPengaturan, cariProduk, hargaTerendah } from "@/core/katalog"
import type { Produk, Varian } from "@/core/tipe"
import { toko } from "@/toko.config"
import { type Ukuran, ukuranProduk } from "@/ukuran.config"
import { type Benda, cariTempat, jepit, kelipatan5, masalah } from "./geometri"

// Isi denah disimpan di browser supaya tidak hilang saat pindah halaman.
const KUNCI = "toko-muat-denah"
const MAKS_BARANG = 60

export type Barang = Benda & {
  id: number
  slug: string
  nama: string
  jenis: Ukuran["jenis"]
  pilihan?: string // opsi yang mengubah lebar, misalnya "3 dudukan"
}

type Denah = {
  ruang: number // urutan di toko.denah, -1 kalau ukurannya sudah diubah
  lebar: number
  panjang: number
  isi: Barang[]
  pilih: number | null // id barang yang dipilih
  pesan: string
}

const angka = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n)

const sisiPreset = (sisi: "lebar" | "panjang") => toko.denah.map((r) => r[sisi])
export const BATAS = {
  lebar: {
    min: Math.min(200, ...sisiPreset("lebar")),
    maks: Math.max(500, ...sisiPreset("lebar")),
  },
  panjang: {
    min: Math.min(200, ...sisiPreset("panjang")),
    maks: Math.max(450, ...sisiPreset("panjang")),
  },
}

const dijual = (v: Varian) => v.stok !== "out_of_stock"
const termurah = (v: Varian[]): Varian | undefined =>
  v.toSorted((a, b) => a.harga - b.harga)[0]

// Nilai opsi yang mengubah lebar barang, kalau ada.
export function pilihanUkuran(p: Produk, v?: Varian) {
  const daftar = ukuranProduk(p)?.varian
  return daftar && v?.opsi.find((o) => Object.hasOwn(daftar, o))
}

// Ukuran barang di denah. Tanpa pilihan, ikut varian termurah yang tersedia.
export function ukuranDenah(p: Produk, pilihan?: string) {
  const u = ukuranProduk(p)
  if (!u) return undefined
  const nama = pilihan ?? pilihanUkuran(p, termurah(p.varian.filter(dijual)))
  return nama && u.varian && Object.hasOwn(u.varian, nama)
    ? { ...u, lebar: u.varian[nama], pilihan: nama }
    : { ...u, pilihan: undefined }
}

// Varian termurah yang tersedia dan ukurannya sama dengan yang ada di denah.
export const varianCocok = (p: Produk, lebar: number) =>
  termurah(
    p.varian.filter((v) => dijual(v) && ukuranProduk(p, v)?.lebar === lebar)
  )

export function hargaBarang(b: Barang) {
  const p = cariProduk(b.slug)
  if (!p) return 0
  return varianCocok(p, b.lebar)?.harga ?? hargaTerendah(p)
}

let urut = 0

function buatBarang(
  p: Produk | undefined,
  tempat: { x: number; y: number; putar: boolean },
  pilihan?: string
): Barang[] {
  const u = p?.tersedia ? ukuranDenah(p, pilihan) : undefined
  if (!p || !u) return []
  return [
    {
      id: ++urut,
      slug: p.slug,
      nama: u.pilihan ? `${p.nama} ${u.pilihan}` : p.nama,
      jenis: u.jenis,
      pilihan: u.pilihan,
      lebar: u.lebar,
      dalam: u.dalam,
      ...tempat,
    },
  ]
}

function dariPreset(ruang: number): Denah {
  const r = toko.denah[ruang]
  const kamar = { lebar: r?.lebar ?? 300, panjang: r?.panjang ?? 300 }
  const isi = (r?.isi ?? []).flatMap(({ slug, x, y }) =>
    buatBarang(cariPengaturan(slug), { x, y, putar: false })
  )
  return {
    ...kamar,
    ruang: r ? ruang : -1,
    isi: isi.map((b) => jepit(b, kamar)),
    pilih: null,
    pesan: "",
  }
}

function dariSimpanan(): Denah | null {
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI) ?? "null") as Record<
      string,
      unknown
    > | null
    if (!d || !angka(d.lebar) || !angka(d.panjang) || !Array.isArray(d.isi))
      return null
    const batasi = (n: number, b: { min: number; maks: number }) =>
      Math.max(b.min, Math.min(b.maks, n))
    const kamar = {
      lebar: batasi(d.lebar, BATAS.lebar),
      panjang: batasi(d.panjang, BATAS.panjang),
    }
    const lama = (d.isi as unknown[]).slice(0, MAKS_BARANG)
    const isi = lama.flatMap((x) => {
      if (!x || typeof x !== "object") return []
      const b = x as Record<string, unknown>
      if (typeof b.slug !== "string" || !angka(b.x) || !angka(b.y)) return []
      return buatBarang(
        cariPengaturan(b.slug),
        { x: b.x, y: b.y, putar: b.putar === true },
        typeof b.pilihan === "string" ? b.pilihan : undefined
      )
    })
    const r = angka(d.ruang) ? toko.denah[d.ruang] : undefined
    const samaPreset = r?.lebar === kamar.lebar && r?.panjang === kamar.panjang
    return {
      ...kamar,
      ruang: samaPreset ? (d.ruang as number) : -1,
      isi: isi.map((b) => jepit(b, kamar)),
      pilih: null,
      pesan:
        isi.length < lama.length
          ? "Sebagian barang dilepas dari denah karena habis atau tidak dijual lagi."
          : "",
    }
  } catch {
    return null
  }
}

let denah = dariSimpanan() ?? dariPreset(0)
const pendengar = new Set<() => void>()

function ubah(baru: Partial<Denah>) {
  denah = { ...denah, pesan: "", ...baru }
  try {
    const { ruang, lebar, panjang } = denah
    const isi = denah.isi.map(({ slug, pilihan, x, y, putar }) => ({
      slug,
      pilihan,
      x,
      y,
      putar,
    }))
    localStorage.setItem(KUNCI, JSON.stringify({ ruang, lebar, panjang, isi }))
  } catch {
    // Penyimpanan diblokir: denah tetap jalan sampai halaman ditutup.
  }
  pendengar.forEach((f) => f())
}

export const useDenah = () =>
  useSyncExternalStore(
    (f) => {
      pendengar.add(f)
      return () => pendengar.delete(f)
    },
    () => denah
  )

export const pakaiPreset = (i: number) => ubah(dariPreset(i))

// Kalau kamar mengecil, barang ikut didorong masuk supaya tidak hilang dari gambar.
export function aturKamar(baru: { lebar?: number; panjang?: number }) {
  const kamar = { lebar: denah.lebar, panjang: denah.panjang, ...baru }
  ubah({ ...kamar, ruang: -1, isi: denah.isi.map((b) => jepit(b, kamar)) })
}

export function pilihBarang(id: number) {
  if (denah.pilih !== id) ubah({ pilih: id })
}

const gantiBarang = (id: number, f: (b: Barang) => Barang) =>
  ubah({
    pilih: id,
    isi: denah.isi.map((b) => (b.id === id ? jepit(f(b), denah) : b)),
  })

// Dipakai saat menyeret: menempel ke kelipatan 5 cm.
export function pindahkan(id: number, x: number, y: number) {
  const lama = denah.isi.find((b) => b.id === id)
  if (!lama) return
  const baru = jepit({ ...lama, x: kelipatan5(x), y: kelipatan5(y) }, denah)
  if (baru.x !== lama.x || baru.y !== lama.y) gantiBarang(id, () => baru)
}

export const geser = (id: number, dx: number, dy: number) =>
  gantiBarang(id, (b) => ({ ...b, x: b.x + dx, y: b.y + dy }))

export const putar = (id: number) =>
  gantiBarang(id, (b) => ({ ...b, putar: !b.putar }))

export const hapus = (id: number) =>
  ubah({ pilih: null, isi: denah.isi.filter((b) => b.id !== id) })

// Hasil false = tidak ditaruh, alasannya tampil di denah.
export function taruh(p: Produk, pilihan?: string) {
  const u = p.tersedia ? ukuranDenah(p, pilihan) : undefined
  const penuh = denah.isi.length >= MAKS_BARANG
  const tempat = u && !penuh ? cariTempat(u, denah, denah.isi) : null
  const [baru] = tempat ? buatBarang(p, tempat, pilihan) : []
  if (!baru) {
    ubah({
      pesan: u
        ? `${p.nama} tidak muat lagi. Hapus satu barang atau perbesar kamarnya.`
        : `${p.nama} sedang tidak bisa ditaruh di denah.`,
    })
    return false
  }
  ubah({ isi: [...denah.isi, baru], pilih: baru.id })
  return true
}

export function teksMasalah(b: Barang, d: Denah) {
  const m = masalah(
    b,
    d,
    d.isi.filter((x) => x.id !== b.id)
  )
  if (!m) return ""
  if (m === "dinding") return "melewati dinding"
  if (m === "pintu") return "menghalangi pintu"
  return `bertabrakan dengan ${m.nama}`
}
