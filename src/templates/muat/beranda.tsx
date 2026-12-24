import { ArrowRight } from "lucide-react"
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react"
import { Link, useLocation, useNavigate } from "react-router"

import { rupiah } from "@/core/format"
import { banyakPilihan, cariProduk, semuaProduk } from "@/core/katalog"
import { useKeranjang } from "@/core/keranjang"
import type { Produk } from "@/core/tipe"
import { type Beli, KartuProduk } from "@/templates/etalase/kartu-produk"
import { toko } from "@/toko.config"
import { ukuranProduk } from "@/ukuran.config"
import { beliDenah, type Hasil, type Kelompok, kelompokkan } from "./beli-denah"
import {
  aturKamar,
  BATAS,
  hargaBarang,
  pakaiPreset,
  taruh,
  useDenah,
} from "./denah"
import { DenahInteraktif } from "./denah-svg"
import { tombolGaris, tombolHitam } from "./gaya"
import { Rak } from "./rak"

const meter = (cm: number) => `${(cm / 100).toLocaleString("id-ID")} m`

function Geser({
  nama,
  nilai,
  batas,
  ubah,
}: {
  nama: string
  nilai: number
  batas: { min: number; maks: number }
  ubah: (n: number) => void
}) {
  return (
    <label className="block min-w-0 font-medium">
      <span className="flex justify-between gap-2">
        {nama} <b className="tabular-nums">{meter(nilai)}</b>
      </span>
      <input
        type="range"
        min={batas.min}
        max={batas.maks}
        step={5}
        value={nilai}
        aria-valuetext={meter(nilai)}
        onChange={(e) => ubah(Number(e.target.value))}
        className="m-0 h-11 w-full cursor-pointer accent-foreground"
      />
    </label>
  )
}

// Total harga dan tombol untuk memasukkan seisi denah ke keranjang.
function BeliSemua() {
  const { isi } = useDenah()
  const { baris } = useKeranjang()
  const pergi = useNavigate()
  const [memuat, setMemuat] = useState(false)
  const [hasil, setHasil] = useState<Hasil | null>(null)
  const sibuk = useRef(false)
  const tampil = useRef(false)
  useEffect(() => {
    tampil.current = true
    return () => {
      tampil.current = false
    }
  }, [])

  const total = isi.reduce((n, b) => n + hargaBarang(b), 0)
  const mulai = isi.some((b) => {
    const p = cariProduk(b.slug)
    return p && banyakPilihan(p)
  })

  async function beli(daftar: Kelompok[]) {
    if (sibuk.current || !daftar.length) return
    sibuk.current = true
    setMemuat(true)
    setHasil(null)
    try {
      const h = await beliDenah(daftar, baris)
      // Pembeli bisa saja sudah pindah halaman selagi menunggu.
      if (!tampil.current) return
      if (h.gagal.length) setHasil(h)
      else void pergi("/keranjang")
    } finally {
      sibuk.current = false
      setMemuat(false)
    }
  }

  return (
    <div className="border-t-2 border-foreground pt-3.5">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <p>
          <strong className="m-judul block text-[32px] leading-tight font-bold tabular-nums">
            {mulai && <span className="text-lg">Mulai </span>}
            {rupiah(total)}
          </strong>
          {isi.length} barang di denah
        </p>
        <button
          type="button"
          disabled={!isi.length || memuat}
          onClick={() => void beli(kelompokkan(isi))}
          className={`${tombolHitam} min-h-13 px-6 max-md:w-full`}
        >
          {memuat ? "Memasukkan…" : "Masukkan ke keranjang"}
        </button>
      </div>
      <div role="status">
        {hasil && (
          <div className="mt-4 rounded-lg bg-white p-4">
            <p className="font-semibold">
              {hasil.masuk
                ? `${hasil.masuk} barang sudah masuk keranjang. Yang belum:`
                : "Belum ada yang masuk keranjang:"}
            </p>
            <ul className="mt-1 list-disc pl-5">
              {hasil.gagal.map((g) => (
                <li key={`${g.nama}|${g.alasan}`}>
                  {g.nama}: {g.alasan}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              {hasil.cobaLagi.length > 0 && (
                <button
                  type="button"
                  onClick={() => void beli(hasil.cobaLagi)}
                  className={`${tombolGaris} min-h-11 px-4`}
                >
                  Coba lagi yang gagal dimuat
                </button>
              )}
              {hasil.masuk > 0 && (
                <Link
                  to="/keranjang"
                  className={`${tombolGaris} inline-flex min-h-11 items-center px-4`}
                >
                  Lihat keranjang
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function Beranda({ beli }: { beli: Beli }) {
  const denah = useDenah()
  // Rak boleh menyusul sedikit supaya barang tetap lancar saat diseret.
  const tenang = useDeferredValue(denah)
  const tempat = useRef<HTMLDivElement>(null)
  const { state } = useLocation()
  const keDenah = !!(state as { keDenah?: boolean } | null)?.keDenah

  // Dari halaman produk: tunggu sebentar, karena Rangka menggulir ke atas dulu.
  useEffect(() => {
    if (!keDenah) return
    const id = requestAnimationFrame(() =>
      tempat.current?.scrollIntoView({ block: "center" })
    )
    return () => cancelAnimationFrame(id)
  }, [keDenah])

  const taruhDiDenah = useCallback((p: Produk) => {
    taruh(p)
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches
    tempat.current?.scrollIntoView({
      block: "center",
      behavior: diam ? "auto" : "smooth",
    })
  }, [])

  const tanpaUkuran = semuaProduk.filter((p) => !ukuranProduk(p))

  return (
    <div className="pb-16 md:pb-20">
      <section className="bg-sorot text-foreground">
        <div className="mx-auto grid max-w-[1360px] grid-cols-[minmax(0,1fr)] gap-y-5 px-4 pt-4 pb-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[1fr_auto_auto_auto_auto_auto_1fr] md:gap-x-[clamp(24px,5vw,80px)] md:px-8 md:pb-11">
          <h1 className="text-[clamp(40px,5.3vw,78px)] leading-[.96] font-bold tracking-tight text-balance md:row-start-2">
            Muat nggak di kamarmu?
          </h1>
          <p className="max-w-[36ch] text-lg md:row-start-3">
            Geser barangnya di denah. Semua digambar sesuai ukuran yang dicatat
            toko.
          </p>
          {toko.denah.length > 0 && (
            <div
              role="group"
              aria-label="Pilih ruangan"
              className="flex flex-wrap gap-2 md:row-start-4"
            >
              {toko.denah.map((r, i) => (
                <button
                  key={r.nama}
                  type="button"
                  aria-pressed={denah.ruang === i}
                  onClick={() => pakaiPreset(i)}
                  className={`${tombolGaris} min-h-11.5 px-3.5 hover:not-disabled:bg-white/50 aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:not-disabled:bg-foreground`}
                >
                  {r.nama}
                </button>
              ))}
            </div>
          )}
          <div
            ref={tempat}
            className="min-w-0 md:col-start-2 md:row-span-full md:self-center"
          >
            <DenahInteraktif />
          </div>
          <div className="grid grid-cols-2 gap-4 md:row-start-5">
            <Geser
              nama="Lebar"
              nilai={denah.lebar}
              batas={BATAS.lebar}
              ubah={(lebar) => aturKamar({ lebar })}
            />
            <Geser
              nama="Panjang"
              nilai={denah.panjang}
              batas={BATAS.panjang}
              ubah={(panjang) => aturKamar({ panjang })}
            />
          </div>
          <div className="md:row-start-6">
            <BeliSemua />
          </div>
        </div>
      </section>

      <Rak
        isi={tenang.isi}
        lebar={tenang.lebar}
        panjang={tenang.panjang}
        taruh={taruhDiDenah}
      />

      {tanpaUkuran.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-4 pt-14 md:px-8">
          <h2 className="text-[clamp(28px,3.2vw,42px)] leading-tight font-bold tracking-tight">
            Pelengkap ruangan
          </h2>
          <p className="mt-1 mb-5 text-muted-foreground">
            Barang ini tidak digambar di denah.
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-5">
            {tanpaUkuran.slice(0, 10).map((p) => (
              <KartuProduk key={p.slug} produk={p} beli={beli} />
            ))}
          </div>
        </section>
      )}

      <div className="mx-auto max-w-[1360px] px-4 pt-10 md:px-8">
        <Link
          to="/katalog"
          className={`${tombolHitam} inline-flex min-h-13 items-center justify-center gap-2 px-6 max-sm:w-full`}
        >
          Lihat semua barang
          <ArrowRight className="size-4.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
