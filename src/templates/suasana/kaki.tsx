import { Link } from "react-router"

import { IkonBayar, LogoBayar } from "@/templates/etalase/jaminan"
import { toko } from "@/toko.config"

const judul = "mb-1 text-[23px] leading-tight font-medium"

export function Kaki() {
  return (
    <footer className="s-asli mx-auto w-full max-w-[1360px] px-4 pt-[clamp(56px,7vw,96px)] pb-10 text-lg md:px-8">
      {toko.jaminan.length > 0 && (
        <section
          aria-label="Jaminan toko"
          className="grid grid-cols-2 gap-5.5 pb-11 md:grid-cols-4"
        >
          {toko.jaminan.map((j) => (
            <div key={j.judul}>
              <h2 className={judul}>{j.judul}</h2>
              <p className="leading-snug">{j.teks}</p>
            </div>
          ))}
        </section>
      )}
      <div className="grid gap-x-10 gap-y-8 border-t py-8 md:grid-cols-[1fr_1fr_2fr]">
        <div>
          <p className="text-[25px] leading-tight font-bold">{toko.nama}</p>
          <p className="mt-1 max-w-[32ch]">{toko.tentang}</p>
        </div>
        <nav aria-labelledby="s-kaki-belanja">
          <h2 id="s-kaki-belanja" className={judul}>
            Belanja
          </h2>
          <ul className="max-md:columns-2">
            {toko.kategori.map((k) => (
              <li key={k.nama}>
                <Link
                  to={`/katalog?kategori=${encodeURIComponent(k.nama)}`}
                  className="s-fokus inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                >
                  {k.nama}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className={judul}>Pembayaran</h2>
          <ul className="grid gap-x-6 gap-y-3 pt-2 sm:grid-cols-2">
            {toko.pembayaran.map((m) => (
              <li key={m.nama}>
                <span className="flex items-center gap-2.5">
                  <IkonBayar nama={m.nama} />
                  {m.nama}
                </span>
                {m.logo.length > 0 && (
                  <span className="mt-1.5 flex flex-wrap gap-2">
                    <LogoBayar logo={m.logo} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="text-base text-muted-foreground">
        Template open source dengan backend Scalev.
      </p>
    </footer>
  )
}
