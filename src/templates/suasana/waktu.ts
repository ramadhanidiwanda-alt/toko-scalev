import { useSyncExternalStore } from "react"

import "./tema.css"

// Waktu menentukan warna, foto, dan barang di beranda.
// surya: letak matahari di busur, bola: warnanya.
export const WAKTU = {
  pagi: { nama: "Pagi", surya: [44, 74], bola: "#fff3b8" },
  sore: { nama: "Sore", surya: [200, 22], bola: "#ffe08a" },
  malam: { nama: "Malam", surya: [356, 74], bola: "#f6e7df" },
} as const

export type Waktu = keyof typeof WAKTU
export const semuaWaktu = Object.keys(WAKTU) as Waktu[]

const KUNCI = "suasana-waktu"

function dariJam(): Waktu {
  const jam = new Date().getHours()
  return jam >= 4 && jam < 11
    ? "pagi"
    : jam >= 11 && jam < 18
      ? "sore"
      : "malam"
}

function awal(): Waktu {
  try {
    const simpanan = sessionStorage.getItem(KUNCI)
    return semuaWaktu.find((w) => w === simpanan) ?? dariJam()
  } catch {
    return dariJam()
  }
}

let kini = awal()
document.documentElement.dataset.waktu = kini

const pendengar = new Set<() => void>()

export function gantiWaktu(baru: Waktu) {
  if (baru === kini) return
  kini = baru
  const html = document.documentElement
  html.dataset.beralih = ""
  html.dataset.waktu = baru
  try {
    sessionStorage.setItem(KUNCI, baru)
  } catch {
    // Penyimpanan diblokir: pilihan tetap jalan sampai halaman ditutup.
  }
  pendengar.forEach((f) => f())
}

function dengarkan(f: () => void) {
  pendengar.add(f)
  return () => pendengar.delete(f)
}

export const useWaktu = () => useSyncExternalStore(dengarkan, () => kini)
