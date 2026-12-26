import { Dialog } from "@base-ui/react/dialog"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"

import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"

type Props = { gambar: string[]; nama: string; posisi?: string }

// Daftar foto berganti (varian lain) = mulai lagi dari foto pertama.
export function GaleriProduk(props: Props) {
  return <Isi key={props.gambar.join("|")} {...props} />
}

const tombol =
  "a-fokus grid size-11 shrink-0 cursor-pointer place-items-center bg-background"

const kurangiGerak = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

function Isi({ gambar, nama, posisi }: Props) {
  const [api, setApi] = useState<CarouselApi>()
  const [aktif, setAktif] = useState(0)
  const [besar, setBesar] = useState(false)
  const banyak = gambar.length > 1
  const alt = (i: number) => (banyak ? `${nama}, foto ${i + 1}` : nama)

  useEffect(() => {
    if (!api) return
    const catat = () => setAktif(api.selectedScrollSnap())
    api.on("select", catat)
    return () => void api.off("select", catat)
  }, [api])

  const pilih = (i: number) => {
    const tujuan = (i + gambar.length) % gambar.length
    setAktif(tujuan)
    api?.scrollTo(tujuan, kurangiGerak())
  }

  return (
    <div className="flex min-w-0 items-start gap-3">
      {banyak && (
        <div className="flex w-16 shrink-0 flex-col gap-2 max-[699px]:hidden min-[1000px]:w-20">
          {gambar.map((g, i) => (
            <button
              key={g}
              type="button"
              aria-label={`Foto ${i + 1}`}
              aria-pressed={i === aktif}
              onClick={() => pilih(i)}
              className="a-fokus aspect-[682/1080] cursor-pointer border border-transparent bg-muted aria-pressed:border-foreground"
            >
              <img src={g} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="relative min-w-0 flex-1">
        <Carousel
          setApi={setApi}
          opts={{
            breakpoints: {
              "(prefers-reduced-motion: reduce)": { duration: 0 },
            },
          }}
          aria-label={`Foto ${nama}`}
        >
          <CarouselContent className="ml-0">
            {gambar.map((g, i) => (
              <CarouselItem
                key={g}
                className="pl-0"
                aria-label={`${i + 1} dari ${gambar.length}`}
                aria-hidden={i !== aktif}
              >
                <button
                  type="button"
                  aria-label={`Perbesar ${alt(i)}`}
                  tabIndex={i === aktif ? 0 : -1}
                  onClick={() => setBesar(true)}
                  className="block aspect-[682/1080] w-full cursor-zoom-in bg-muted focus-visible:outline-2 focus-visible:-outline-offset-4"
                >
                  <img
                    src={g}
                    alt={alt(i)}
                    className="size-full object-cover"
                    style={{ objectPosition: i ? undefined : posisi }}
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {banyak && (
          <span className="pointer-events-none absolute right-3 bottom-3 bg-background px-2.5 py-1 text-xs tabular-nums min-[700px]:hidden">
            {aktif + 1} / {gambar.length}
          </span>
        )}
      </div>

      <Dialog.Root open={besar} onOpenChange={setBesar}>
        <Dialog.Portal>
          <Dialog.Popup
            onKeyDown={(e) => {
              if (!banyak) return
              if (e.key === "ArrowLeft") pilih(aktif - 1)
              if (e.key === "ArrowRight") pilih(aktif + 1)
            }}
            className="fixed inset-0 z-50 flex flex-col bg-background transition-opacity duration-150 outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <div className="flex items-center justify-between gap-4 px-4 py-2">
              <Dialog.Title className="truncate text-sm tracking-[0.04em]">
                {nama}
              </Dialog.Title>
              <Dialog.Close className={tombol} aria-label="Tutup">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <FotoBesar key={aktif} src={gambar[aktif]} alt={alt(aktif)} />
            {banyak && (
              <div className="flex items-center justify-center gap-4 p-2 pb-[max(8px,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  className={tombol}
                  aria-label="Foto sebelumnya"
                  onClick={() => pilih(aktif - 1)}
                >
                  <ChevronLeft className="size-5" />
                </button>
                <span aria-live="polite" className="text-sm tabular-nums">
                  {aktif + 1} / {gambar.length}
                </span>
                <button
                  type="button"
                  className={tombol}
                  aria-label="Foto berikutnya"
                  onClick={() => pilih(aktif + 1)}
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}

// Klik untuk perbesar 2x, lalu geser (scroll) untuk melihat bagian lain.
function FotoBesar({ src, alt }: { src: string; alt: string }) {
  const [zoom, setZoom] = useState(false)
  const wadah = useRef<HTMLDivElement>(null)

  return (
    <div ref={wadah} className="min-h-0 flex-1 overflow-auto">
      <button
        type="button"
        aria-label={zoom ? "Kecilkan foto" : "Perbesar 2 kali"}
        aria-pressed={zoom}
        onClick={(e) => {
          const k = e.currentTarget.getBoundingClientRect()
          // detail 0 = dari keyboard, jadi perbesar di tengah.
          const x = e.detail ? (e.clientX - k.left) / k.width : 0.5
          const y = e.detail ? (e.clientY - k.top) / k.height : 0.5
          flushSync(() => setZoom(!zoom))
          const w = wadah.current
          if (zoom || !w) return
          w.scrollLeft = x * w.scrollWidth - w.clientWidth / 2
          w.scrollTop = y * w.scrollHeight - w.clientHeight / 2
        }}
        className={`block focus-visible:outline-2 focus-visible:-outline-offset-4 ${zoom ? "w-[200%] cursor-zoom-out" : "size-full cursor-zoom-in"}`}
      >
        <img
          src={src}
          alt={alt}
          className={zoom ? "w-full" : "size-full object-contain"}
        />
      </button>
    </div>
  )
}
