import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router"

import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { rupiah } from "@/core/format"
import { banyakPilihan, cariPengaturan, hargaTerendah } from "@/core/katalog"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { gaya } from "@/toko.april"
import { KartuProduk } from "./kartu-produk"

const panah =
  "a-fokus absolute top-1/2 z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-foreground shadow-md"

// Foto dengan titik yang bisa dipilih. Isinya diatur di toko.april.ts.
export function BelanjaGaya({ beli }: { beli: Beli }) {
  const daftar = gaya.flatMap((g) => {
    const titik = g.titik.flatMap((t) => {
      const produk = cariPengaturan(t.slug)
      return produk ? [{ ...t, produk }] : []
    })
    return titik.length ? [{ ...g, titik }] : []
  })
  const [api, setApi] = useState<CarouselApi>()
  const [pilih, setPilih] = useState({ foto: 0, titik: 0 })

  useEffect(() => {
    if (!api) return
    const catat = () => setPilih({ foto: api.selectedScrollSnap(), titik: 0 })
    api.on("select", catat)
    return () => void api.off("select", catat)
  }, [api])

  const p = daftar[pilih.foto]?.titik[pilih.titik]?.produk
  if (!p) return null

  const geser = (arah: number) =>
    api?.scrollTo((pilih.foto + arah + daftar.length) % daftar.length)
  const beda = p.varian.length
    ? new Set(p.varian.map((v) => v.harga)).size > 1
    : banyakPilihan(p)

  return (
    <section
      aria-labelledby="judul-gaya"
      className="a-wadah border-t py-10 min-[1000px]:py-16"
    >
      <h2 id="judul-gaya" className="a-judul mb-8">
        Belanja gayanya
      </h2>
      <div className="relative min-[1000px]:grid min-[1000px]:grid-cols-2 min-[1000px]:items-center min-[1000px]:px-12">
        <div className="relative mx-auto w-full max-w-[550px] min-w-0 min-[1000px]:static min-[1000px]:mr-0">
          <Carousel
            setApi={setApi}
            opts={{ loop: true }}
            aria-label="Pilihan gaya"
            className="min-[1000px]:relative"
          >
            <CarouselContent className="ml-0">
              {daftar.map((g, i) => (
                <CarouselItem
                  key={g.alt}
                  className="pl-0"
                  aria-label={`${i + 1} dari ${daftar.length}`}
                  inert={i !== pilih.foto}
                >
                  <div className="relative aspect-[550/733] bg-muted">
                    <img
                      src={g.gambar}
                      alt={g.alt}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                    {g.titik.map((t, j) => (
                      <button
                        key={t.slug}
                        type="button"
                        aria-label={`Pilih ${t.produk.nama}`}
                        aria-pressed={i === pilih.foto && j === pilih.titik}
                        onClick={() => setPilih({ foto: i, titik: j })}
                        style={{ left: `${t.x}%`, top: `${t.y}%` }}
                        className="a-fokus group absolute grid size-11 -translate-1/2 cursor-pointer place-items-center rounded-full text-white"
                      >
                        <span className="absolute size-5 animate-ping rounded-full border border-white [animation-duration:2s] motion-reduce:hidden" />
                        <span className="relative grid size-5 place-items-center rounded-full bg-white shadow-md">
                          <span className="hidden size-2 rounded-full bg-foreground group-aria-pressed:block" />
                        </span>
                      </button>
                    ))}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          {daftar.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Gaya sebelumnya"
                onClick={() => geser(-1)}
                className={`${panah} left-2 min-[1000px]:left-0`}
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Gaya berikutnya"
                onClick={() => geser(1)}
                className={`${panah} right-2 min-[1000px]:right-0`}
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>

        <div aria-live="polite" className="min-w-0">
          <div className="mx-auto hidden w-[270px] min-[1000px]:block">
            <KartuProduk key={p.slug} produk={p} beli={beli} />
            <div className="mt-6 text-center">
              <Link to={`/produk/${p.slug}`} className="a-tombol">
                Lihat barang
              </Link>
            </div>
          </div>
          <div className="mx-auto mt-4 max-w-[550px] min-[1000px]:hidden">
            <div className="flex items-center gap-4">
              <img
                src={p.gambar[0]}
                alt=""
                loading="lazy"
                style={{ objectPosition: p.posisiGambar }}
                className="h-24 w-16 shrink-0 bg-muted object-cover"
              />
              <div className="min-w-0">
                <h3 className="text-sm leading-snug tracking-[0.04em]">
                  {p.nama}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  {beda && "Mulai "}
                  {rupiah(hargaTerendah(p))}
                </p>
              </div>
            </div>
            <Link to={`/produk/${p.slug}`} className="a-tombol mt-4 w-full">
              Lihat barang
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
