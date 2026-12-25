import { Link } from "react-router"

import { rupiah } from "@/core/format"
import { ubahJumlah, useKeranjang } from "@/core/keranjang"
import { toko } from "@/toko.config"
import { BarisKeranjang } from "./baris-keranjang"
import { Jaminan } from "./jaminan"
import { InfoOngkir } from "./voucher"

const tautan = "font-semibold text-primary underline underline-offset-4"

export function KeranjangKosong() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-20 md:px-8">
      <h1 className="text-3xl font-bold">Keranjang masih kosong</h1>
      <p className="mt-2 mb-6">Pilih barang dulu sebelum checkout.</p>
      <Link to="/katalog" className={tautan}>
        Lihat semua barang
      </Link>
    </div>
  )
}

export function Keranjang() {
  const { baris, jumlah, subtotal } = useKeranjang()
  if (!baris.length) return <KeranjangKosong />
  return (
    <div className="mx-auto grid max-w-[1160px] items-start gap-10 px-4 pt-8 pb-20 md:grid-cols-[7fr_5fr] md:gap-16 md:px-8 md:pt-12">
      <title>{`Keranjang · ${toko.nama}`}</title>
      <div className="min-w-0">
        <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-[40px]">
          Keranjang
        </h1>
        <ul className="border-t">
          {baris.map((b) => (
            <BarisKeranjang key={b.kunci} baris={b} />
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap gap-x-6">
          <Link to="/katalog" className={`${tautan} py-3`}>
            Tambah barang lain
          </Link>
          <button
            type="button"
            className="cursor-pointer py-3 text-muted-foreground underline underline-offset-4"
            onClick={() => baris.forEach((b) => ubahJumlah(b.kunci, -b.jumlah))}
          >
            Kosongkan keranjang
          </button>
        </div>
      </div>
      <aside className="rounded-2xl bg-muted p-5 md:sticky md:top-36 md:p-7">
        <h2 className="text-xl font-bold">Ringkasan</h2>
        <p className="mt-5 flex justify-between text-lg font-bold tabular-nums">
          <span>Subtotal ({jumlah} barang)</span>
          <span>{rupiah(subtotal)}</span>
        </p>
        <p className="mt-1 text-[15px] text-muted-foreground">
          <InfoOngkir subtotal={subtotal} />
        </p>
        <Link
          to="/checkout"
          className="mt-6 grid h-13 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/85"
        >
          Lanjut ke checkout
        </Link>
        <div className="mt-6 border-t pt-6">
          <Jaminan ringkas />
        </div>
      </aside>
    </div>
  )
}
