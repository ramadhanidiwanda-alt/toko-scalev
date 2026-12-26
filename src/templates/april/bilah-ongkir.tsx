import { rupiah } from "@/core/format"
import { useKeranjang } from "@/core/keranjang"
import { demo } from "@/core/scalev"
import { toko } from "@/toko.config"

// Seberapa dekat belanjaan ke gratis ongkir. Di toko asli hanya tampil kalau
// voucherOngkir diisi, karena ongkirnya dihitung Scalev.
export function BilahOngkir() {
  const { baris, subtotal } = useKeranjang()
  const v = toko.voucherOngkir
  const batas = v ? v.minimal : demo ? toko.gratisOngkirMulai : 0
  // Barang digital tidak dikirim, jadi tidak ada ongkirnya.
  if (baris.every((b) => b.produk.digital)) return null
  if (!batas || !Number.isFinite(batas)) return null
  const hadiah = v
    ? `gratis ongkir sampai ${rupiah(v.potongan)}`
    : "gratis ongkir kurir reguler"
  const kurang = batas - subtotal
  return (
    <div className="py-3 text-[13px]">
      <p role="status">
        {kurang > 0 ? (
          <>
            Tambah <strong>{rupiah(kurang)}</strong> lagi untuk {hadiah}.
          </>
        ) : (
          <>Kamu dapat {hadiah}.</>
        )}
      </p>
      <div aria-hidden="true" className="mt-2 h-1 bg-border">
        <div
          className="h-full bg-foreground transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${Math.min(100, (subtotal / batas) * 100)}%` }}
        />
      </div>
    </div>
  )
}
