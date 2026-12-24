import { memo, useState } from "react"
import { Link } from "react-router"

import { rupiah } from "@/core/format"
import { banyakPilihan, hargaTerendah, semuaProduk } from "@/core/katalog"
import type { Produk } from "@/core/tipe"
import { type Barang, ukuranDenah } from "./denah"
import { cariTempat } from "./geometri"
import { tombolGaris } from "./gaya"

const AWAL = 10

// Barang yang punya ukuran, dengan keterangan masih muat atau tidak.
export const Rak = memo(function Rak({
  isi,
  lebar,
  panjang,
  taruh,
}: {
  isi: Barang[]
  lebar: number
  panjang: number
  taruh: (p: Produk) => void
}) {
  const [hanyaMuat, setHanyaMuat] = useState(false)
  const [semua, setSemua] = useState(false)

  const daftar = semuaProduk.flatMap((p) => {
    const u = ukuranDenah(p)
    if (!u) return []
    const muat = p.tersedia && !!cariTempat(u, { lebar, panjang }, isi)
    return [{ p, u, muat }]
  })
  if (!daftar.length) return null
  const cocok = daftar.filter((x) => x.muat || !hanyaMuat)
  const tampil = semua ? cocok : cocok.slice(0, AWAL)

  return (
    <section className="mx-auto max-w-[1360px] px-4 pt-12 md:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-[clamp(28px,3.2vw,42px)] leading-tight font-bold tracking-tight">
          Tambah barang ke kamar ini
        </h2>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
          <input
            type="checkbox"
            checked={hanyaMuat}
            onChange={(e) => setHanyaMuat(e.target.checked)}
            className="size-5 accent-foreground"
          />
          Hanya yang masih muat
        </label>
      </div>
      {cocok.length === 0 && (
        <p>
          Tidak ada yang muat lagi. Hapus satu barang dari denah atau perbesar
          kamarnya.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-5">
        {tampil.map(({ p, u, muat }) => (
          <li key={p.slug} className="flex min-w-0 flex-col">
            <Link to={`/produk/${p.slug}`} className="group flex-1">
              <img
                src={p.gambar[0]}
                alt=""
                loading="lazy"
                style={{ objectPosition: p.posisiGambar }}
                className={`aspect-[4/5] w-full rounded-lg bg-muted object-cover ${p.tersedia ? "" : "opacity-55"}`}
              />
              <h3 className="mt-3 text-[19px] leading-tight font-bold group-hover:underline">
                {p.nama}
              </h3>
              <p className="mt-1 font-bold tabular-nums">
                {banyakPilihan(p) && (
                  <span className="text-sm font-normal">Mulai </span>
                )}
                {rupiah(hargaTerendah(p))}
              </p>
              <p className="text-[15px]">
                {u.lebar} × {u.dalam} cm
                {u.varian && ", ada ukuran lain"}
              </p>
            </Link>
            <p
              className={`mt-1 mb-2.5 text-[15px] font-semibold ${muat ? "" : "text-destructive"}`}
            >
              {!p.tersedia
                ? "Stok habis"
                : muat
                  ? "Masih muat"
                  : "Tidak muat lagi"}
            </p>
            <button
              type="button"
              disabled={!muat}
              aria-label={`Taruh ${p.nama} di denah`}
              onClick={() => taruh(p)}
              className={`${tombolGaris} min-h-11 px-2`}
            >
              Taruh di denah
            </button>
          </li>
        ))}
      </ul>
      {cocok.length > AWAL && (
        <button
          type="button"
          aria-expanded={semua}
          onClick={() => setSemua(!semua)}
          className={`${tombolGaris} mt-8 min-h-12 w-full px-6 sm:w-auto`}
        >
          {semua ? "Tampilkan sebagian" : `Tampilkan semua (${cocok.length})`}
        </button>
      )}
    </section>
  )
})
