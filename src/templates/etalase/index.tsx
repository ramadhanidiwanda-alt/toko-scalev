import { useEffect, useState } from "react"
import { Route, Routes, useLocation, useNavigate } from "react-router"

import { muatRincian } from "@/core/katalog"
import { tambah } from "@/core/keranjang"
import { toko } from "@/toko.config"
import { Akun } from "./akun"
import { Beranda } from "./beranda"
import { Checkout } from "./checkout"
import { Detail } from "./detail"
import { Kaki } from "./kaki"
import { Katalog } from "./katalog"
import type { Beli } from "./kartu-produk"
import { Kepala } from "./kepala"
import { Keranjang } from "./keranjang"
import { LaciKeranjang } from "./laci-keranjang"
import { Daftar, LupaSandi, Masuk, SandiBaru } from "./masuk"
import { HalamanInvoice } from "./invoice"
import { HalamanPesanan } from "./pesanan"

export default function Etalase() {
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
          <Route path="/katalog" element={<Katalog beli={beli} />} />
          <Route
            path="/produk/:slug"
            element={<Detail key={pathname} beli={beli} />}
          />
          <Route path="/keranjang" element={<Keranjang />} />
          <Route path="/pesanan/:slug" element={<HalamanPesanan />} />
          <Route path="/pesanan/:slug/invoice" element={<HalamanInvoice />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/masuk" element={<Masuk />} />
          {toko.buatAkun && <Route path="/daftar" element={<Daftar />} />}
          <Route path="/lupa-sandi" element={<LupaSandi />} />
          <Route path="/reset-password" element={<SandiBaru />} />
          <Route path="/akun/*" element={<Akun />} />
          <Route path="*" element={<Detail beli={beli} />} />
        </Routes>
      </main>
      <Kaki />
      <LaciKeranjang buka={laci} setBuka={setLaci} />
    </div>
  )
}
