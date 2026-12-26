import { Link } from "react-router"

import { cariPengaturan, hargaTerendah, semuaProduk } from "@/core/katalog"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { KartuProduk } from "./kartu-produk"

// semuaProduk dari Scalev sudah urut dari yang terbaru.
const dariKatalog = {
  terbaru: () => semuaProduk,
  termurah: () =>
    semuaProduk
      .filter((p) => p.tersedia)
      .sort((a, b) => hargaTerendah(a) - hargaTerendah(b)),
}

// Satu baris berisi paling banyak lima barang.
export function DeretanProduk({
  judul,
  tujuan,
  barang = [],
  otomatis,
  beli,
}: {
  judul: string
  tujuan: string
  barang?: string[]
  otomatis?: keyof typeof dariKatalog
  beli: Beli
}) {
  const dipilih = barang.flatMap((slug) => cariPengaturan(slug) ?? [])
  // Tanpa "otomatis" tidak ada pengisi, supaya judul seperti "Paling laris"
  // tidak dipasang di barang yang belum tentu laris.
  const isi = (
    dipilih.length || !otomatis ? dipilih : dariKatalog[otomatis]()
  ).slice(0, 5)
  if (!isi.length) return null

  return (
    <section className="py-10 min-[1000px]:py-12">
      <h2 className="a-wadah a-judul a-besar">{judul}</h2>
      <ul className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 py-1 min-[700px]:scroll-px-8 min-[700px]:px-8 min-[1000px]:grid min-[1000px]:grid-cols-5 min-[1000px]:overflow-visible min-[1000px]:px-12">
        {isi.map((p) => (
          <li
            key={p.slug}
            className="w-[74vw] shrink-0 snap-start min-[700px]:w-[38vw] min-[1000px]:w-auto min-[1000px]:min-w-0"
          >
            <KartuProduk produk={p} beli={beli} />
          </li>
        ))}
      </ul>
      <div className="mt-11 text-center">
        <Link to={tujuan} className="a-tombol">
          Lihat semua barang
        </Link>
      </div>
    </section>
  )
}
