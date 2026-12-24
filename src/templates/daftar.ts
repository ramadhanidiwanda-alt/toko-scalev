import type { ComponentType } from "react"

import { toko } from "@/toko.config"

type Template = {
  tema?: () => Promise<unknown> // warna dan huruf, dimuat sebelum layar pertama
  tampilan: () => Promise<{ default: ComponentType }>
}

// Template baru: buat foldernya, lalu daftarkan di sini.
const daftar: Record<string, Template> = {
  etalase: { tampilan: () => import("./etalase") },
  muat: {
    tema: () => import("./muat/tema.css"),
    tampilan: () => import("./muat"),
  },
  suasana: {
    tema: () => import("./suasana/waktu"),
    tampilan: () => import("./suasana"),
  },
}

// Saat npm run dev, tambahkan ?template=muat di alamat untuk mencoba tampilan
// lain. Pilihan itu diingat sampai tab ditutup.
function percobaan() {
  if (!import.meta.env.DEV) return null
  const kunci = "coba-template"
  try {
    const baru = new URLSearchParams(location.search).get("template")
    if (baru) sessionStorage.setItem(kunci, baru)
    return sessionStorage.getItem(kunci)
  } catch {
    return null
  }
}

const diminta: string =
  percobaan() || import.meta.env.VITE_TEMPLATE || toko.template
export const namaTemplate = Object.hasOwn(daftar, diminta) ? diminta : "etalase"
if (namaTemplate !== diminta)
  console.warn(`Template "${diminta}" tidak ada, memakai etalase.`)
export const template = daftar[namaTemplate]
