import { Link } from "react-router"

import { toko } from "@/toko.config"
import { IkonBayar, LogoBayar } from "./jaminan"
import { Logo } from "./logo"

export function Kaki() {
  return (
    <footer className="bg-primary text-white">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-4 py-12 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr] md:px-8 md:py-16">
        <div className="sm:max-md:col-span-2">
          <Logo terang />
          <p className="mt-4 max-w-[36ch] text-white/80">{toko.tentang}</p>
        </div>
        <nav aria-labelledby="kaki-belanja">
          <h2 id="kaki-belanja" className="mb-2 font-semibold">
            Belanja
          </h2>
          {toko.kategori.map((k) => (
            <Link
              key={k.nama}
              to={`/katalog?kategori=${encodeURIComponent(k.nama)}`}
              className="block py-1.5 text-white/80 hover:text-white hover:underline"
            >
              {k.nama}
            </Link>
          ))}
        </nav>
        <div>
          <h2 className="mb-2 font-semibold">Pembayaran</h2>
          <ul>
            {toko.pembayaran.map((m) => (
              <li key={m.nama} className="py-1.5 text-white/80">
                <span className="flex items-center gap-2.5">
                  <IkonBayar nama={m.nama} />
                  {m.nama}
                </span>
                {m.logo.length > 0 && (
                  <span className="mt-2 flex flex-wrap gap-2">
                    <LogoBayar logo={m.logo} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-[1360px] border-t border-white/20 px-4 py-5 text-sm text-white/80 md:px-8">
        Template open source dengan backend Scalev.
      </p>
    </footer>
  )
}
