import { Pause, Play } from "lucide-react"
import { useRef, useState } from "react"

import { video } from "@/toko.april"

// Video selebar layar. Kalau berkas videonya kosong, fotonya saja yang tampil.
export function VideoLebar() {
  const pemutar = useRef<HTMLVideoElement>(null)
  const [main, setMain] = useState(false)
  const [kurangiGerak] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
  const [posterAwal] = useState(() =>
    window.matchMedia("(max-width: 699px)").matches
      ? video.posterHp
      : video.poster
  )

  return (
    <section
      aria-label="Video toko"
      className="relative aspect-[0.563] max-h-svh w-full overflow-hidden bg-muted min-[700px]:aspect-[1.775] min-[700px]:max-h-none"
    >
      {video.berkas ? (
        <>
          <video
            ref={pemutar}
            src={video.berkas}
            poster={posterAwal}
            aria-label={video.alt}
            autoPlay={!kurangiGerak}
            muted
            loop
            playsInline
            onPlay={() => setMain(true)}
            onPause={() => setMain(false)}
            className="absolute inset-0 size-full object-cover"
          />
          <button
            type="button"
            aria-label={main ? "Jeda video" : "Putar video"}
            onClick={() => {
              const v = pemutar.current
              if (!v) return
              if (v.paused) v.play().catch(() => {})
              else v.pause()
            }}
            className="a-fokus absolute right-4 bottom-4 grid size-11 cursor-pointer place-items-center rounded-full bg-white text-foreground shadow-sm"
          >
            {main ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </>
      ) : (
        <picture>
          <source media="(max-width: 699px)" srcSet={video.posterHp} />
          <img
            src={video.poster}
            alt={video.alt}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
      )}
    </section>
  )
}
