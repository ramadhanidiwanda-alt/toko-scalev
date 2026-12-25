import { Link, useLocation } from "react-router"

import { IkonBayar, LogoBayar } from "@/templates/etalase/jaminan"
import { toko } from "@/toko.config"
import { catatanKaki } from "@/toko.skincare"

const judul = "text-lg leading-tight font-bold"

export function Kaki() {
  // Di HP, halaman barang punya bar beli yang menempel di bawah layar.
  const adaBar = useLocation().pathname.startsWith("/produk/")
  return (
    <footer className="bg-muted text-[15px] text-foreground">
      <div
        className={`mx-auto w-full max-w-[1360px] px-4 pt-12 md:px-8 md:pt-16 md:pb-10 ${adaBar ? "pb-28" : "pb-10"}`}
      >
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_0.8fr_1.4fr]">
          <div>
            <p className="r-judul text-2xl leading-tight font-bold text-primary">
              {toko.nama}
            </p>
            <p className="mt-2 max-w-[34ch] leading-relaxed">{toko.tentang}</p>
          </div>
          {toko.jaminan.length > 0 && (
            <section aria-labelledby="r-kaki-jaminan">
              <h2 id="r-kaki-jaminan" className={judul}>
                Jaminan toko
              </h2>
              <ul className="mt-3 grid gap-3">
                {toko.jaminan.map((j) => (
                  <li key={j.judul} className="leading-snug">
                    <span className="block font-semibold">{j.judul}</span>
                    <span className="text-muted-foreground">{j.teks}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <nav aria-labelledby="r-kaki-belanja">
            <h2 id="r-kaki-belanja" className={judul}>
              Belanja
            </h2>
            <ul className="mt-1 max-md:columns-2">
              {toko.kategori.map((k) => (
                <li key={k.nama} className="break-inside-avoid">
                  <Link
                    to={`/katalog?kategori=${encodeURIComponent(k.nama)}`}
                    className="r-fokus inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline"
                  >
                    {k.nama}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {toko.pembayaran.length > 0 && (
            <section aria-labelledby="r-kaki-bayar">
              <h2 id="r-kaki-bayar" className={judul}>
                Pembayaran
              </h2>
              <ul className="mt-3 grid gap-3.5">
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
            </section>
          )}
        </div>
        {catatanKaki && (
          <p className="mt-10 max-w-[70ch] leading-relaxed font-medium">
            {catatanKaki}
          </p>
        )}
        <p className="mt-2 text-muted-foreground">
          Template open source dengan backend Scalev.
        </p>
      </div>
    </footer>
  )
}
