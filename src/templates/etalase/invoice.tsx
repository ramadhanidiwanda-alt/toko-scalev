import { Link, useParams } from "react-router"

import { Button } from "@/components/ui/button"
import { pesanGalat } from "@/core/akun"
import { rupiah, tanggal } from "@/core/format"
import { useMuat } from "@/core/muat"
import { ambilPesanan, labelMetode, type Pesanan } from "@/core/pesanan"
import { demo, GalatScalev } from "@/core/scalev"
import { toko } from "@/toko.config"

const tautan =
  "inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"

// Saat dicetak, hanya <main> yang tersisa. Pengumuman, kepala, kaki, dan laci
// (yang menempel langsung di body) disembunyikan. Margin halaman nol supaya
// browser tidak ikut mencetak alamat pesanan, yang bersifat rahasia.
const gayaCetak = `
@page { size: A4; margin: 0; }
@media print {
  body > :not(#root), div:has(> main) > :not(main) { display: none !important; }
  div:has(> main) { display: block; min-height: 0; }
  html, body { background: #fff; }
  .lembar { padding: 16mm !important; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .lembar, .lembar * { color: #000 !important; background: #fff !important; }
  .lembar tr, .lembar .utuh { break-inside: avoid; }
}`

function statusBayar(p: Pesanan): [string, string] {
  const dibayar = p.dibayar ? `Dibayar ${tanggal(p.dibayar, true)} WIB` : ""
  if (p.batal) return [p.status, dibayar]
  if (p.lunas) return ["Lunas", dibayar]
  if (p.metode === "cod") return ["Belum dibayar", "Bayar saat barang sampai"]
  return [
    "Belum dibayar",
    p.batasBayar ? `Bayar sebelum ${tanggal(p.batasBayar, true)} WIB` : "",
  ]
}

const nilaiBiaya = (nama: string, n: number) =>
  nama === "Ongkir" && !n ? "Gratis" : n < 0 ? `-${rupiah(-n)}` : rupiah(n)

function Lembar({ p }: { p: Pesanan }) {
  const [status, keterangan] = statusBayar(p)
  return (
    <article className="lembar rounded-xl border bg-white p-4 text-[15px] text-black sm:p-8 print:rounded-none print:border-0 print:p-0">
      {demo && (
        <p className="mb-6 border border-black px-3 py-2 font-semibold">
          CONTOH. Invoice ini dari mode demo, bukan bukti transaksi.
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="font-semibold">{p.namaToko || toko.nama}</p>
          <h1 className="text-3xl font-bold tracking-tight">Invoice</h1>
        </div>
        <div className="min-w-0 sm:text-right">
          <p className="text-xl font-bold">{status}</p>
          {keterangan && <p>{keterangan}</p>}
        </div>
      </div>

      <dl className="mt-6 grid gap-x-8 gap-y-4 border-t pt-5 wrap-anywhere sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Nomor pesanan</dt>
          <dd>{p.nomor}</dd>
        </div>
        {p.dibuat && (
          <div>
            <dt className="font-semibold">Tanggal pesanan</dt>
            <dd>{tanggal(p.dibuat)}</dd>
          </div>
        )}
        {(p.penerima || p.email) && (
          <div>
            <dt className="font-semibold">Pembeli</dt>
            {p.penerima && <dd>{p.penerima}</dd>}
            {p.email && <dd>{p.email}</dd>}
          </div>
        )}
        <div>
          <dt className="font-semibold">Metode pembayaran</dt>
          <dd>{labelMetode(p.metode)}</dd>
        </div>
        {(p.kurir || p.resi) && (
          <div>
            <dt className="font-semibold">Pengiriman</dt>
            {p.kurir && <dd>{p.kurir}</dd>}
            {p.resi && <dd>Nomor resi: {p.resi}</dd>}
          </div>
        )}
      </dl>

      <table className="mt-8 w-full border-collapse tabular-nums">
        <thead>
          <tr className="border-b border-black text-left align-bottom">
            <th className="py-2 pr-3">Barang</th>
            <th className="px-2 py-2 text-right">Jumlah</th>
            <th className="hidden px-2 py-2 text-right sm:table-cell">
              Harga satuan
            </th>
            <th className="py-2 pl-2 text-right">Jumlah harga</th>
          </tr>
        </thead>
        <tbody>
          {p.barang.map((b, i) => (
            <tr key={i} className="border-b align-top">
              <td className="py-3 pr-3 wrap-anywhere">
                <span className="font-medium">{b.nama}</span>
                {b.pilihan && <span className="block">{b.pilihan}</span>}
                {/* Di layar sempit, harga satuan pindah ke bawah nama. */}
                <span className="block sm:hidden">@ {rupiah(b.harga)}</span>
              </td>
              <td className="px-2 py-3 text-right">{b.jumlah}</td>
              <td className="hidden px-2 py-3 text-right sm:table-cell">
                {rupiah(b.harga)}
              </td>
              <td className="py-3 pl-2 text-right">
                {rupiah(b.jumlah * b.harga)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="utuh mt-5 ml-auto max-w-xs space-y-2 tabular-nums">
        {p.biaya.map(([nama, n]) => (
          <div key={nama} className="flex justify-between gap-4">
            <dt>{nama}</dt>
            <dd>{nilaiBiaya(nama, n)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-black pt-2 text-lg font-bold">
          <dt>Total</dt>
          <dd>{rupiah(p.total)}</dd>
        </div>
      </dl>
    </article>
  )
}

export function HalamanInvoice() {
  const { slug = "" } = useParams()
  const { data: p, galat, cobaLagi } = useMuat(slug, () => ambilPesanan(slug))

  if (!p) {
    const hilang = galat instanceof GalatScalev && galat.status === 404
    return (
      <div className="mx-auto max-w-[800px] px-4 py-20 md:px-8">
        <title>{`Invoice · ${toko.nama}`}</title>
        {!galat ? (
          <p role="status">Memuat invoice…</p>
        ) : (
          <div role="alert">
            <h1 className="text-3xl font-bold">
              {hilang ? "Invoice tidak ditemukan" : "Invoice belum bisa dibuka"}
            </h1>
            <p className="mt-2 mb-6">
              {pesanGalat(galat, {
                404: "Pesanan ini tidak ditemukan. Cek lagi alamat halamannya.",
              })}
            </p>
            {hilang ? (
              <Link to="/katalog" className={tautan}>
                Lihat semua barang
              </Link>
            ) : (
              <Button className="h-12 px-6 font-semibold" onClick={cobaLagi}>
                Coba lagi
              </Button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[800px] px-4 pt-6 pb-20 md:px-8 md:pt-10 print:max-w-none print:p-0">
      <title>{`Invoice ${p.nomor} · ${toko.nama}`}</title>
      <style>{gayaCetak}</style>
      <div className="mb-6 print:hidden">
        <Link to={`/pesanan/${encodeURIComponent(slug)}`} className={tautan}>
          Kembali ke pesanan
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button
            className="h-12 px-6 text-base font-semibold"
            onClick={() => window.print()}
          >
            Unduh PDF
          </Button>
          <p className="text-[15px] text-muted-foreground">
            Di jendela cetak, pilih "Simpan sebagai PDF".
          </p>
        </div>
      </div>
      <Lembar p={p} />
    </div>
  )
}
