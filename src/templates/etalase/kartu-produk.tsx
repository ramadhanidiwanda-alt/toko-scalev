import { Plus } from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { rupiah } from "@/core/format"
import { banyakPilihan, hargaTerendah } from "@/core/katalog"
import type { Produk, Varian } from "@/core/tipe"

// Tanpa varian = ambil varian pertama yang tersedia.
export type Beli = (produk: Produk, varian?: Varian, jumlah?: number) => void

export function KartuProduk({
  produk: p,
  beli,
  besar = false,
}: {
  produk: Produk
  beli: Beli
  besar?: boolean
}) {
  const banyak = banyakPilihan(p)
  const label = !p.tersedia ? "Stok habis" : p.isiPaket ? "Paket" : null
  return (
    <article className="group relative flex h-full flex-col">
      <div
        className={`relative overflow-hidden rounded-xl bg-muted ${besar ? "aspect-square md:aspect-auto md:min-h-0 md:flex-1" : "aspect-[4/5]"}`}
      >
        <img
          src={p.gambar[0]}
          alt=""
          loading="lazy"
          style={{ objectPosition: p.posisiGambar }}
          className={`${besar ? "md:absolute md:inset-0" : ""} size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${p.tersedia ? "" : "opacity-55"}`}
        />
        {p.gambar[1] && (
          <img
            src={p.gambar[1]}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        {label && (
          <span className="absolute top-3 left-3 rounded-md bg-background px-2.5 py-1 text-[13px] font-semibold">
            {label}
          </span>
        )}
      </div>
      <div
        className={`flex items-start justify-between gap-2 pt-3 ${besar ? "" : "flex-1"}`}
      >
        <div className="min-w-0">
          <h3
            className={`leading-snug font-medium ${besar ? "text-xl" : "text-[15px]"}`}
          >
            <Link
              to={`/produk/${p.slug}`}
              className="after:absolute after:inset-0 hover:text-primary"
            >
              {p.nama}
            </Link>
          </h3>
          <p className="mt-1 text-base font-bold tabular-nums">
            {banyak && (
              <span className="text-[13px] font-normal text-muted-foreground">
                Mulai{" "}
              </span>
            )}
            {rupiah(hargaTerendah(p))}
          </p>
          {banyak && (
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              {p.varian.length
                ? `${p.varian.length} pilihan`
                : "Beberapa pilihan"}
            </p>
          )}
        </div>
        {p.tersedia && !banyak && (
          <Button
            variant="secondary"
            className="relative z-10 size-11 rounded-full hover:bg-primary hover:text-primary-foreground"
            aria-label={`Tambah ${p.nama} ke keranjang`}
            onClick={() => beli(p)}
          >
            <Plus className="size-5" />
          </Button>
        )}
      </div>
    </article>
  )
}
