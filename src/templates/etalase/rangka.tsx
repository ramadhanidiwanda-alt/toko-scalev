import { type ComponentType, type ReactNode, useEffect, useState } from "react"
import { Route, Routes, useLocation, useNavigate } from "react-router"

import { muatRincian } from "@/core/katalog"
import { tambah } from "@/core/keranjang"
import { toko } from "@/toko.config"
import { Akun } from "./akun"
import { Checkout } from "./checkout"
import { Detail, type Sisipan } from "./detail"
import { Katalog } from "./katalog"
import type { Beli } from "./kartu-produk"
import { Keranjang } from "./keranjang"
import { LaciKeranjang } from "./laci-keranjang"
import { Daftar, LupaSandi, Masuk, SandiBaru } from "./masuk"
import { HalamanInvoice } from "./invoice"
import { HalamanPesanan } from "./pesanan"

// Rute, keranjang, dan checkout yang sama untuk semua template.
// Template cukup mengisi bagian yang tampilannya berbeda.
export function Rangka({
  Kepala,
  Beranda,
  Kaki,
  sisipan,
  halaman = {},
  rute,
  atasLaci,
}: {
  Kepala: ComponentType<{ bukaKeranjang: () => void }>
  Beranda: ComponentType<{ beli: Beli }>
  Kaki: ComponentType
  sisipan?: Sisipan
  // Pengganti halaman bawaan, untuk template yang susunannya berbeda.
  halaman?: {
    Katalog?: ComponentType<{ beli: Beli }>
    Detail?: ComponentType<{ beli: Beli; sisipan?: Sisipan }>
    Keranjang?: ComponentType
  }
  rute?: (beli: Beli) => ReactNode // <Route> tambahan
  atasLaci?: ReactNode // tambahan di laci keranjang
}) {
  const HalamanKatalog = halaman.Katalog ?? Katalog
  const HalamanDetail = halaman.Detail ?? Detail
  const HalamanKeranjang = halaman.Keranjang ?? Keranjang
  const [laci, setLaci] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const pergi = useNavigate()
  const beli: Beli = async (produk, varian, jumlah) => {
    // Kartu produk belum membawa varian, jadi rinciannya diambil dulu.
    const p = await muatRincian(produk.slug).catch(() => undefined)
    const v = varian ?? p?.varian.find((x) => x.stok !== "out_of_stock")
    if (!p || !v) return void pergi(`/produk/${produk.slug}`)
    tambah(p, v, jumlah)
    setLaci(true)
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Kepala bukaKeranjang={() => setLaci(true)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Beranda beli={beli} />} />
          <Route path="/katalog" element={<HalamanKatalog beli={beli} />} />
          <Route
            path="/produk/:slug"
            element={
              <HalamanDetail key={pathname} beli={beli} sisipan={sisipan} />
            }
          />
          <Route path="/keranjang" element={<HalamanKeranjang />} />
          <Route path="/pesanan/:slug" element={<HalamanPesanan />} />
          <Route path="/pesanan/:slug/invoice" element={<HalamanInvoice />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/masuk" element={<Masuk />} />
          {toko.buatAkun && <Route path="/daftar" element={<Daftar />} />}
          <Route path="/lupa-sandi" element={<LupaSandi />} />
          <Route path="/reset-password" element={<SandiBaru />} />
          <Route path="/akun/*" element={<Akun />} />
          {rute?.(beli)}
          <Route path="*" element={<HalamanDetail beli={beli} />} />
        </Routes>
      </main>
      <Kaki />
      <LaciKeranjang buka={laci} setBuka={setLaci} atas={atasLaci} />
    </div>
  )
}
