import { useState } from "react"
import { Link, useParams } from "react-router"

import { Button } from "@/components/ui/button"
import { pesanGalat } from "@/core/akun"
import { rupiah, tanggal } from "@/core/format"
import {
  ambilDaftarLangganan,
  ambilLangganan,
  type Langganan,
  ubahLangganan,
} from "@/core/langganan"
import { useMuat } from "@/core/muat"
import { GalatScalev } from "@/core/scalev"
import { Gagal, Judul } from "./akun-bagian"

const tautan =
  "font-semibold text-primary underline underline-offset-4 inline-flex min-h-11 items-center"

const Status = ({ l }: { l: Langganan }) => (
  <span
    className={`rounded-md px-2.5 py-1 text-sm font-semibold ${l.akanBerhenti ? "bg-sorot text-foreground" : "bg-accent text-accent-foreground"}`}
  >
    {l.akanBerhenti ? "Akan berhenti" : l.status}
  </span>
)

const harga = (l: Langganan) =>
  [rupiah(l.total), l.periode].filter(Boolean).join(" ")

export function DaftarLangganan() {
  const { data, galat, cobaLagi } = useMuat("langganan", ambilDaftarLangganan)
  return (
    <>
      <Judul>Langganan</Judul>
      {galat ? (
        <Gagal galat={galat} ulang={cobaLagi} />
      ) : !data ? (
        <p role="status">Memuat langganan…</p>
      ) : !data.length ? (
        <p>Belum ada langganan.</p>
      ) : (
        <ul className="divide-y border-y">
          {data.map((l) => (
            <li key={l.id} className="relative py-5 hover:bg-muted">
              <Link
                to={`/akun/langganan/${encodeURIComponent(l.id)}`}
                className="font-semibold after:absolute after:inset-0"
              >
                {l.barang[0]?.nama ?? l.nomor}
                {l.barang.length > 1 && ` dan ${l.barang.length - 1} lainnya`}
              </Link>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <Status l={l} />
                <span className="font-bold tabular-nums">{harga(l)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function RincianLangganan() {
  const { id = "" } = useParams()
  const { data: l, galat, cobaLagi } = useMuat(id, () => ambilLangganan(id))
  const [yakin, setYakin] = useState(false)
  const [sibuk, setSibuk] = useState(false)
  const [salah, setSalah] = useState("")

  const ubah = (aksi: "cancel" | "resume") => {
    if (sibuk) return
    setSibuk(true)
    setSalah("")
    ubahLangganan(id, aksi)
      .then(
        () => {
          setYakin(false)
          cobaLagi()
        },
        (g: unknown) => setSalah(pesanGalat(g))
      )
      .finally(() => setSibuk(false))
  }

  const kembali = (
    <Link to="/akun/langganan" className={`mb-2 ${tautan}`}>
      Semua langganan
    </Link>
  )
  if (!l)
    return (
      <>
        {kembali}
        {galat instanceof GalatScalev && galat.status === 404 ? (
          <Judul>Langganan tidak ditemukan</Judul>
        ) : galat ? (
          <Gagal galat={galat} ulang={cobaLagi} />
        ) : (
          <p role="status">Memuat langganan…</p>
        )}
      </>
    )

  const info = [
    ["Harga", harga(l)],
    ["Mulai", l.mulai && tanggal(l.mulai)],
    [
      l.aktif && !l.akanBerhenti ? "Diperpanjang" : "Berlaku sampai",
      l.sampai && tanggal(l.sampai),
    ],
    ["Nomor", l.nomor],
  ].filter(([, isi]) => isi)

  return (
    <>
      {kembali}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {l.barang[0]?.nama ?? "Langganan"}
        </h1>
        <Status l={l} />
      </div>
      {l.tagihan && (
        <div className="mb-8 rounded-xl bg-secondary p-5">
          <p>
            Bayar <strong>{rupiah(l.tagihan.jumlah)}</strong>
            {l.tagihan.batas &&
              ` sebelum ${tanggal(l.tagihan.batas, true)}`}{" "}
            supaya langganan tidak terputus.
          </p>
          <Link
            to={`/akun/pesanan/${encodeURIComponent(l.tagihan.idPesanan)}`}
            className="mt-4 inline-grid h-12 place-items-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/85"
          >
            Lihat tagihan
          </Link>
        </div>
      )}
      <ul className="divide-y border-y">
        {l.barang.map((b) => (
          <li key={b.id} className="py-4">
            <span className="font-medium">{b.nama}</span>
            <span className="block text-sm text-muted-foreground">
              {[`${b.jumlah} buah`, b.pilihan].filter(Boolean).join(", ")}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-6 max-w-[480px] space-y-2">
        {info.map(([nama, isi]) => (
          <div key={nama} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{nama}</dt>
            <dd className="text-right font-medium">{isi}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8">
        {l.akanBerhenti ? (
          <>
            <p className="mb-4">
              Langganan ini berhenti di akhir masa yang sudah dibayar.
            </p>
            <Button
              className="h-12 px-6 text-base font-semibold"
              disabled={sibuk}
              onClick={() => ubah("resume")}
            >
              {sibuk ? "Menyimpan…" : "Lanjutkan langganan"}
            </Button>
          </>
        ) : l.aktif && !yakin ? (
          <Button
            variant="outline"
            className="h-12 px-6 text-base"
            onClick={() => setYakin(true)}
          >
            Berhenti langganan
          </Button>
        ) : l.aktif ? (
          <>
            <p className="mb-4">
              Kamu masih bisa memakainya
              {l.sampai ? ` sampai ${tanggal(l.sampai)}` : ""}. Setelah itu
              tidak ada tagihan lagi.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="destructive"
                className="h-12 px-6 text-base"
                disabled={sibuk}
                onClick={() => ubah("cancel")}
              >
                {sibuk ? "Menyimpan…" : "Ya, berhenti"}
              </Button>
              <Button
                variant="ghost"
                className="h-12 px-4"
                disabled={sibuk}
                onClick={() => setYakin(false)}
              >
                Batal
              </Button>
            </div>
          </>
        ) : null}
        <p
          role="alert"
          className="mt-3 font-medium text-destructive empty:hidden"
        >
          {salah}
        </p>
      </div>
    </>
  )
}
