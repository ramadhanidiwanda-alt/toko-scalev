import { Link } from "react-router"

import { rupiah } from "@/core/format"
import { ubahJumlah, useKeranjang } from "@/core/keranjang"
import { BarisKeranjang } from "@/templates/etalase/baris-keranjang"
import { toko } from "@/toko.config"
import { BilahOngkir } from "./bilah-ongkir"

const tautan =
  "a-fokus inline-flex min-h-11 cursor-pointer items-center text-[13px] underline underline-offset-4"

export function Keranjang() {
  const { baris, jumlah, subtotal } = useKeranjang()
  const judul = <title>{`Keranjang · ${toko.nama}`}</title>
  if (!baris.length)
    return (
      <div className="a-wadah py-24 text-center">
        {judul}
        <h1 className="a-judul a-besar">Keranjang masih kosong</h1>
        <p className="mt-3 mb-8 text-sm">Pilih barang dulu sebelum checkout.</p>
        <Link to="/katalog" className="a-tombol">
          Lihat semua barang
        </Link>
      </div>
    )
  return (
    <div className="a-wadah pb-20">
      {judul}
      <h1 className="a-judul a-besar py-10 min-[1000px]:py-16">Keranjang</h1>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 min-[800px]:grid-cols-[minmax(0,1fr)_360px] min-[1000px]:gap-16">
        <ul className="min-w-0 border-t">
          {baris.map((b) => (
            <BarisKeranjang key={b.kunci} baris={b} />
          ))}
        </ul>
        <aside
          aria-label="Ringkasan"
          className="bg-muted p-6 min-[800px]:sticky min-[800px]:top-24"
        >
          <h2 className="text-[13px] tracking-[0.18em] uppercase">Ringkasan</h2>
          <p className="mt-5 flex justify-between gap-4 text-base tabular-nums">
            <span>Subtotal ({jumlah} barang)</span>
            <span>{rupiah(subtotal)}</span>
          </p>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Ongkir dihitung saat checkout.
          </p>
          <BilahOngkir />
          <Link to="/checkout" className="a-tombol mt-3 w-full">
            Checkout
          </Link>
          <div className="mt-3 flex flex-wrap justify-between gap-x-4">
            <Link to="/katalog" className={tautan}>
              Tambah barang lain
            </Link>
            <button
              type="button"
              className={tautan}
              onClick={() =>
                baris.forEach((b) => ubahJumlah(b.kunci, -b.jumlah))
              }
            >
              Kosongkan keranjang
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
