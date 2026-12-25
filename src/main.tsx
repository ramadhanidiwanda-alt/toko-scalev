import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router"

import "./index.css"
import { muatAkun } from "@/core/akun"
import { catatAsalIklan } from "@/core/iklan"
import { muatKatalog } from "@/core/katalog"
import { slugKeranjang } from "@/core/keranjang"
import { namaTemplate, template } from "@/templates/daftar"
import { KerangkaGrid } from "@/templates/etalase/kerangka"
import { toko } from "@/toko.config"

const akar = createRoot(document.getElementById("root")!)

async function mulai() {
  document.documentElement.dataset.template = namaTemplate
  document.title = toko.nama
  await template.tema?.().catch(() => {})
  akar.render(
    <div className="mx-auto max-w-[1360px] px-4 pt-24 md:px-8">
      <KerangkaGrid jumlah={8} />
    </div>
  )
  try {
    await muatKatalog(slugKeranjang())
  } catch {
    akar.render(
      <div className="mx-auto max-w-[560px] px-4 py-24" role="alert">
        <h1 className="text-3xl font-bold">Toko belum bisa dibuka</h1>
        <p className="mt-2 mb-6">
          Daftar barang gagal dimuat. Cek internetmu, lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={() => void mulai()}
          className="h-12 cursor-pointer rounded-lg bg-primary px-6 font-semibold text-primary-foreground"
        >
          Coba lagi
        </button>
      </div>
    )
    return
  }
  catatAsalIklan()
  void muatAkun()
  // Tampilan dimuat setelah katalog siap, jadi semua halaman langsung punya data.
  const { default: Tampilan } = await template.tampilan()
  akar.render(
    <StrictMode>
      <BrowserRouter>
        <Tampilan />
      </BrowserRouter>
    </StrictMode>
  )
}

void mulai()
