import { useState } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { rupiah } from "@/core/format"
import { banyakPilihan, cariProduk, hargaTerendah } from "@/core/katalog"
import { toko } from "@/toko.config"
import type { Beli } from "./kartu-produk"

// Foto ruangan dengan titik yang bisa diklik. Titik dan foto diatur di toko.config.ts.
export function BelanjaRuangan({ beli }: { beli: Beli }) {
  const r = toko.ruangan
  const titik = r.titik.flatMap((t) => {
    // Barang contoh di Scalev memakai akhiran "-contoh".
    const produk = cariProduk(t.slug) ?? cariProduk(`${t.slug}-contoh`)
    return produk ? [{ ...t, produk }] : []
  })
  const [pilih, setPilih] = useState(0)
  const aktif = titik[pilih]
  if (!aktif) return null
  const p = aktif.produk
  const banyak = banyakPilihan(p)

  return (
    <section className="mt-16 md:mt-24" aria-labelledby="judul-ruangan">
      <h2
        id="judul-ruangan"
        className="text-2xl font-bold tracking-tight md:text-[28px]"
      >
        {r.judul}
      </h2>
      <p className="mt-1.5 mb-5 max-w-[52ch] text-muted-foreground">{r.teks}</p>
      <div className="grid overflow-hidden rounded-2xl bg-secondary md:grid-cols-[2fr_1fr]">
        <div className="relative">
          <img
            src={r.gambar}
            alt={r.alt}
            loading="lazy"
            width={960}
            height={640}
            className="h-auto w-full"
          />
          {titik.map((t, i) => (
            <button
              key={t.slug}
              type="button"
              aria-label={`Lihat ${t.produk.nama}`}
              aria-pressed={i === pilih}
              onClick={() => setPilih(i)}
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
              className="group absolute grid size-11 -translate-1/2 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-primary"
            >
              <span className="grid size-8 place-items-center rounded-full bg-white shadow-md transition-transform group-hover:scale-110 group-aria-pressed:bg-primary">
                <span className="size-2.5 rounded-full bg-primary group-aria-pressed:bg-sorot" />
              </span>
            </button>
          ))}
        </div>
        <div
          className="flex flex-col justify-center p-5 md:p-7 lg:p-9"
          aria-live="polite"
        >
          <h3 className="text-2xl leading-tight font-bold tracking-tight lg:text-[30px]">
            {p.nama}
          </h3>
          <p className="mt-2 text-muted-foreground">{p.ringkas}</p>
          <p className="mt-4 text-xl font-bold tabular-nums">
            {banyak && <span className="text-sm font-normal">Mulai </span>}
            {rupiah(hargaTerendah(p))}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {!banyak && p.tersedia && (
              <Button
                className="h-12 px-5 text-base font-semibold"
                onClick={() => beli(p)}
              >
                Tambah ke keranjang
              </Button>
            )}
            <Link
              to={`/produk/${p.slug}`}
              className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
            >
              {banyak ? "Lihat pilihan" : "Lihat detail"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
