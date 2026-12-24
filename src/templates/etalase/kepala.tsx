import { Menu, ShoppingBag, UserRound } from "lucide-react"
import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useAkun } from "@/core/akun"
import { peringatan } from "@/core/katalog"
import { useKeranjang } from "@/core/keranjang"
import { toko } from "@/toko.config"
import { Logo } from "./logo"
import { Pencarian } from "./pencarian"

const tautan = [
  ["Semua barang", "/katalog"],
  ...toko.kategori.map((k) => [
    k.nama,
    `/katalog?kategori=${encodeURIComponent(k.nama)}`,
  ]),
]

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
  return (
    <>
      <p className="bg-foreground px-2 py-2 text-center text-xs text-background md:px-4 md:text-[13px]">
        {peringatan || toko.pengumuman}
      </p>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto grid max-w-[1360px] grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[1fr_minmax(0,560px)_1fr] md:px-8">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              className="-ml-2.5 size-11 md:hidden"
              aria-label="Buka menu"
              onClick={() => setMenu(true)}
            >
              <Menu className="size-5.5" />
            </Button>
            <Link
              to="/"
              aria-label={`${toko.nama}, beranda`}
              className="flex min-h-11 items-center"
            >
              <Logo />
            </Link>
          </div>
          <div className="col-span-3 row-start-2 md:col-span-1 md:row-start-auto">
            <Pencarian />
          </div>
          <div className="col-start-3 row-start-1 flex justify-self-end">
            <Link
              to={masuk ? "/akun" : "/masuk"}
              className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2.5 text-[15px] font-semibold hover:bg-muted md:px-3"
            >
              <UserRound className="size-5.5" />
              <span className="max-lg:sr-only">{masuk ? "Akun" : "Masuk"}</span>
            </Link>
            <Button
              variant="ghost"
              className="relative h-11 gap-2 px-2.5 text-[15px] font-semibold md:px-3"
              onClick={bukaKeranjang}
            >
              <ShoppingBag className="size-5.5" />
              <span className="max-lg:sr-only">Keranjang</span>
              {jumlah > 0 && (
                <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-sorot px-1.5 text-xs font-bold text-foreground tabular-nums max-lg:absolute max-lg:top-0 max-lg:right-0 max-lg:h-5 max-lg:min-w-5">
                  {jumlah}
                </span>
              )}
            </Button>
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
              className="flex min-h-11 items-center border-b-2 border-transparent pb-1 text-[15px] font-medium hover:border-primary hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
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
          <nav className="flex flex-col px-4">
            {tautan.map(([nama, ke]) => (
              <Link
                key={ke}
                to={ke}
                onClick={() => setMenu(false)}
                aria-current={ke === aktif ? "page" : undefined}
                className="border-b py-3.5 text-base font-medium aria-[current=page]:text-primary"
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
