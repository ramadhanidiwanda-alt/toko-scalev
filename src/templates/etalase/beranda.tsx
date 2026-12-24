import { ArrowRight } from "lucide-react"
import { Link } from "react-router"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { semuaProduk } from "@/core/katalog"
import { toko } from "@/toko.config"
import { BannerSlide } from "./banner-slide"
import { BelanjaRuangan } from "./belanja-ruangan"
import { Jaminan } from "./jaminan"
import { type Beli, KartuProduk } from "./kartu-produk"

function JudulBagian({ judul, ke }: { judul: string; ke: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-bold tracking-tight md:text-[28px]">
        {judul}
      </h2>
      <Link
        to={ke}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[15px] font-semibold text-primary hover:underline"
      >
        Lihat semua
        <ArrowRight className="size-4" />
      </Link>
    </div>
  )
}

export function Beranda({ beli }: { beli: Beli }) {
  const dekorasi = semuaProduk.filter((p) => p.kategori === "Dekorasi")
  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-4 pb-20 md:px-8 md:pt-6">
      <h1 className="sr-only">
        {toko.nama}, {toko.tentang}
      </h1>
      <BannerSlide />

      <section
        aria-label="Kategori"
        className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-5 md:gap-4"
      >
        {toko.kategori.map((k) => (
          <Link
            key={k.nama}
            to={`/katalog?kategori=${encodeURIComponent(k.nama)}`}
            className="flex items-center gap-3 rounded-xl bg-muted p-2.5 pr-3 transition-colors last:odd:col-span-2 hover:bg-accent md:last:odd:col-span-1"
          >
            <img
              src={k.gambar}
              alt=""
              style={{ objectPosition: k.posisi }}
              className="size-14 shrink-0 rounded-lg object-cover lg:size-18"
            />
            <span className="text-[15px] leading-tight font-semibold lg:text-[17px]">
              {k.nama}
            </span>
          </Link>
        ))}
      </section>

      <section aria-label="Jaminan toko" className="mt-8 md:mt-10">
        <Jaminan />
      </section>

      <section className="mt-14 md:mt-20">
        <JudulBagian judul="Barang baru" ke="/katalog" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5 md:gap-y-10">
          {semuaProduk.slice(0, 5).map((p, i) => (
            <div
              key={p.slug}
              className={i === 0 ? "col-span-2 md:row-span-2" : ""}
            >
              <KartuProduk produk={p} beli={beli} besar={i === 0} />
            </div>
          ))}
        </div>
      </section>

      <BelanjaRuangan beli={beli} />

      <section className="mt-16 md:mt-24">
        <JudulBagian judul="Sentuhan akhir" ke="/katalog?kategori=Dekorasi" />
        <Carousel
          opts={{ align: "start", dragFree: true }}
          aria-label="Barang dekorasi"
          className="max-md:-mr-4"
        >
          <CarouselContent className="-ml-3 md:-ml-5">
            {dekorasi.map((p) => (
              <CarouselItem
                key={p.slug}
                className="basis-[46%] pl-3 md:basis-[23.5%] md:pl-5"
              >
                <KartuProduk produk={p} beli={beli} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            aria-label="Geser ke kiri"
            className="left-3 size-11 bg-white shadow-sm disabled:hidden max-md:hidden"
          />
          <CarouselNext
            aria-label="Geser ke kanan"
            className="right-3 size-11 bg-white shadow-sm disabled:hidden max-md:hidden"
          />
        </Carousel>
      </section>
    </div>
  )
}
