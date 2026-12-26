import { useSyncExternalStore } from "react"

// Slug barang favorit, terbaru di depan. Disimpan di browser saja.
const KUNCI = "toko-favorit"

function baca(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KUNCI) ?? "[]")
    if (!Array.isArray(data)) return []
    return [...new Set(data.filter((x): x is string => typeof x === "string"))]
  } catch {
    return []
  }
}

let daftar = baca()
const pendengar = new Set<() => void>()

export function ubahFavorit(slug: string) {
  const lain = daftar.filter((s) => s !== slug)
  const simpan = !daftar.includes(slug)
  daftar = simpan ? [slug, ...lain] : lain
  try {
    // Tab lain mungkin baru menyimpan sesuatu, jadi gabungkan dengan isinya.
    if (localStorage.getItem(KUNCI) !== null) {
      const terbaru = baca().filter((s) => s !== slug)
      daftar = simpan ? [slug, ...terbaru] : terbaru
    }
    localStorage.setItem(KUNCI, JSON.stringify(daftar))
  } catch {
    // Penyimpanan diblokir: favorit tetap jalan sampai halaman ditutup.
  }
  pendengar.forEach((f) => f())
}

export const useFavorit = () =>
  useSyncExternalStore(
    (f) => {
      pendengar.add(f)
      return () => pendengar.delete(f)
    },
    () => daftar
  )
