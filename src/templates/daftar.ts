import type { ComponentType } from "react"

import { templateAktif } from "@/toko.config"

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
  rutin: {
    tema: () => import("./rutin/tema.css"),
    tampilan: () => import("./rutin"),
  },
  april: {
    tema: () => import("./april/tema.css"),
    tampilan: () => import("./april"),
  },
}

export const namaTemplate = Object.hasOwn(daftar, templateAktif)
  ? templateAktif
  : "etalase"
if (namaTemplate !== templateAktif)
  console.warn(`Template "${templateAktif}" tidak ada, memakai etalase.`)
export const template = daftar[namaTemplate]
