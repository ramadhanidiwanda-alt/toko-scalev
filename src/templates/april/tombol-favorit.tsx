import { Heart } from "lucide-react"

import { ubahFavorit, useFavorit } from "@/core/favorit"

// Hati di pojok foto. Di layar sentuh, atau kalau sudah disimpan, selalu tampil.
export function TombolFavorit({ slug, nama }: { slug: string; nama: string }) {
  const aktif = useFavorit().includes(slug)
  return (
    <button
      type="button"
      aria-label={`Simpan ${nama} ke favorit`}
      aria-pressed={aktif}
      onClick={() => ubahFavorit(slug)}
      className={`a-fokus absolute top-2 right-2 z-10 grid size-8 cursor-pointer place-items-center bg-background transition duration-200 before:absolute before:-inset-1.5 active:scale-90 motion-reduce:transition-none ${aktif ? "" : "[@media(hover:hover)]:not-focus-visible:not-group-hover:opacity-0"}`}
    >
      <Heart
        aria-hidden="true"
        strokeWidth={1.5}
        className={`size-4 ${aktif ? "a-hati fill-current" : ""}`}
      />
    </button>
  )
}
