import { Menu, ShoppingBag, UserRound } from "lucide-react"
import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useAkun } from "@/core/akun"
import { peringatan } from "@/core/katalog"
import { useKeranjang } from "@/core/keranjang"
import { Pencarian } from "@/templates/etalase/pencarian"
import { toko } from "@/toko.config"

const tautan = [
  ["Semua barang", "/katalog"],
  ...toko.kategori.map((k) => [
    k.nama,
    `/katalog?kategori=${encodeURIComponent(k.nama)}`,
  ]),
]

const ikon =
  "s-fokus relative flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full px-2.5 text-[15px] font-semibold hover:bg-muted lg:px-3"

// Tanpa garis dan tanpa latar sendiri, supaya menyatu dengan warna waktu.
export function Kepala({ bukaKeranjang }: { bukaKeranjang: () => void }) {
  const { jumlah } = useKeranjang()
  const { masuk } = useAkun()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const [param] = useSearchParams()
  const kategori = param.get("kategori")
  const aktif =
    pathname === "/katalog"
      ? kategori
        ? `/katalog?kategori=${encodeURIComponent(kategori)}`
        : "/katalog"
      : null
  const pengumuman = peringatan || toko.pengumuman
  return (
    <>
      <header className="mx-auto w-full max-w-[1360px] px-4 pb-3 md:px-8">
        {pengumuman && (
          <p className="pt-2.5 text-center text-[13px] text-muted-foreground">
            {pengumuman}
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-2 md:grid-cols-[1fr_minmax(0,460px)_1fr]">
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              aria-label="Buka menu"
              onClick={() => setMenu(true)}
              className={`${ikon} -ml-2.5 md:hidden`}
            >
              <Menu className="size-5.5" />
            </button>
            <Link
              to="/"
              aria-label={`${toko.nama}, beranda`}
              className="s-asli s-fokus flex min-h-11 min-w-0 items-center text-[22px] leading-none font-bold sm:whitespace-nowrap md:text-[25px]"
            >
              {toko.nama}
            </Link>
          </div>
          <div className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto">
            <Pencarian />
          </div>
          <div className="col-start-2 row-start-1 flex justify-self-end md:col-start-3">
            <Link to={masuk ? "/akun" : "/masuk"} className={ikon}>
              <UserRound className="size-5.5" />
              <span className="max-lg:sr-only">{masuk ? "Akun" : "Masuk"}</span>
            </Link>
            <button
              type="button"
              onClick={bukaKeranjang}
              className={`${ikon} -mr-2.5 lg:-mr-3`}
            >
              <ShoppingBag className="size-5.5" />
              <span className="max-lg:sr-only">Keranjang</span>
              {jumlah > 0 && (
                <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground tabular-nums max-lg:absolute max-lg:top-0 max-lg:right-0 max-lg:h-5 max-lg:min-w-5">
                  {jumlah}
                </span>
              )}
            </button>
          </div>
        </div>
        <nav aria-label="Kategori" className="hidden flex-wrap gap-x-7 md:flex">
          {tautan.map(([nama, ke]) => (
            <Link
              key={ke}
              to={ke}
              aria-current={ke === aktif ? "page" : undefined}
              className="s-fokus flex min-h-11 items-center text-[15px] font-medium decoration-2 underline-offset-8 hover:underline aria-[current=page]:font-bold aria-[current=page]:underline"
            >
              {nama}
            </Link>
          ))}
        </nav>
      </header>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="text-xl font-bold">Kategori</SheetTitle>
          </SheetHeader>
          <nav aria-label="Kategori" className="flex flex-col px-4">
            {tautan.map(([nama, ke]) => (
              <Link
                key={ke}
                to={ke}
                onClick={() => setMenu(false)}
                aria-current={ke === aktif ? "page" : undefined}
                className="s-fokus border-b py-3.5 text-base font-medium aria-[current=page]:font-bold"
              >
                {nama}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  )
}
