import { Dialog } from "@base-ui/react/dialog"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"
import { type PointerEvent, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"

type Props = { gambar: string[]; nama: string; posisi?: string }

// Daftar foto berganti (varian lain) = mulai lagi dari foto pertama.
export function Galeri(props: Props) {
  return <IsiGaleri key={props.gambar.join("|")} {...props} />
}

const foto = "aspect-square max-h-[640px] w-full bg-muted object-cover"
const bulat = "size-11 rounded-full bg-background shadow-sm"

function IsiGaleri({ gambar, nama, posisi }: Props) {
  const [api, setApi] = useState<CarouselApi>()
  const [aktif, setAktif] = useState(0)
  const banyak = gambar.length > 1
  const alt = (i: number) => (banyak ? `${nama}, foto ${i + 1}` : nama)

  useEffect(() => {
    if (!api) return
    const catat = () => setAktif(api.selectedScrollSnap())
    api.on("select", catat)
    return () => void api.off("select", catat)
  }, [api])

  const pilih = (i: number, langsung = false) => {
    const tujuan = (i + gambar.length) % gambar.length
    setAktif(tujuan)
    api?.scrollTo(
      tujuan,
      langsung || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
  }

  return (
    <div className="min-w-0">
      <Dialog.Root>
        <div className="relative">
          {banyak ? (
            <Carousel
              setApi={setApi}
              opts={{
                breakpoints: {
                  "(prefers-reduced-motion: reduce)": { duration: 0 },
                },
              }}
              aria-label={`Foto ${nama}`}
              className="overflow-hidden rounded-2xl"
            >
              <CarouselContent className="ml-0">
                {gambar.map((g, i) => (
                  <CarouselItem
                    key={g}
                    className="pl-0"
                    aria-label={`${i + 1} dari ${gambar.length}`}
                    aria-hidden={i !== aktif}
                  >
                    <img
                      src={g}
                      alt={alt(i)}
                      className={foto}
                      style={{ objectPosition: i ? undefined : posisi }}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          ) : (
            <img
              src={gambar[0]}
              alt={nama}
              className={`${foto} rounded-2xl`}
              style={{ objectPosition: posisi }}
            />
          )}
          {banyak && (
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-background px-3 py-1.5 text-sm font-semibold tabular-nums shadow-sm">
              {aktif + 1} / {gambar.length}
            </span>
          )}
          <Dialog.Trigger
            render={
              <Button
                variant="outline"
                className={`${bulat} absolute right-3 bottom-3`}
                aria-label="Perbesar foto"
              />
            }
          >
            <Expand className="size-5" />
          </Dialog.Trigger>
        </div>

        <Dialog.Portal>
          <Dialog.Popup
            onKeyDown={(e) => {
              if (!banyak) return
              if (e.key === "ArrowLeft") pilih(aktif - 1, true)
              if (e.key === "ArrowRight") pilih(aktif + 1, true)
            }}
            className="fixed inset-0 z-50 flex flex-col bg-background transition-opacity duration-150 outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <div className="flex items-center justify-between gap-4 p-3">
              <Dialog.Title className="truncate text-base font-semibold">
                {nama}
              </Dialog.Title>
              <Dialog.Close
                render={
                  <Button
                    variant="outline"
                    className={bulat}
                    aria-label="Tutup"
                  />
                }
              >
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <FotoBesar
              key={aktif}
              src={gambar[aktif]}
              alt={alt(aktif)}
              geserFoto={
                banyak ? (arah) => pilih(aktif + arah, true) : undefined
              }
            />
            <div className="flex min-h-17 items-center justify-center gap-4 p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              {banyak && (
                <>
                  <Button
                    variant="outline"
                    className={bulat}
                    aria-label="Foto sebelumnya"
                    onClick={() => pilih(aktif - 1, true)}
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <span
                    aria-live="polite"
                    className="min-w-14 text-center text-sm font-semibold tabular-nums"
                  >
                    {aktif + 1} / {gambar.length}
                  </span>
                  <Button
                    variant="outline"
                    className={bulat}
                    aria-label="Foto berikutnya"
                    onClick={() => pilih(aktif + 1, true)}
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </>
              )}
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      {banyak && (
        <div className="mt-3 flex flex-wrap gap-3">
          {gambar.map((g, i) => (
            <button
              key={g}
              type="button"
              aria-label={`Foto ${i + 1}`}
              aria-pressed={i === aktif}
              onClick={() => pilih(i)}
              className="size-20 cursor-pointer overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-primary"
            >
              <img src={g} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const SKALA = 2

// Klik untuk perbesar 2x, tahan lalu geser untuk melihat bagian lain.
function FotoBesar({
  src,
  alt,
  geserFoto,
}: {
  src: string
  alt: string
  geserFoto?: (arah: 1 | -1) => void
}) {
  const [zoom, setZoom] = useState(false)
  const [posisi, setPosisi] = useState({ x: 0, y: 0 })
  const [ditarik, setDitarik] = useState(false)
  const gambar = useRef<HTMLImageElement>(null)
  const mulai = useRef<{ x: number; y: number; px: number; py: number }>(null)
  const bergeser = useRef(false)

  // Batasi geseran supaya tepi foto tidak lepas dari layar.
  const batasi = (x: number, y: number) => {
    const img = gambar.current
    if (!img) return { x: 0, y: 0 }
    const { clientWidth: w, clientHeight: h, naturalWidth, naturalHeight } = img
    const s = Math.min(w / naturalWidth, h / naturalHeight) || 0
    const mx = Math.max(0, (naturalWidth * s * SKALA - w) / 2)
    const my = Math.max(0, (naturalHeight * s * SKALA - h) / 2)
    return {
      x: Math.max(-mx, Math.min(mx, x)),
      y: Math.max(-my, Math.min(my, y)),
    }
  }

  const tekan = (e: PointerEvent<HTMLButtonElement>) => {
    if (!e.isPrimary || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    mulai.current = {
      x: e.clientX,
      y: e.clientY,
      px: posisi.x,
      py: posisi.y,
    }
    bergeser.current = false
  }
  const gerak = (e: PointerEvent) => {
    const m = mulai.current
    if (!m || !e.isPrimary) return
    const dx = e.clientX - m.x
    const dy = e.clientY - m.y
    if (Math.hypot(dx, dy) > 6) bergeser.current = true
    if (zoom && bergeser.current) {
      setDitarik(true)
      setPosisi(batasi(m.px + dx, m.py + dy))
    }
  }
  const lepas = (e: PointerEvent) => {
    const m = mulai.current
    mulai.current = null
    setDitarik(false)
    const dx = m ? e.clientX - m.x : 0
    if (!zoom && Math.abs(dx) > 50) geserFoto?.(dx < 0 ? 1 : -1)
  }

  return (
    <button
      type="button"
      aria-label={zoom ? "Kecilkan foto" : "Perbesar 2 kali"}
      aria-pressed={zoom}
      onPointerDown={tekan}
      onPointerMove={gerak}
      onPointerUp={lepas}
      onPointerCancel={() => {
        mulai.current = null
        setDitarik(false)
      }}
      onClick={(e) => {
        // detail 0 = dari keyboard, jadi perbesar di tengah.
        if (e.detail && bergeser.current) return
        const k = e.currentTarget.getBoundingClientRect()
        setPosisi(
          zoom || !e.detail
            ? { x: 0, y: 0 }
            : batasi(
                k.left + k.width / 2 - e.clientX,
                k.top + k.height / 2 - e.clientY
              )
        )
        setZoom(!zoom)
      }}
      className={`min-h-0 flex-1 touch-none overflow-hidden select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset ${zoom ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
    >
      <img
        ref={gambar}
        src={src}
        alt={alt}
        draggable={false}
        className={`size-full object-contain ${ditarik ? "" : "transition-transform duration-200 motion-reduce:transition-none"}`}
        style={{
          transform: `translate(${posisi.x}px, ${posisi.y}px) scale(${zoom ? SKALA : 1})`,
        }}
      />
    </button>
  )
}
