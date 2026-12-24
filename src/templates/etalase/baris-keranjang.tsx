import { Minus, Plus } from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { rupiah } from "@/core/format"
import { type Baris, ubahJumlah } from "@/core/keranjang"

// Dipakai di laci dan di halaman keranjang.
export function BarisKeranjang({
  baris: b,
  klik,
}: {
  baris: Baris
  klik?: () => void
}) {
  return (
    <li className="flex gap-4 border-b py-4 last:border-0">
      <img
        src={b.produk.gambar[0]}
        alt=""
        style={{ objectPosition: b.produk.posisiGambar }}
        className="h-24 w-20 shrink-0 rounded-lg object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Link
          to={`/produk/${b.produk.slug}`}
          onClick={klik}
          className="leading-snug font-medium hover:text-primary"
        >
          {b.produk.nama}
        </Link>
        {b.produk.varian.length > 1 && (
          <span className="text-sm text-muted-foreground">{b.varian.nama}</span>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center rounded-lg border">
            <Button
              variant="ghost"
              className="size-9"
              aria-label={`Kurangi ${b.produk.nama}`}
              onClick={() => ubahJumlah(b.kunci, -1)}
            >
              <Minus />
            </Button>
            <span className="min-w-6 text-center text-[15px] tabular-nums">
              {b.jumlah}
            </span>
            <Button
              variant="ghost"
              className="size-9"
              aria-label={`Tambah ${b.produk.nama}`}
              disabled={b.jumlah >= (b.varian.sisa ?? Infinity)}
              onClick={() => ubahJumlah(b.kunci, 1)}
            >
              <Plus />
            </Button>
          </div>
          <span className="font-semibold tabular-nums">
            {rupiah(b.jumlah * b.varian.harga)}
          </span>
        </div>
      </div>
    </li>
  )
}
