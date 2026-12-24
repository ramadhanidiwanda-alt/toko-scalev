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
  "relative flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 text-[15px] font-semibold hover:bg-foreground/10 md:px-3"

export function Kepala({ bukaKeranjang }: { bukaKeranjang: () => void }) {
  const { jumlah } = useKeranjang()
  const { masuk } = useAkun()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const [param] = useSearchParams()
  const kategori = param.get("kategori")
  const aktif =
    pathname !== "/katalog"
      ? null
      : kategori
        ? `/katalog?kategori=${encodeURIComponent(kategori)}`
        : "/katalog"
  return (
    <>
      <p className="bg-foreground px-2 py-2 text-center text-xs text-background md:px-4 md:text-[13px]">
        {peringatan || toko.pengumuman}
      </p>
      <header className="sticky top-0 z-40 bg-sorot text-foreground">
        <div className="mx-auto grid max-w-[1360px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-2.5 md:grid-cols-[1fr_minmax(0,560px)_1fr] md:px-8">
          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              className={`${ikon} -ml-2.5 shrink-0 md:hidden`}
              aria-label="Buka menu"
              onClick={() => setMenu(true)}
            >
              <Menu className="size-5.5" />
            </button>
            <Link
              to="/"
              aria-label={`${toko.nama}, beranda`}
              className="m-judul flex min-h-11 min-w-0 items-center text-[21px] leading-none font-bold tracking-tight sm:whitespace-nowrap md:text-2xl"
            >
              {toko.nama}
            </Link>
          </div>
          <div className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto [&_input]:bg-white">
            <Pencarian />
          </div>
          <div className="col-start-2 row-start-1 flex justify-self-end md:col-start-3">
            <Link to={masuk ? "/akun" : "/masuk"} className={ikon}>
              <UserRound className="size-5.5" />
              <span className="max-lg:sr-only">{masuk ? "Akun" : "Masuk"}</span>
            </Link>
            <button type="button" className={ikon} onClick={bukaKeranjang}>
              <ShoppingBag className="size-5.5" />
              <span className="max-lg:sr-only">Keranjang</span>
              {jumlah > 0 && (
                <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-foreground px-1.5 text-xs font-bold text-background tabular-nums max-lg:absolute max-lg:top-0 max-lg:right-0 max-lg:h-5 max-lg:min-w-5">
                  {jumlah}
                </span>
              )}
            </button>
          </div>
        </div>
        <nav
          aria-label="Kategori"
          className="mx-auto hidden max-w-[1360px] gap-7 px-8 md:flex"
        >
          {tautan.map(([nama, ke]) => (
            <Link
              key={ke}
              to={ke}
              aria-current={ke === aktif ? "page" : undefined}
              className="flex min-h-11 items-center border-b-3 border-transparent text-[15px] font-medium hover:border-foreground aria-[current=page]:border-foreground aria-[current=page]:font-semibold"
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
                className="border-b py-3.5 text-base font-medium aria-[current=page]:font-bold"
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
