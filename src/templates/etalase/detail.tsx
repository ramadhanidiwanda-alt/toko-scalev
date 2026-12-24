import DOMPurify from "dompurify"
import { Minus, Plus } from "lucide-react"
import { type ReactNode, useEffect, useEffectEvent, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"

import { Button } from "@/components/ui/button"
import { rupiah } from "@/core/format"
import { lacak } from "@/core/iklan"
import { muatRincian, semuaProduk, useRincian } from "@/core/katalog"
import { tambah } from "@/core/keranjang"
import { catatDilihat } from "@/core/terakhir-dilihat"
import type { Produk, Varian } from "@/core/tipe"
import { toko } from "@/toko.config"
import { Galeri } from "./galeri"
import { Jaminan } from "./jaminan"
import { KerangkaDetail } from "./kerangka"
import { type Beli, KartuProduk } from "./kartu-produk"
import { TerakhirDilihat } from "./terakhir-dilihat"

// Tambahan dari template lain, tampil di bawah pilihan varian.
export type Sisipan = (produk: Produk, varian: Varian) => ReactNode

type Props = { beli: Beli; sisipan?: Sisipan }

export function Detail({ beli, sisipan }: Props) {
  const { slug } = useParams()
  const { produk: p, keadaan } = useRincian(slug)
  if (p && keadaan === "ada")
    return <Isi key={p.slug} p={p} beli={beli} sisipan={sisipan} />
  if (slug && keadaan === "memuat") return <KerangkaDetail />
  if (slug && keadaan === "gagal")
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-20 md:px-8" role="alert">
        <h1 className="text-3xl font-bold">Barang gagal dimuat</h1>
        <p className="mt-2 mb-6">Cek internetmu, lalu coba lagi.</p>
        <Button
          className="h-12 px-6 text-base font-semibold"
          onClick={() => void muatRincian(slug).catch(() => {})}
        >
          Coba lagi
        </Button>
      </div>
    )
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-20 md:px-8">
      <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 mb-6">Barangnya mungkin sudah tidak dijual.</p>
      <Link
        to="/katalog"
        className="font-semibold text-primary underline underline-offset-4"
      >
        Lihat semua barang
      </Link>
    </div>
  )
}

function Stok({ varian: v }: { varian: Varian }) {
  const [warna, teks] =
    v.stok === "out_of_stock"
      ? ["bg-red-600", "Stok habis"]
      : v.stok === "low_stock"
        ? [
            "bg-amber-500",
            v.sisa === null ? "Stok menipis" : `Tinggal ${v.sisa}`,
          ]
        : ["bg-green-600", "Stok tersedia"]
  return (
    <p
      role="status"
      className="flex items-center gap-2 text-[15px] font-medium"
    >
      <span className={`size-2.5 rounded-full ${warna}`} />
      {teks}
    </p>
  )
}

function Isi({ p, beli, sisipan }: Props & { p: Produk }) {
  const pergi = useNavigate()
  const [varian, setVarian] = useState(
    () => p.varian.find((v) => v.stok !== "out_of_stock") ?? p.varian[0]
  )
  const [jumlah, setJumlah] = useState(1)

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
  // Varian yang didapat kalau satu opsi diganti dan opsi lain tetap.
  const jikaDipilih = (i: number, nilai: string) =>
    p.varian.find((v) =>
      v.opsi.every((o, j) => o === (j === i ? nilai : varian.opsi[j]))
    )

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
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-4 pb-28 md:px-8 md:pt-6 md:pb-20">
      <title>{`${p.nama} · ${toko.nama}`}</title>
      <nav
        aria-label="Lokasi"
        className="mb-4 flex flex-wrap gap-2 text-sm text-muted-foreground"
      >
        <Link to="/" className="hover:underline">
          Beranda
        </Link>
        /
        <Link
          to={`/katalog?kategori=${encodeURIComponent(p.kategori)}`}
          className="hover:underline"
        >
          {p.kategori}
        </Link>
        /<span className="text-foreground">{p.nama}</span>
      </nav>

      <div className="grid items-start gap-7 md:grid-cols-[7fr_5fr] md:gap-14">
        <Galeri gambar={gambar} nama={p.nama} posisi={p.posisiGambar} />

        <div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight md:text-[42px]">
            {p.nama}
          </h1>
          <p className="mt-2.5 max-w-[46ch] text-[17px] text-muted-foreground">
            {p.ringkas}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-[28px] font-bold tabular-nums">
              {rupiah(varian.harga)}
            </p>
            <Stok varian={varian} />
          </div>

          {p.namaOpsi.map((nama, i) => (
            <div key={nama} className="mt-6" role="group" aria-label={nama}>
              <p className="mb-2.5 text-[15px]">
                <span className="font-semibold">{nama}:</span> {varian.opsi[i]}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {[...new Set(p.varian.map((v) => v.opsi[i]))].map((nilai) => {
                  const v = jikaDipilih(i, nilai)
                  const habis = !v || v.stok === "out_of_stock"
                  return (
                    <Button
                      key={nilai}
                      variant="outline"
                      disabled={!v}
                      aria-pressed={nilai === varian.opsi[i]}
                      onClick={() => v && ganti(v)}
                      className={`h-12 px-5 text-base aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-primary ${habis ? "text-muted-foreground line-through" : ""}`}
                    >
                      {nilai}
                      {habis && <span className="sr-only"> (habis)</span>}
                    </Button>
                  )
                })}
              </div>
            </div>
          ))}

          {p.isiPaket && (
            <div className="mt-6 rounded-xl bg-muted p-5">
              <h2 className="font-semibold">Isi paket</h2>
              <ul className="mt-2">
                {p.isiPaket.map((b) => (
                  <li key={b.nama} className="flex gap-3 py-1.5">
                    <span className="w-7 shrink-0 font-semibold tabular-nums">
                      {b.jumlah}×
                    </span>
                    {b.nama}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {sisipan?.(p, varian)}

          <div className="mt-7 flex gap-3">
            <div
              role="group"
              aria-label="Jumlah"
              className="flex h-13 shrink-0 items-center rounded-lg border border-input"
            >
              <Button
                variant="ghost"
                className="h-full w-11"
                aria-label="Kurangi jumlah"
                disabled={!ada || jumlah <= 1}
                onClick={() => setJumlah(jumlah - 1)}
              >
                <Minus />
              </Button>
              <output className="min-w-7 text-center font-semibold tabular-nums">
                {jumlah}
              </output>
              <Button
                variant="ghost"
                className="h-full w-11"
                aria-label="Tambah jumlah"
                disabled={!ada || jumlah >= maks}
                onClick={() => setJumlah(jumlah + 1)}
              >
                <Plus />
              </Button>
            </div>
            <Button
              variant="outline"
              className="h-13 flex-1 border-primary text-base font-semibold text-primary hover:text-primary max-md:hidden"
              disabled={!ada}
              onClick={() => beli(p, varian, jumlah)}
            >
              Tambah ke keranjang
            </Button>
          </div>
          <Button
            className="mt-3 h-13 w-full text-base font-semibold max-md:hidden"
            disabled={!ada}
            onClick={() => {
              tambah(p, varian, jumlah)
              pergi("/checkout")
            }}
          >
            {ada ? "Beli sekarang" : "Stok habis"}
          </Button>

          <div className="mt-7 border-t pt-6">
            <Jaminan ringkas />
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-12 border-t pt-10 md:mt-20 md:grid-cols-[7fr_5fr] md:gap-14 md:pt-14">
        <section>
          <h2 className="mb-4 text-2xl font-bold tracking-tight md:text-[28px]">
            Deskripsi
          </h2>
          <div
            className="deskripsi max-w-[64ch] text-[17px] leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(p.deskripsi),
            }}
          />
        </section>
        <section>
          <h2 className="mb-4 text-2xl font-bold tracking-tight md:text-[28px]">
            Informasi produk
          </h2>
          <dl>
            {info.map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between gap-6 border-b py-3.5 first:border-t"
              >
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="mt-16 md:mt-24">
        <h2 className="mb-5 text-2xl font-bold tracking-tight md:text-[28px]">
          Barang lain
        </h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
          {serupa.map((x) => (
            <KartuProduk key={x.slug} produk={x} beli={beli} />
          ))}
        </div>
      </section>

      <TerakhirDilihat
        slug={p.slug}
        kecuali={serupa.map((x) => x.slug)}
        beli={beli}
      />

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t bg-background px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
        <p className="min-w-0 leading-tight">
          <span className="block text-lg font-bold tabular-nums">
            {rupiah(varian.harga * jumlah)}
          </span>
          <span className="block truncate text-[13px] text-muted-foreground">
            {p.namaOpsi.length ? varian.nama : `${jumlah} barang`}
          </span>
        </p>
        <Button
          className="ml-auto h-12 px-6 text-base font-semibold"
          disabled={!ada}
          onClick={() => beli(p, varian, jumlah)}
        >
          {ada ? "Tambah ke keranjang" : "Stok habis"}
        </Button>
      </div>
    </div>
  )
}
