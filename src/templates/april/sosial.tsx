import type { ReactNode } from "react"

import type { sosial } from "@/toko.april"
import { alamatSosial } from "./menu"

const ikon: Record<keyof typeof sosial, { nama: string; gambar: ReactNode }> = {
  instagram: {
    nama: "Instagram",
    gambar: (
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17" cy="7" r="0.6" fill="currentColor" />
      </g>
    ),
  },
  tiktok: {
    nama: "TikTok",
    gambar: (
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14 4v10.5a4 4 0 1 1-4-4M14 4c.4 2.8 2.3 4.6 5 4.9"
      />
    ),
  },
  youtube: {
    nama: "YouTube",
    gambar: (
      <>
        <rect
          x="2.5"
          y="5.5"
          width="19"
          height="13"
          rx="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path d="M10 9.2 15.2 12 10 14.8Z" fill="currentColor" />
      </>
    ),
  },
  facebook: {
    nama: "Facebook",
    gambar: (
      <path
        fill="currentColor"
        d="M13.5 21v-7.5h2.6l.4-3h-3V8.600c0-.9.3-1.5 1.6-1.500h1.5V4.400c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.700 3.800v2.4H8.200v3h2.500V21Z"
      />
    ),
  },
}

// Ikon media sosial. Yang alamatnya kosong di toko.april.ts tidak tampil.
export function Sosial() {
  const daftar = (Object.keys(ikon) as (keyof typeof sosial)[]).filter(
    alamatSosial
  )
  if (!daftar.length) return null
  return (
    <ul className="flex justify-center">
      {daftar.map((k) => (
        <li key={k}>
          <a
            href={alamatSosial(k)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${ikon[k].nama} (tab baru)`}
            className="a-fokus grid size-11 place-items-center hover:opacity-70"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5">
              {ikon[k].gambar}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
