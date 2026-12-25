import { Moon, Sun } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"

import { cariPengaturan, semuaProduk, teksHarga } from "@/core/katalog"
import type { Produk } from "@/core/tipe"
import { lepasDari } from "@/demo/kemasan"
import { Borong } from "@/templates/etalase/borong"
import { type Beli, KartuProduk } from "@/templates/etalase/kartu-produk"
import { toko } from "@/toko.config"
import { kandungan, rutinitas, saranPemula, type Waktu } from "@/toko.skincare"
import { cariCara } from "./cara"

const isi = "mx-auto max-w-[1360px] px-4 md:px-8"
const judul =
  "text-[clamp(28px,3.2vw,44px)] leading-[1.1] font-semibold tracking-[-0.01em] text-balance"

const waktuPakai = [
  { id: "pagi", nama: "Pagi", Ikon: Sun },
  { id: "malam", nama: "Malam", Ikon: Moon },
] as const

function BarangRak({ produk: p, nomor }: { produk: Produk; nomor: number }) {
  // Kemasan contoh berdiri tanpa latar. Foto asli dari Scalev tampil berbingkai.
  const lepas = lepasDari(p.gambar[0])
  const jarang = cariCara(p.slug)?.jarang
  return (
    <li className="r-barang group relative">
      <div className="r-berdiri">
        {lepas ? (
          <img src={lepas} alt="" className="r-botol" />
        ) : (
          <img
            src={p.gambar[0]}
            alt=""
            className="aspect-[3/4] h-[88%] max-w-[80%] rounded-t-lg object-cover"
          />
        )}
      </div>
      <div className="r-keterangan">
        <span className="r-judul text-lg font-semibold tabular-nums">
          {nomor}.
        </span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight font-semibold wrap-anywhere">
            <Link
              to={`/produk/${p.slug}`}
              className="r-fokus underline-offset-4 group-hover:underline after:absolute after:inset-0"
            >
              {p.nama}
            </Link>
          </h2>
          <p className="mt-0.5 text-[15px] tabular-nums">
            {p.tersedia ? teksHarga(p) : "Stok habis"}
          </p>
          {jarang && (
            <p className="mt-0.5 text-[15px] font-semibold">{jarang}</p>
          )}
        </div>
      </div>
    </li>
  )
}

function Rak() {
  const [kulit, setKulit] = useState(rutinitas[0])
  const [waktu, setWaktu] = useState<Waktu>("pagi")
  const barang = kulit[waktu].flatMap((slug) => cariPengaturan(slug) ?? [])
  return (
    <>
      <section
        aria-labelledby="r-pembuka"
        className="r-dinding"
        style={{ "--r-ubin": kulit.warna } as React.CSSProperties}
      >
        <div className={`${isi} r-atas`}>
          <h1
            id="r-pembuka"
            className="max-w-[13ch] text-[clamp(40px,5.4vw,76px)] leading-[0.98] font-semibold tracking-[-0.025em] text-balance"
          >
            Dari cuci muka sampai selesai
          </h1>
          <div className="r-pilihan">
            <fieldset className="min-w-0">
              <legend className="mb-2 text-[17px] font-semibold">
                Kulitmu lagi gimana?
              </legend>
              <div className="flex flex-wrap gap-2">
                {rutinitas.map((r) => (
                  <label key={r.id} className="r-opsi r-fokus">
                    <input
                      type="radio"
                      name="r-kulit"
                      checked={r === kulit}
                      onChange={() => setKulit(r)}
                    />
                    {r.nama}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-[17px] font-semibold">
                Dipakai kapan?
              </legend>
              <div className="flex flex-wrap gap-2">
                {waktuPakai.map(({ id, nama, Ikon }) => (
                  <label key={id} className="r-opsi r-fokus">
                    <input
                      type="radio"
                      name="r-waktu"
                      checked={id === waktu}
                      onChange={() => setWaktu(id)}
                    />
                    <Ikon className="size-4.5" aria-hidden="true" />
                    {nama}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
        <p role="status" className="sr-only">
          {`Rutinitas ${waktu} untuk kulit ${kulit.nama.toLowerCase()}, ${barang.length} langkah.`}
        </p>
        {barang.length > 0 ? (
          <ol
            key={`${kulit.id}-${waktu}`}
            aria-label={`Urutan pakai ${waktu} hari`}
            className="r-rak"
          >
            {barang.map((p, i) => (
              <BarangRak key={p.slug} produk={p} nomor={i + 1} />
            ))}
          </ol>
        ) : (
          <p className={`${isi} pb-12 text-lg`}>
            Rak ini belum diisi.{" "}
            <Link to="/katalog" className="r-fokus font-semibold underline">
              Lihat semua barang
            </Link>
          </p>
        )}
      </section>
      {barang.length > 0 && (
        <div className={`${isi} [&>div]:mt-0 [&>div]:border-y-0 [&>div]:pb-3`}>
          <Borong key={`${kulit.id}-${waktu}`} barang={barang} />
          <p className="text-[17px] text-muted-foreground">
            Baru mulai? Pakai satu barang dulu, tambah yang lain pelan-pelan.
          </p>
        </div>
      )}
    </>
  )
}

function Kandungan() {
  // Kandungan tanpa barang di toko ini tidak ditampilkan.
  const ada = kandungan.filter((k) =>
    semuaProduk.some((p) =>
      `${p.nama} ${p.ringkas}`.toLowerCase().includes(k.cari)
    )
  )
  if (!ada.length) return null
  return (
    <section className={`${isi} pt-[clamp(48px,7vw,96px)]`}>
      <div className="grid gap-x-16 gap-y-6 md:grid-cols-[4fr_8fr]">
        <h2 className={judul}>Cari dari kandungannya</h2>
        <ul className="border-t">
          {ada.map((k) => (
            <li key={k.nama} className="border-b">
              <Link
                to={`/katalog?cari=${encodeURIComponent(k.cari)}`}
                className="r-fokus group grid gap-x-6 gap-y-0.5 py-4 sm:grid-cols-[5fr_6fr] sm:items-baseline"
              >
                <span className="r-judul text-[clamp(21px,2vw,27px)] leading-tight font-semibold underline-offset-4 group-hover:underline">
                  {k.nama}
                </span>
                <span className="text-muted-foreground">{k.guna}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function SaranPemula() {
  if (!saranPemula.length) return null
  return (
    <section className="mt-[clamp(48px,7vw,96px)] bg-muted">
      <div
        className={`${isi} grid gap-x-16 gap-y-8 py-[clamp(40px,5vw,72px)] md:grid-cols-[4fr_8fr]`}
      >
        <h2 className={judul}>Baru mulai? Pelan-pelan saja</h2>
        <div className="grid gap-x-10 gap-y-7 text-[17px] leading-relaxed sm:grid-cols-2">
          {saranPemula.map((s) => (
            <div key={s.judul}>
              <h3 className="mb-1 text-xl font-semibold">{s.judul}</h3>
              <p>{s.teks}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Beranda({ beli }: { beli: Beli }) {
  // Slug di rutinitas belum cocok dengan barang toko: rak tidak ditampilkan.
  const adaRak = rutinitas.some((r) =>
    [...r.pagi, ...r.malam].some(cariPengaturan)
  )
  return (
    <>
      {adaRak ? (
        <Rak />
      ) : (
        <h1 className="sr-only">
          {toko.nama}, {toko.tentang}
        </h1>
      )}
      <Kandungan />
      <section className={`${isi} pt-[clamp(48px,7vw,96px)]`}>
        <h2 className={`${judul} mb-7`}>Semua barang</h2>
        {semuaProduk.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5 md:gap-y-10">
              {semuaProduk.slice(0, 8).map((p) => (
                <KartuProduk key={p.slug} produk={p} beli={beli} />
              ))}
            </div>
            <Link
              to="/katalog"
              className="r-fokus mt-7 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
            >
              Lihat semua barang
            </Link>
          </>
        ) : (
          <p>Belum ada barang yang dijual. Coba lagi nanti, ya.</p>
        )}
      </section>
      <SaranPemula />
    </>
  )
}
