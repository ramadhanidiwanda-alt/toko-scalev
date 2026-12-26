import { Pause, Play } from "lucide-react"
import { useEffect, useState, useSyncExternalStore } from "react"
import { Link } from "react-router"

import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { slideUtama } from "@/toko.april"

const JEDA = 8000

function pantauTab(ubah: () => void) {
  document.addEventListener("visibilitychange", ubah)
  return () => document.removeEventListener("visibilitychange", ubah)
}

// Foto besar selebar layar. Cincin di titik aktif sekaligus jadi penghitung
// waktunya: begitu cincin penuh, pindah ke foto berikutnya.
export function SlideUtama() {
  const [api, setApi] = useState<CarouselApi>()
  const [aktif, setAktif] = useState(0)
  const [kurangiGerak] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
  const [jalan, setJalan] = useState(!kurangiGerak)
  const [disorot, setDisorot] = useState(false)
  const [difokus, setDifokus] = useState(false)
  const tersembunyi = useSyncExternalStore(pantauTab, () => document.hidden)
  const ditahan = disorot || difokus || tersembunyi

  useEffect(() => {
    if (!api) return
    const catat = () => setAktif(api.selectedScrollSnap())
    api.on("select", catat)
    return () => void api.off("select", catat)
  }, [api])

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      aria-label="Pilihan utama"
      onPointerEnter={(e) => e.pointerType === "mouse" && setDisorot(true)}
      onPointerLeave={() => setDisorot(false)}
      onFocus={(e) => setDifokus(e.target.matches(":focus-visible"))}
      onBlur={() => setDifokus(false)}
    >
      <style>{"@keyframes a-cincin { to { stroke-dashoffset: 0 } }"}</style>
      <CarouselContent className="ml-0">
        {slideUtama.map((s, i) => (
          <CarouselItem
            key={s.alt}
            className="pl-0"
            aria-label={`${i + 1} dari ${slideUtama.length}`}
            inert={i !== aktif}
          >
            <Link
              to={s.tujuan}
              aria-label={s.alt}
              className="a-fokus block aspect-[1080/1347] overflow-hidden bg-muted focus-visible:-outline-offset-4 min-[700px]:aspect-[2/1]"
            >
              <picture>
                <source media="(max-width: 699px)" srcSet={s.gambarHp} />
                <img
                  src={s.gambar}
                  alt=""
                  fetchPriority={i === 0 ? "high" : "low"}
                  style={{ objectPosition: s.posisi }}
                  className="size-full object-cover"
                />
              </picture>
            </Link>
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="absolute right-2 bottom-2 flex items-center text-white drop-shadow-[0_0_3px_rgb(0_0_0/0.6)] min-[1000px]:right-8 min-[1000px]:bottom-4">
        {!kurangiGerak && (
          <button
            type="button"
            aria-label={
              jalan ? "Hentikan pergantian foto" : "Jalankan pergantian foto"
            }
            onClick={() => setJalan(!jalan)}
            className="a-fokus mr-1 grid size-10 cursor-pointer place-items-center"
          >
            {jalan ? (
              <Pause className="size-3.5 fill-current" />
            ) : (
              <Play className="size-3.5 fill-current" />
            )}
          </button>
        )}
        {slideUtama.map((s, i) => (
          <button
            key={s.alt}
            type="button"
            aria-label={`Foto ${i + 1}`}
            aria-current={i === aktif || undefined}
            onClick={() => api?.scrollTo(i)}
            className="a-fokus relative grid h-10 w-[22px] cursor-pointer place-items-center"
          >
            <span className="size-1.5 rounded-full bg-white" />
            {i === aktif && (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="absolute size-4 -rotate-90"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  pathLength="100"
                  strokeDasharray="100"
                  onAnimationEnd={() => api?.scrollNext()}
                  style={
                    kurangiGerak
                      ? undefined
                      : {
                          strokeDashoffset: 100,
                          animation: `a-cincin ${JEDA}ms linear forwards`,
                          animationPlayState:
                            jalan && !ditahan ? "running" : "paused",
                        }
                  }
                />
              </svg>
            )}
          </button>
        ))}
      </div>
    </Carousel>
  )
}
