import { QRCodeSVG } from "qrcode.react"
import { type ReactNode, useEffect, useState } from "react"
import { Link, useLocation, useParams } from "react-router"

import { Button } from "@/components/ui/button"
import { pesanGalat, useAkun } from "@/core/akun"
import { rupiah, tanggal } from "@/core/format"
import {
  ambilPesanan,
  buatPembayaran,
  diPonsel,
  labelMetode,
  type Pesanan,
} from "@/core/pesanan"
import { demo, GalatScalev } from "@/core/scalev"
import { toko } from "@/toko.config"
import { LangkahPesanan } from "./status-pesanan"

const tautan =
  "inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
const tombol =
  "inline-grid h-13 place-items-center rounded-lg bg-primary px-7 font-semibold text-primary-foreground hover:bg-primary/85"
const manual = ["cod", "bank_transfer"]

// Memuat pesanan, menyiapkan pembayaran, lalu mengecek sampai lunas.
function usePesanan(slug: string) {
  const [hasil, setHasil] = useState<{
    slug: string
    data?: Pesanan
    galat?: unknown
  }>()
  const [ulang, setUlang] = useState(0)
  useEffect(() => {
    let hidup = true
    let jam = 0
    let siapkan = true
    const putar = async (n: number) => {
      let p: Pesanan | undefined
      try {
        if (n && document.hidden) return lanjut(n)
        p = await ambilPesanan(slug)
        const { qr, nomor, tautan: t } = p.bayar
        if (
          siapkan &&
          !p.lunas &&
          !p.batal &&
          !manual.includes(p.metode) &&
          !(qr || nomor || t)
        ) {
          p = await buatPembayaran(slug).catch(() => p!)
          siapkan = n < 3
        }
        if (hidup) setHasil({ slug, data: p })
      } catch (galat) {
        if (!hidup) return
        // Data yang sudah tampil tidak dihapus hanya karena satu cek gagal.
        setHasil((h) => (h?.slug === slug && h.data ? h : { slug, galat }))
        if (galat instanceof GalatScalev && galat.status === 404) return
      }
      if (p?.batal || p?.selesai) return
      // Menunggu bayar dicek tiap 5 detik. Setelah itu yang ditunggu tinggal
      // kabar pengiriman, jadi cukup semenit sekali.
      lanjut(n, p && (p.lunas || p.metode === "cod") ? 60000 : 5000)
    }
    const lanjut = (n: number, jeda = 5000) => {
      // Berhenti setelah 240 kali cek. Pembeli bisa mengecek sendiri.
      if (hidup && n < 240)
        jam = window.setTimeout(() => void putar(n + 1), jeda)
    }
    void putar(0)
    return () => {
      hidup = false
      clearTimeout(jam)
    }
  }, [slug, ulang])
  return {
    ...(hasil?.slug === slug ? hasil : {}),
    cek: () => setUlang((n) => n + 1),
  }
}

function Salin({ teks, nama }: { teks: string; nama: string }) {
  const [pesan, setPesan] = useState("Salin")
  return (
    <Button
      variant="outline"
      className="h-11 px-4 font-semibold"
      aria-label={`Salin ${nama}`}
      onClick={() =>
        void navigator.clipboard.writeText(teks).then(
          () => setPesan("Tersalin"),
          () => setPesan("Gagal menyalin")
        )
      }
    >
      <span aria-live="polite">{pesan}</span>
    </Button>
  )
}

const Nomor = ({
  label,
  nilai,
  salin,
}: {
  label: string
  nilai: string
  salin: string
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-t py-4">
    <div className="min-w-0">
      <p className="text-[15px] text-muted-foreground">{label}</p>
      <p className="text-xl font-bold break-all tabular-nums">{nilai}</p>
    </div>
    <Salin teks={salin} nama={label.toLowerCase()} />
  </div>
)

const KodeQr = ({ isi, nama }: { isi: string; nama: string }) => (
  <div className="my-5 inline-block rounded-xl border bg-white p-4">
    <QRCodeSVG value={isi} size={224} marginSize={2} title={nama} />
  </div>
)

function CaraBayar({ p, cek }: { p: Pesanan; cek: () => void }) {
  const total = <strong className="tabular-nums">{rupiah(p.total)}</strong>
  const {
    qr,
    nomor,
    atasNama,
    tautan: t,
    tombol: langsung,
    kodePerusahaan,
  } = p.bayar
  const nama = labelMetode(p.metode)
  let isi: ReactNode

  if (p.metode === "bank_transfer")
    isi = (
      <>
        <p className="mb-4">
          Transfer {total} ke salah satu rekening ini, jumlahnya harus sama
          persis.
        </p>
        {p.rekening.map((r) => (
          <Nomor
            key={r.nomor}
            label={`${r.bank}, atas nama ${r.nama}`}
            nilai={r.nomor}
            salin={r.nomor}
          />
        ))}
        {p.tautan && (
          <a href={p.tautan} className={`${tombol} mt-2`}>
            Kirim bukti transfer
          </a>
        )}
      </>
    )
  else if (p.metode === "ovo" && !t)
    isi = (
      <p>
        Buka aplikasi OVO di nomor WhatsApp yang kamu isi tadi, lalu setujui
        pembayaran {total}.
      </p>
    )
  else if (qr)
    isi = (
      <>
        <p>
          Scan kode ini dengan aplikasi bank atau e-wallet untuk membayar{" "}
          {total}. Kalau membuka halaman ini di HP, ambil screenshot lalu pilih
          gambarnya di aplikasi.
        </p>
        <KodeQr isi={qr} nama="Kode QRIS" />
      </>
    )
  else if (nomor)
    isi = (
      <>
        <p className="mb-4">Bayar lewat {nama}, sesuai jumlah di bawah.</p>
        <Nomor
          label={
            atasNama
              ? `Nomor pembayaran, atas nama ${atasNama}`
              : "Nomor pembayaran"
          }
          nilai={nomor}
          salin={nomor.replace(/\s/g, "")}
        />
        <Nomor label="Jumlah" nilai={rupiah(p.total)} salin={String(p.total)} />
        {/* Langkah tiap bank tidak ada di API, jadi dibuka dari halaman
            instruksi pembayaran Scalev (/o/{secret_slug}/success). */}
        {p.tautan && p.metode.startsWith("va_") && (
          <p className="border-t pt-4">
            <a
              href={`${p.tautan}/success`}
              target="_blank"
              rel="noreferrer"
              className={tautan}
            >
              Lihat cara bayar di Scalev
            </a>
            <span className="block text-[15px] text-muted-foreground">
              Di halaman itu, klik Lihat Panduan Pembayaran.
            </span>
          </p>
        )}
        {kodePerusahaan && ["va_mandiri", "va_bsi"].includes(p.metode) && (
          <p className="border-t pt-4">
            Kalau aplikasi bank meminta kode perusahaan, isi {kodePerusahaan}{" "}
            (DOKU).
          </p>
        )}
      </>
    )
  else if (t)
    isi =
      langsung ||
      diPonsel() ||
      ["card", "invoice", "payment_link"].includes(p.metode) ? (
        <>
          <p className="mb-5">Selesaikan pembayaran {total}.</p>
          <a href={t} className={tombol}>
            Bayar dengan {nama}
          </a>
        </>
      ) : (
        <>
          <p>
            Scan kode ini dengan kamera HP untuk membuka {nama} dan membayar{" "}
            {total}.
          </p>
          <KodeQr isi={t} nama={`Kode ${nama}`} />
        </>
      )
  else
    isi = (
      <>
        <p className="mb-5">
          Instruksi {nama} belum muncul. Biasanya hanya butuh beberapa detik.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Button className="h-13 px-7 text-base font-semibold" onClick={cek}>
            Coba lagi
          </Button>
          {(p.tujuan ?? p.tautan) && (
            <a href={p.tujuan ?? p.tautan} className={tautan}>
              Buka halaman bayar Scalev
            </a>
          )}
        </div>
      </>
    )

  return (
    <section className="mt-8 rounded-2xl bg-muted p-5 md:p-7">
      <h2 className="mb-3 text-xl font-bold">Bayar dengan {nama}</h2>
      {demo && (
        <p className="mb-4 rounded-lg bg-secondary px-4 py-3 text-[15px]">
          Mode demo. Jangan dibayar, kodenya hanya contoh.
        </p>
      )}
      {isi}
      <p className="mt-4 text-[15px] text-muted-foreground">
        {p.batasBayar && `Bayar sebelum ${tanggal(p.batasBayar, true)}. `}
        Halaman ini berubah sendiri setelah pembayaran diterima.
      </p>
      <button
        type="button"
        onClick={cek}
        className={`${tautan} cursor-pointer`}
      >
        Cek status pembayaran
      </button>
    </section>
  )
}

export function StatusPesanan({ p }: { p: Pesanan }) {
  const belum = !p.lunas && !p.batal && p.metode !== "cod"
  return (
    <span
      className={`rounded-md px-2.5 py-1 text-sm font-semibold ${belum ? "bg-sorot text-foreground" : "bg-accent text-accent-foreground"}`}
    >
      {belum ? "Menunggu pembayaran" : p.status}
    </span>
  )
}

export const TautanInvoice = ({ slug }: { slug: string }) => (
  <Link to={`/pesanan/${encodeURIComponent(slug)}/invoice`} className={tautan}>
    Lihat dan unduh invoice
  </Link>
)

export function IsiPesanan({ p }: { p: Pesanan }) {
  return (
    <>
      <ul className="divide-y border-y">
        {p.barang.map((b, i) => (
          <li key={i} className="flex items-center gap-4 py-4">
            {b.gambar && (
              <img
                src={b.gambar}
                alt=""
                style={{ objectPosition: b.posisi }}
                className="size-16 shrink-0 rounded-lg object-cover"
              />
            )}
            <span className="min-w-0 flex-1">
              {b.slug ? (
                <Link
                  to={`/produk/${b.slug}`}
                  className="font-medium hover:underline"
                >
                  {b.nama}
                </Link>
              ) : (
                <span className="font-medium">{b.nama}</span>
              )}
              <span className="block text-sm text-muted-foreground">
                {b.jumlah} × {rupiah(b.harga)}
                {b.pilihan && `, ${b.pilihan}`}
              </span>
            </span>
            <span className="font-semibold tabular-nums">
              {rupiah(b.jumlah * b.harga)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        <div>
          {(p.kurir || p.penerima) && (
            <h2 className="mb-2 text-lg font-bold">Pengiriman</h2>
          )}
          {p.kurir && <p>{p.kurir}</p>}
          {p.penerima && (
            <p className="mt-2 text-muted-foreground">{p.penerima}</p>
          )}
        </div>
        <dl className="space-y-2 tabular-nums">
          {p.biaya.map(([nama, n]) => (
            <div key={nama} className="flex justify-between gap-4">
              <dt>{nama}</dt>
              <dd>
                {nama === "Ongkir" && !n
                  ? "Gratis"
                  : n < 0
                    ? `-${rupiah(-n)}`
                    : rupiah(n)}
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 text-xl font-bold">
            <dt>Total</dt>
            <dd>{rupiah(p.total)}</dd>
          </div>
        </dl>
      </div>
    </>
  )
}

export function HalamanPesanan() {
  const { slug = "" } = useParams()
  const { state } = useLocation()
  const { masuk } = useAkun()
  const { data: p, galat, cek } = usePesanan(slug)

  if (!p)
    return (
      <div className="mx-auto max-w-[760px] px-4 py-20 md:px-8">
        <title>{`Pesanan · ${toko.nama}`}</title>
        {!galat ? (
          <p role="status">Memuat pesanan…</p>
        ) : (
          <div role="alert">
            <h1 className="text-3xl font-bold">Pesanan belum bisa dibuka</h1>
            <p className="mt-2 mb-6">
              {pesanGalat(galat, {
                404: "Pesanan ini tidak ditemukan. Cek lagi alamat halamannya.",
              })}
            </p>
            <Button className="h-12 px-6 font-semibold" onClick={cek}>
              Coba lagi
            </Button>
          </div>
        )}
      </div>
    )

  const cod = p.metode === "cod"
  const judul = p.batal
    ? "Pesanan dibatalkan"
    : p.lunas
      ? "Pembayaran diterima"
      : cod
        ? "Pesanan diterima"
        : state === "baru"
          ? "Pesanan dibuat, tinggal bayar"
          : "Menunggu pembayaran"
  return (
    <div className="mx-auto max-w-[760px] px-4 pt-8 pb-20 md:px-8 md:pt-12">
      <title>{`Pesanan ${p.nomor} · ${toko.nama}`}</title>
      <div role="status">
        <h1 className="text-3xl font-bold tracking-tight md:text-[40px]">
          {judul}
        </h1>
      </div>
      <p className="mt-3 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-semibold">{p.nomor}</span>
        <StatusPesanan p={p} />
      </p>
      {p.lunas && !p.batal && !p.dikirim && !p.selesai && (
        <p>Terima kasih. Toko akan menyiapkan pesananmu.</p>
      )}
      {cod && !p.batal && !p.lunas && (
        <p>
          Siapkan uang pas {rupiah(p.total)} dan bayar ke kurir saat barang
          sampai.
        </p>
      )}
      {!p.lunas && !p.batal && !cod && <CaraBayar p={p} cek={cek} />}
      <LangkahPesanan p={p} />
      <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-xl font-bold">Isi pesanan</h2>
        <TautanInvoice slug={p.slug} />
      </div>
      <IsiPesanan p={p} />
      <p className="mt-8 text-[15px] text-muted-foreground">
        Simpan alamat halaman ini untuk mengecek pesananmu lagi. Jangan
        dibagikan, karena berisi alamat pengirimanmu.
      </p>
      {toko.buatAkun && !masuk && (
        <p className="mt-4">
          Mau lihat semua pesananmu di satu tempat?{" "}
          <Link to="/daftar" className={tautan}>
            Buat akun
          </Link>
        </p>
      )}
      <Link to="/katalog" className={tautan}>
        Belanja lagi
      </Link>
    </div>
  )
}
