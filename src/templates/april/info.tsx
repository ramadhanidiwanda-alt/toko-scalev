import { Link, useParams } from "react-router"

import { info } from "@/toko.april"
import { toko } from "@/toko.config"

// Halaman /info/<slug>, isinya dari toko.april.ts.
export function Info() {
  const { slug } = useParams()
  const halaman = info.find((i) => i.slug === slug)
  const judul = halaman?.judul ?? "Halaman tidak ditemukan"
  return (
    <article className="a-wadah py-12 md:py-20">
      <title>{`${judul} · ${toko.nama}`}</title>
      <h1 className="a-judul a-besar">{judul}</h1>
      <div className="mx-auto mt-8 max-w-[65ch] space-y-4 text-[15px] leading-relaxed">
        {halaman ? (
          halaman.isi.map((p) => <p key={p}>{p}</p>)
        ) : (
          <div className="text-center">
            <p className="mb-6">Alamat ini tidak ada isinya.</p>
            <Link to="/" className="a-tombol">
              Kembali ke beranda
            </Link>
          </div>
        )}
      </div>
    </article>
  )
}
