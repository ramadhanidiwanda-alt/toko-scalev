import { useSyncExternalStore } from "react"

// Slug produk yang baru dilihat, terbaru di depan. Disimpan di browser saja.
const KUNCI = "toko-terakhir-dilihat"
const MAKS = 8

function baca(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KUNCI) ?? "[]")
    if (!Array.isArray(data)) return []
    const slug = data.filter((x): x is string => typeof x === "string")
    return [...new Set(slug)].slice(0, MAKS)
  } catch {
    return []
  }
}

// Berapa kali tiap produk dibuka di browser ini. Dipakai untuk saran di checkout.
const KUNCI_KALI = "toko-jumlah-dilihat"

export function bacaKunjungan(): Record<string, number> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KUNCI_KALI) ?? "{}")
    if (!data || typeof data !== "object") return {}
    return Object.fromEntries(
      Object.entries(data).filter(([, n]) => Number.isFinite(n))
    )
  } catch {
    return {}
  }
}

let daftar = baca()
const pendengar = new Set<() => void>()

export function catatDilihat(slug: string) {
  if (daftar[0] === slug) return
  daftar = [slug, ...daftar.filter((s) => s !== slug)].slice(0, MAKS)
  try {
    const kali = bacaKunjungan()
    localStorage.setItem(
      KUNCI_KALI,
      JSON.stringify({ ...kali, [slug]: (kali[slug] ?? 0) + 1 })
    )
    localStorage.setItem(KUNCI, JSON.stringify(daftar))
  } catch {
    // Penyimpanan diblokir: daftar tetap jalan sampai halaman ditutup.
  }
  pendengar.forEach((f) => f())
}

export const useTerakhirDilihat = () =>
  useSyncExternalStore(
    (f) => {
      pendengar.add(f)
      return () => pendengar.delete(f)
    },
    () => daftar
  )
