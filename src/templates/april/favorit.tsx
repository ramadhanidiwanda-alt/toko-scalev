import { Link } from "react-router"

import { useFavorit } from "@/core/favorit"
import { cariProduk } from "@/core/katalog"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { toko } from "@/toko.config"
import { KartuProduk } from "./kartu-produk"

export function Favorit({ beli }: { beli: Beli }) {
  const barang = useFavorit().flatMap((s) => cariProduk(s) ?? [])
  return (
    <div className="a-wadah py-10 min-[700px]:py-16">
      <title>{`Favorit · ${toko.nama}`}</title>
      <h1 className="a-judul a-besar">Favorit</h1>
      {barang.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 min-[700px]:grid-cols-3 min-[1000px]:grid-cols-4 min-[1400px]:grid-cols-5">
          {barang.map((p) => (
            <KartuProduk key={p.slug} produk={p} beli={beli} />
          ))}
        </div>
      ) : (
        <div className="mt-4 text-center text-sm">
          <p className="mb-8">
            Belum ada yang disimpan. Tekan ikon hati di foto barang yang kamu
            suka.
          </p>
          <Link to="/katalog" className="a-tombol">
            Lihat semua barang
          </Link>
        </div>
      )}
    </div>
  )
}
