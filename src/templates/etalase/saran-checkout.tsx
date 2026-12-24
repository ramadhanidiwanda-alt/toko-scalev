import { useState } from "react"

import { Button } from "@/components/ui/button"
import { rupiah } from "@/core/format"
import { useRincian } from "@/core/katalog"
import { tambah } from "@/core/keranjang"
import { type Saran, saranCheckout } from "@/core/saran"
import type { Produk } from "@/core/tipe"
import { toko } from "@/toko.config"

type Props = { saran: Saran; selesai: (nama: string) => void }

// Varian dimuat dulu, supaya harga dan stoknya benar.
function BarisSaran(props: Props) {
  const { produk, keadaan } = useRincian(props.saran.produk.slug)
  if (!produk || keadaan !== "ada") return null
  return <IsiSaran {...props} saran={{ ...props.saran, produk }} />
}

function IsiSaran({ saran: { produk: p, seringDilihat }, selesai }: Props) {
  const ada = p.varian.filter((v) => v.stok !== "out_of_stock")
  const [id, setId] = useState(ada[0]?.id)
  const varian = ada.find((v) => v.id === id)
  if (!varian) return null
  return (
    <li className="flex items-center gap-3.5 py-4">
      <img
        src={p.gambar[0]}
        alt=""
        style={{ objectPosition: p.posisiGambar }}
        className="size-18 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-medium">{p.nama}</p>
        {seringDilihat && (
          <p className="text-sm text-muted-foreground">Sering kamu lihat</p>
        )}
        {ada.length > 1 && (
          <select
            aria-label={`Pilihan ${p.nama}`}
            value={id}
            onChange={(e) => setId(e.target.value)}
            className="mt-1.5 h-11 max-w-full rounded-lg border border-input bg-background px-2 text-[15px]"
          >
            {ada.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nama}
              </option>
            ))}
          </select>
        )}
        <p className="mt-1 font-bold tabular-nums">{rupiah(varian.harga)}</p>
      </div>
      <Button
        variant="outline"
        className="h-11 px-4 font-semibold"
        aria-label={`Tambah ${p.nama}`}
        onClick={() => {
          tambah(p, varian)
          selesai(p.nama)
        }}
      >
        Tambah
      </Button>
    </li>
  )
}

export function SaranCheckout({ keranjang }: { keranjang: Produk[] }) {
  const [pesan, setPesan] = useState("")
  const daftar = saranCheckout(keranjang, toko.saranCheckout.jumlah)
  if (!toko.saranCheckout.tampil || !daftar.length) return null
  return (
    <section className="mt-9" aria-labelledby="judul-saran">
      <h2 id="judul-saran" className="mb-1 text-xl font-bold">
        {toko.saranCheckout.judul}
      </h2>
      <ul className="divide-y">
        {daftar.map((s) => (
          <BarisSaran
            key={s.produk.slug}
            saran={s}
            selesai={(nama) => setPesan(`${nama} masuk ke pesanan.`)}
          />
        ))}
      </ul>
      <p role="status" className="text-[15px] empty:hidden">
        {pesan}
      </p>
    </section>
  )
}
