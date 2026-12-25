import { Link } from "react-router"

import {
  banyakPilihan,
  cariPengaturan,
  semuaProduk,
  teksHarga,
} from "@/core/katalog"
import type { Produk } from "@/core/tipe"
import { Borong } from "@/templates/etalase/borong"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { toko } from "@/toko.config"
import { barangSuasana } from "./barang"
import { idWaktu, PemilihWaktu } from "./pemilih-waktu"
import { gantiWaktu, semuaWaktu, useWaktu, WAKTU, type Waktu } from "./waktu"

const isi = "mx-auto max-w-[1360px] px-4 md:px-8"
const judul =
  "mb-7 max-w-[18ch] text-[clamp(32px,3.8vw,56px)] leading-[1.1] font-medium tracking-[-0.015em] text-balance"
const tombol =
  "s-fokus relative z-10 inline-grid min-h-11 cursor-pointer place-items-center rounded-full border-[1.5px] border-foreground px-4.5 text-[17px] font-semibold hover:bg-primary hover:text-primary-foreground"

function Pembuka({ waktu }: { waktu: Waktu }) {
  const s = toko.suasana[waktu]
  const p = cariPengaturan(s.titik.slug)
  const suasana = `ruangan bersuasana ${WAKTU[waktu].nama.toLowerCase()}`
  return (
    <section className="s-pembuka mx-auto max-w-[1360px]">
      <div className="s-kata px-4 pt-1 md:pt-6 md:pr-0 md:pl-8">
        <h1 className="text-[clamp(42px,5vw,72px)] leading-none font-medium tracking-[-0.02em] text-balance">
          {s.judul}
        </h1>
        <p className="mt-2.5 max-w-[32ch] text-xl md:mt-4">{s.teks}</p>
      </div>
      <div className="s-waktu px-4 pt-6 md:pr-0 md:pb-11 md:pl-8">
        <PemilihWaktu />
      </div>
      <div className="s-foto mt-5 bg-muted md:mt-0">
        <img
          src={s.gambar}
          alt={p ? `${p.nama} di ${suasana}` : `Foto ${suasana}`}
          fetchPriority="high"
          style={{ objectPosition: s.posisi }}
          className="absolute inset-0 size-full object-cover"
        />
        {p && (
          <Link
            to={`/produk/${p.slug}`}
            style={
              {
                "--s-x": `${s.titik.x}%`,
                "--s-y": `${s.titik.y}%`,
              } as React.CSSProperties
            }
            className="s-label s-fokus flex min-h-11 items-center gap-2.5 rounded-[22px] bg-white py-1.5 pr-4.5 pl-3.5 text-base leading-tight text-[#22130d] shadow-lg"
          >
            <span
              aria-hidden="true"
              className="size-3.5 shrink-0 rounded-full bg-[#d9531e]"
            />
            <span className="grid min-w-0">
              <span className="font-semibold">{p.nama}</span>
              <span className="tabular-nums">{teksHarga(p)}</span>
            </span>
          </Link>
        )}
      </div>
    </section>
  )
}

function Barang({ produk: p, beli }: { produk: Produk; beli: Beli }) {
  return (
    <article className="s-barang group relative">
      <div className="s-gambar bg-muted">
        <img
          src={p.gambar[0]}
          alt=""
          loading="lazy"
          style={{ objectPosition: p.posisiGambar }}
          className={`size-full object-cover ${p.tersedia ? "" : "opacity-55"}`}
        />
      </div>
      <h3 className="mt-3.5 text-xl leading-[1.1] font-medium wrap-anywhere md:text-[23px]">
        <Link
          to={`/produk/${p.slug}`}
          className="s-fokus underline-offset-4 group-hover:underline after:absolute after:inset-0"
        >
          {p.nama}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-3 text-[17px] leading-snug text-muted-foreground">
        {p.ringkas}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-lg font-bold tabular-nums">{teksHarga(p)}</p>
        {!p.tersedia ? (
          <p className="text-[17px] font-semibold">Stok habis</p>
        ) : banyakPilihan(p) ? (
          <Link
            to={`/produk/${p.slug}`}
            aria-label={`Pilih ${p.nama}`}
            className={tombol}
          >
            Pilih
          </Link>
        ) : (
          <button
            type="button"
            aria-label={`Tambah ${p.nama} ke keranjang`}
            onClick={() => beli(p)}
            className={tombol}
          >
            Tambah
          </button>
        )}
      </div>
    </article>
  )
}

function SuasanaLain({ waktu }: { waktu: Waktu }) {
  function pilih(w: Waktu) {
    gantiWaktu(w)
    window.scrollTo(0, 0)
    // Panel yang ditekan hilang, jadi fokus pindah ke pilihan yang sama di busur.
    document.getElementById(idWaktu(w))?.focus({ preventScroll: true })
  }
  return (
    <section
      aria-label="Suasana lain"
      className="mt-[clamp(60px,8vw,112px)] grid grid-cols-2"
    >
      {semuaWaktu
        .filter((w) => w !== waktu)
        .map((w, i) => (
          <button
            key={w}
            type="button"
            data-waktu={w}
            onClick={() => pilih(w)}
            className="s-panel group flex cursor-pointer bg-background text-left text-foreground"
          >
            <span
              className={`flex w-full max-w-[680px] flex-col px-4 pt-8.5 md:px-8 ${i === 0 ? "ml-auto" : ""}`}
            >
              <span className="text-[clamp(34px,4vw,60px)] leading-[1.05] font-medium underline-offset-8 group-hover:underline">
                {WAKTU[w].nama}
              </span>
              <span className="mt-1 text-lg leading-snug">
                {toko.suasana[w].judul}
              </span>
              <span className="mt-auto block pt-6">
                <img
                  src={toko.suasana[w].gambar}
                  alt=""
                  loading="lazy"
                  style={{ objectPosition: toko.suasana[w].posisi }}
                  className="h-[clamp(180px,26vw,360px)] w-full rounded-t-[80px] object-cover md:rounded-t-[120px]"
                />
              </span>
            </span>
          </button>
        ))}
    </section>
  )
}

export function Beranda({ beli }: { beli: Beli }) {
  const waktu = useWaktu()
  const barang = barangSuasana(waktu)
  return (
    <div className="s-asli text-lg">
      <Pembuka waktu={waktu} />

      {barang.length > 0 && (
        <section className={`${isi} pt-[clamp(56px,8vw,112px)]`}>
          <h2 className={judul}>
            Barang untuk {WAKTU[waktu].nama.toLowerCase()} hari
          </h2>
          <div className="s-susun">
            {barang.map((p) => (
              <Barang key={p.slug} produk={p} beli={beli} />
            ))}
          </div>
          <Borong key={waktu} barang={barang} />
        </section>
      )}

      <SuasanaLain waktu={waktu} />

      <section className={`${isi} pt-[clamp(56px,8vw,112px)]`}>
        <h2 className={judul}>Semua barang</h2>
        {semuaProduk.length > 0 ? (
          <>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6.5 md:grid-cols-5">
              {semuaProduk.slice(0, 10).map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/produk/${p.slug}`}
                    className="s-fokus group block rounded-lg"
                  >
                    <img
                      src={p.gambar[0]}
                      alt=""
                      loading="lazy"
                      style={{ objectPosition: p.posisiGambar }}
                      className={`aspect-square w-full rounded-lg bg-muted object-cover ${p.tersedia ? "" : "opacity-55"}`}
                    />
                    <span className="mt-2 block leading-tight font-semibold wrap-anywhere underline-offset-4 group-hover:underline">
                      {p.nama}
                    </span>
                    <span className="block tabular-nums">{teksHarga(p)}</span>
                    {!p.tersedia && <span className="block">Stok habis</span>}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/katalog"
              className="s-fokus mt-7 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Lihat semua barang
            </Link>
          </>
        ) : (
          <p>Belum ada barang yang dijual. Coba lagi nanti, ya.</p>
        )}
      </section>
    </div>
  )
}
