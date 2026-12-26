import { Link } from "react-router"

import { toko } from "@/toko.config"

// Empat kotak kategori. Di layar sempit digeser ke samping.
export function KotakKategori() {
  return (
    <section aria-label="Kategori" className="py-10 min-[1000px]:py-16">
      <ul className="flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 py-1 min-[700px]:scroll-px-8 min-[700px]:px-8 min-[1000px]:grid min-[1000px]:grid-cols-4 min-[1000px]:gap-[30px] min-[1000px]:overflow-visible min-[1000px]:px-12">
        {toko.kategori.map((k) => (
          <li
            key={k.nama}
            className="w-[53vw] shrink-0 snap-start min-[700px]:w-[38vw] min-[1000px]:w-auto"
          >
            <Link
              to={`/katalog?kategori=${encodeURIComponent(k.nama)}`}
              className="a-fokus block text-center focus-visible:-outline-offset-2"
            >
              <img
                src={k.gambar}
                alt=""
                loading="lazy"
                style={{ objectPosition: k.posisi }}
                className="aspect-[314/393] w-full bg-muted object-cover"
              />
              <span className="mt-[18px] inline-block border-b border-current pb-0.5 text-sm tracking-[0.08em] uppercase min-[1000px]:text-[15px]">
                {k.nama}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
