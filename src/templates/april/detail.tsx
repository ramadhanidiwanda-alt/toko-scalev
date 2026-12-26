import DOMPurify from "dompurify"
import { Minus, Plus } from "lucide-react"
import { useEffect, useEffectEvent, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"

import { rupiah } from "@/core/format"
import { lacak } from "@/core/iklan"
import {
  cariProduk,
  muatRincian,
  semuaProduk,
  useRincian,
} from "@/core/katalog"
import { tambah } from "@/core/keranjang"
import { catatDilihat, useTerakhirDilihat } from "@/core/terakhir-dilihat"
import type { Produk, Varian } from "@/core/tipe"
import type { Sisipan } from "@/templates/etalase/detail"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { KerangkaDetail } from "@/templates/etalase/kerangka"
import { toko } from "@/toko.config"
import { GaleriProduk } from "./galeri-produk"
import { KartuProduk } from "./kartu-produk"
import { Lipatan } from "./lipatan"
import { PilihanUkuran } from "./ukuran"

type Props = { beli: Beli; sisipan?: Sisipan }

export function Detail({ beli, sisipan }: Props) {
  const { slug } = useParams()
  const { produk: p, keadaan } = useRincian(slug)
  if (p && keadaan === "ada")
    return <Isi key={p.slug} p={p} beli={beli} sisipan={sisipan} />
  if (slug && keadaan === "memuat") return <KerangkaDetail />
  if (slug && keadaan === "gagal")
    return (
      <div className="a-wadah py-24 text-center" role="alert">
        <h1 className="a-judul a-besar">Barang gagal dimuat</h1>
        <p className="mt-3 mb-8 text-sm">Cek internetmu, lalu coba lagi.</p>
        <button
          type="button"
          className="a-tombol"
          onClick={() => void muatRincian(slug).catch(() => {})}
        >
          Coba lagi
        </button>
      </div>
    )
  return (
    <div className="a-wadah py-24 text-center">
      <title>{`Halaman tidak ditemukan · ${toko.nama}`}</title>
      <h1 className="a-judul a-besar">Halaman tidak ditemukan</h1>
      <p className="mt-3 mb-8 text-sm">Barangnya mungkin sudah tidak dijual.</p>
      <Link to="/katalog" className="a-tombol">
        Lihat semua barang
      </Link>
    </div>
  )
}

const teksStok = (v: Varian) =>
  v.stok === "out_of_stock"
    ? "Stok habis"
    : v.stok === "low_stock"
      ? v.sisa === null
        ? "Stok menipis"
        : `Tinggal ${v.sisa}`
      : "Stok tersedia"

// Lima barang: empat di HP, tiga di layar sedang, lima di layar lebar.
function Deret({
  judul,
  barang,
  beli,
}: {
  judul: string
  barang: Produk[]
  beli: Beli
}) {
  return (
    <section className="mt-16 min-[1000px]:mt-24">
      <h2 className="a-judul mb-8">{judul}</h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 min-[700px]:grid-cols-3 min-[1000px]:grid-cols-5">
        {barang.map((x, i) => (
          <div
            key={x.slug}
            className={`min-w-0 ${i === 3 ? "min-[700px]:max-[999px]:hidden" : ""} ${i === 4 ? "max-[999px]:hidden" : ""}`}
          >
            <KartuProduk produk={x} beli={beli} />
          </div>
        ))}
      </div>
    </section>
  )
}

function Isi({ p, beli, sisipan }: Props & { p: Produk }) {
  const pergi = useNavigate()
  const [varian, setVarian] = useState(
    () => p.varian.find((v) => v.stok !== "out_of_stock") ?? p.varian[0]
  )
  const [jumlah, setJumlah] = useState(1)
  const dilihat = useTerakhirDilihat()

  useEffect(() => catatDilihat(p.slug), [p.slug])
  // Sekali per kunjungan halaman, bukan setiap ganti varian.
  const lacakLihat = useEffectEvent(() =>
    lacak("ViewContent", [{ produk: p, varian, jumlah: 1 }])
  )
  useEffect(() => lacakLihat(), [])

  const gambar = varian.gambar?.length ? varian.gambar : p.gambar
  const ada = varian.stok !== "out_of_stock"
  const maks = varian.sisa ?? Infinity
  const ganti = (v: Varian) => {
    setVarian(v)
    setJumlah((n) => Math.max(1, Math.min(n, v.sisa ?? n)))
  }

  const info = [
    ["Kategori", p.jalurKategori.replaceAll(">", "›")],
    ...p.namaOpsi.map((n, i) => [n, varian.opsi[i]]),
    [
      "Berat",
      varian.berat
        ? varian.berat >= 1000
          ? `${(varian.berat / 1000).toLocaleString("id-ID")} kg`
          : `${varian.berat} gram`
        : "",
    ],
    ["Kode barang (SKU)", varian.sku ?? ""],
  ].filter(([, isi]) => isi)
  const serupa = [
    ...semuaProduk.filter((x) => x.kategori === p.kategori),
    ...semuaProduk.filter((x) => x.kategori !== p.kategori),
  ]
    .filter((x) => x !== p)
    .slice(0, 5)
  const terakhir = dilihat
    .filter((s) => s !== p.slug && !serupa.some((x) => x.slug === s))
    .flatMap((s) => cariProduk(s) ?? [])
    .slice(0, 5)

  return (
    <div className="a-wadah pt-3">
      <title>{`${p.nama} · ${toko.nama}`}</title>
      <nav
        aria-label="Lokasi"
        className="mb-3 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground"
      >
        <Link to="/" className="a-fokus py-2 hover:underline">
          Beranda
        </Link>
        /
        <Link
          to={`/katalog?kategori=${encodeURIComponent(p.kategori)}`}
          className="a-fokus py-2 hover:underline"
        >
          {p.kategori}
        </Link>
        /<span className="text-foreground">{p.nama}</span>
      </nav>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 min-[700px]:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] min-[700px]:gap-8 min-[1000px]:gap-14">
        <div className="min-w-0 max-[699px]:-mx-5">
          <GaleriProduk gambar={gambar} nama={p.nama} posisi={p.posisiGambar} />
        </div>

        <div className="min-w-0 min-[700px]:sticky min-[700px]:top-24">
          <h1 className="text-xl leading-snug tracking-[0.04em] min-[1000px]:text-2xl">
            {p.nama}
          </h1>
          <p className="mt-3 text-lg tabular-nums">{rupiah(varian.harga)}</p>
          <p role="status" className="mt-1 text-[13px] text-muted-foreground">
            {teksStok(varian)}
          </p>
          {p.ringkas && (
            <p className="mt-4 text-sm text-muted-foreground">{p.ringkas}</p>
          )}

          <PilihanUkuran produk={p} varian={varian} ganti={ganti} />

          {p.isiPaket && (
            <div className="mt-6 bg-muted p-4 text-sm">
              <h2 className="text-[13px] tracking-[0.12em] uppercase">
                Isi paket
              </h2>
              <ul className="mt-2">
                {p.isiPaket.map((b) => (
                  <li key={b.nama} className="flex gap-3 py-1">
                    <span className="w-7 shrink-0 tabular-nums">
                      {b.jumlah}×
                    </span>
                    {b.nama}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {sisipan?.(p, varian)}

          <div
            role="group"
            aria-label="Jumlah"
            className="mt-6 flex h-12 w-fit items-center border border-input"
          >
            <button
              type="button"
              className="a-fokus grid size-11 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Kurangi jumlah"
              disabled={!ada || jumlah <= 1}
              onClick={() => setJumlah(jumlah - 1)}
            >
              <Minus className="size-4" />
            </button>
            <output className="min-w-8 text-center text-sm tabular-nums">
              {jumlah}
            </output>
            <button
              type="button"
              className="a-fokus grid size-11 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Tambah jumlah"
              disabled={!ada || jumlah >= maks}
              onClick={() => setJumlah(jumlah + 1)}
            >
              <Plus className="size-4" />
            </button>
          </div>
          {/* Di HP tombol ini ada di bilah bawah. */}
          <div className="mt-3 max-[699px]:hidden">
            <button
              type="button"
              className="a-tombol w-full"
              disabled={!ada}
              onClick={() => beli(p, varian, jumlah)}
            >
              {ada ? "Tambah ke keranjang" : "Stok habis"}
            </button>
          </div>
          <button
            type="button"
            className="a-tombol a-tombol-garis mt-3 w-full"
            disabled={!ada}
            onClick={() => {
              tambah(p, varian, jumlah)
              pergi("/checkout")
            }}
          >
            Beli sekarang
          </button>

          <div className="mt-8">
            <Lipatan judul="Deskripsi" terbuka>
              <div
                className="deskripsi"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(p.deskripsi),
                }}
              />
            </Lipatan>
            <Lipatan judul="Informasi produk">
              <dl>
                {info.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-1.5">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </Lipatan>
            <Lipatan judul="Pengiriman dan penukaran">
              <ul className="space-y-2">
                {toko.jaminan.map((j) => (
                  <li key={j.judul}>
                    <span className="block">{j.judul}</span>
                    <span className="text-muted-foreground">{j.teks}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex flex-wrap gap-x-6">
                <Link
                  to="/info/pengiriman"
                  className="a-fokus inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  Info pengiriman
                </Link>
                <Link
                  to="/info/penukaran"
                  className="a-fokus inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  Info penukaran
                </Link>
              </p>
            </Lipatan>
          </div>
        </div>
      </div>

      {serupa.length > 0 && (
        <Deret judul="Mungkin kamu suka" barang={serupa} beli={beli} />
      )}
      {terakhir.length > 0 && (
        <Deret judul="Terakhir dilihat" barang={terakhir} beli={beli} />
      )}
      <div className="h-16" />

      {/* sticky, bukan fixed: bilah berhenti di atas kaki halaman, tidak menutupinya. */}
      <div className="sticky bottom-0 z-30 -mx-5 flex items-center gap-4 border-t bg-background px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] min-[700px]:hidden">
        <p className="min-w-0 leading-tight">
          <span className="block text-base tabular-nums">
            {rupiah(varian.harga * jumlah)}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {p.namaOpsi.length ? varian.nama : `${jumlah} barang`}
          </span>
        </p>
        <button
          type="button"
          className="a-tombol ml-auto shrink-0 px-4!"
          disabled={!ada}
          onClick={() => beli(p, varian, jumlah)}
        >
          {ada ? "Tambah ke keranjang" : "Stok habis"}
        </button>
      </div>
    </div>
  )
}
