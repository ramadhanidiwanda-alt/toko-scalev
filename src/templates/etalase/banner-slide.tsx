import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { toko } from "@/toko.config"

const JEDA = 6000
const bolehJalan = () =>
  window.matchMedia(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)"
  ).matches

export function BannerSlide() {
  const [api, setApi] = useState<CarouselApi>()
  const [aktif, setAktif] = useState(0)
  const [jalan, setJalan] = useState(bolehJalan)
  const [ditahan, setDitahan] = useState(false)

  useEffect(() => {
    if (!api) return
    const catat = () => setAktif(api.selectedScrollSnap())
    api.on("select", catat)
    return () => void api.off("select", catat)
  }, [api])

  // Berhenti sementara saat kursor atau fokus ada di banner.
  useEffect(() => {
    if (!api || !jalan || ditahan) return
    const t = setTimeout(() => api.scrollNext(), JEDA)
    return () => clearTimeout(t)
  }, [api, jalan, ditahan, aktif])

  const tombol =
    "size-11 rounded-full border-0 bg-white text-foreground shadow-sm hover:bg-white/85"
  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      aria-label="Pilihan toko"
      onMouseEnter={() => setDitahan(true)}
      onMouseLeave={() => setDitahan(false)}
      onFocus={() => setDitahan(true)}
      onBlur={() => setDitahan(false)}
    >
      <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2 md:right-6 md:bottom-6">
        <Button
          className={`${tombol} max-md:hidden`}
          aria-label={
            jalan ? "Hentikan pergantian banner" : "Jalankan pergantian banner"
          }
          onClick={() => setJalan(!jalan)}
        >
          {jalan ? <Pause /> : <Play />}
        </Button>
        <span className="grid h-11 place-items-center rounded-full bg-white px-4 text-sm font-semibold tabular-nums shadow-sm">
          {aktif + 1} / {toko.banner.length}
        </span>
        <Button
          className={tombol}
          aria-label="Banner sebelumnya"
          onClick={() => api?.scrollPrev()}
        >
          <ChevronLeft className="size-5" />
        </Button>
        <Button
          className={tombol}
          aria-label="Banner berikutnya"
          onClick={() => api?.scrollNext()}
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>
      <div
        aria-live={jalan && !ditahan ? "off" : "polite"}
        className="overflow-hidden rounded-2xl"
      >
        <CarouselContent className="ml-0">
          {toko.banner.map((b, i) => (
            <CarouselItem
              key={b.judul}
              className="pl-0"
              aria-label={`${i + 1} dari ${toko.banner.length}`}
              inert={i !== aktif}
            >
              <div
                className="grid h-full md:h-[min(62vh,520px)] md:grid-cols-[5fr_7fr]"
                style={{ background: b.latar, color: b.tinta }}
              >
                <div className="flex flex-col items-start justify-center gap-4 p-6 pb-7 max-md:order-2 max-md:min-h-[290px] max-md:justify-start md:p-12">
                  <h2 className="text-[32px] leading-[1.08] font-bold tracking-tight text-balance md:text-[clamp(34px,3.7vw,54px)]">
                    {b.judul}
                  </h2>
                  <p className="max-w-[36ch] text-base md:text-lg">{b.teks}</p>
                  <Link
                    to={b.tujuan}
                    className="mt-1 inline-flex h-12 items-center rounded-lg px-6 font-semibold transition-opacity hover:opacity-85"
                    style={{ background: b.tinta, color: b.latar }}
                  >
                    {b.tombol}
                  </Link>
                </div>
                <img
                  src={b.gambar}
                  alt=""
                  fetchPriority={i === 0 ? "high" : "low"}
                  className="h-full w-full object-cover max-md:aspect-[4/3] md:min-h-0"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
    </Carousel>
  )
}
