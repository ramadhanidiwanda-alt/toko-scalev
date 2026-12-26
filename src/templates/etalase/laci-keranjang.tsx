import { X } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { rupiah } from "@/core/format"
import { useKeranjang } from "@/core/keranjang"
import { BarisKeranjang } from "./baris-keranjang"
import { InfoOngkir } from "./voucher"

export function LaciKeranjang({
  buka,
  setBuka,
  atas,
}: {
  buka: boolean
  setBuka: (b: boolean) => void
  atas?: ReactNode // tambahan dari template, tampil di atas daftar barang
}) {
  const { baris, jumlah, subtotal } = useKeranjang()
  const tutup = () => setBuka(false)
  return (
    <Sheet open={buka} onOpenChange={setBuka}>
      <SheetContent
        showCloseButton={false}
        className="gap-0 text-base data-[side=right]:w-full data-[side=right]:sm:max-w-[430px]"
      >
        <SheetHeader className="flex-row items-center justify-between px-5 py-3">
          <SheetTitle className="text-xl font-bold">
            Keranjang{jumlah > 0 && ` (${jumlah})`}
          </SheetTitle>
          <SheetClose
            render={
              <Button
                variant="ghost"
                className="size-11"
                aria-label="Tutup keranjang"
              />
            }
          >
            <X className="size-5" />
          </SheetClose>
        </SheetHeader>
        {baris.length === 0 ? (
          <div className="border-t px-5 py-8">
            <p className="text-lg font-semibold">Keranjang masih kosong</p>
            <p className="mt-1 mb-5 text-muted-foreground">
              Barang yang kamu pilih akan muncul di sini.
            </p>
            <Link
              to="/katalog"
              onClick={tutup}
              className="font-semibold text-primary underline underline-offset-4"
            >
              Lihat semua barang
            </Link>
          </div>
        ) : (
          <>
            {atas && <div className="border-t px-5 empty:hidden">{atas}</div>}
            <ul className="flex-1 overflow-y-auto border-t px-5">
              {baris.map((b) => (
                <BarisKeranjang key={b.kunci} baris={b} klik={tutup} />
              ))}
            </ul>
            <SheetFooter className="border-t px-5 py-4">
              <p className="flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span className="tabular-nums">{rupiah(subtotal)}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                {atas ? (
                  "Ongkir dihitung saat checkout."
                ) : (
                  <InfoOngkir subtotal={subtotal} />
                )}
              </p>
              <Link
                to="/checkout"
                onClick={tutup}
                className="mt-2 grid h-13 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/85"
              >
                Checkout
              </Link>
              <Link
                to="/keranjang"
                onClick={tutup}
                className="grid h-11 place-items-center font-semibold text-primary underline underline-offset-4"
              >
                Lihat keranjang
              </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
