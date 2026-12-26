import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"
import { useAkun } from "@/core/akun"
import { useFavorit } from "@/core/favorit"
import { cariProduk, peringatan } from "@/core/katalog"
import { useKeranjang } from "@/core/keranjang"
import { Pencarian } from "@/templates/etalase/pencarian"
import { toko } from "@/toko.config"
import { Logo } from "./logo"
import {
  menuBelanja,
  menuTentang,
  tautanHemat,
  tautanTanya,
  type Tautan,
} from "./menu"

const tombolIkon =
  "a-fokus relative grid size-11 shrink-0 cursor-pointer place-items-center"
const gayaNav =
  "a-fokus flex min-h-11 cursor-pointer items-center gap-1 text-[11.5px] tracking-[0.08em] whitespace-nowrap uppercase hover:underline hover:underline-offset-8"

// Menu turun: terbuka saat disorot, diklik, atau lewat keyboard.
function Turun({ judul, isi }: { judul: string; isi: Tautan[] }) {
  const [buka, setBuka] = useState(false)
  const { key } = useLocation()
  const [kunci, setKunci] = useState(key)
  const wadah = useRef<HTMLDivElement>(null)
  const tombol = useRef<HTMLButtonElement>(null)
  // Supaya klik pertama setelah disorot tidak langsung menutup menunya.
  const dariSorot = useRef(false)

  if (kunci !== key) {
    setKunci(key)
    setBuka(false)
  }

  // Ketuk di luar menu menutupnya (layar sentuh).
  useEffect(() => {
    if (!buka) return
    const cek = (e: PointerEvent) => {
      if (!wadah.current?.contains(e.target as Node)) setBuka(false)
    }
    document.addEventListener("pointerdown", cek)
    return () => document.removeEventListener("pointerdown", cek)
  }, [buka])

  return (
    <div
      ref={wadah}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || buka) return
        dariSorot.current = true
        setBuka(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setBuka(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setBuka(false)
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !buka) return
        setBuka(false)
        tombol.current?.focus()
      }}
    >
      <button
        ref={tombol}
        type="button"
        aria-expanded={buka}
        className={gayaNav}
        onClick={() => {
          setBuka(dariSorot.current || !buka)
          dariSorot.current = false
        }}
      >
        {judul}
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      {buka && (
        <ul className="absolute top-full left-1/2 z-50 min-w-48 -translate-x-1/2 border bg-background py-2">
          {isi.map((t) => (
            <li key={t.ke}>
              <Link
                to={t.ke}
                onClick={() => setBuka(false)}
                className="a-fokus flex min-h-11 items-center px-5 text-xs tracking-[0.06em] whitespace-nowrap uppercase hover:bg-muted"
              >
                {t.nama}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const gayaLaci =
  "a-fokus flex min-h-12 w-full items-center border-b text-sm tracking-[0.08em] uppercase"

// Kelompok yang bisa dibuka tutup di menu HP.
function Lipat({
  judul,
  isi,
  tutup,
}: {
  judul: string
  isi: Tautan[]
  tutup: () => void
}) {
  return (
    <details className="group">
      <summary
        className={`${gayaLaci} cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden`}
      >
        {judul}
        <ChevronDown
          aria-hidden="true"
          className="size-4 group-open:rotate-180"
        />
      </summary>
      {isi.map((t) => (
        <Link
          key={t.ke}
          to={t.ke}
          onClick={tutup}
          className="a-fokus flex min-h-11 items-center border-b pl-4 text-sm"
        >
          {t.nama}
        </Link>
      ))}
    </details>
  )
}

// Angka kecil di pojok ikon. key membuatnya berdenyut tiap kali berubah.
const Angka = ({ n }: { n: number }) => (
  <span
    key={n}
    aria-hidden="true"
    className="a-hati absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-foreground px-1 text-[10px] text-background tabular-nums"
  >
    {n}
  </span>
)

export function Kepala({ bukaKeranjang }: { bukaKeranjang: () => void }) {
  const { jumlah } = useKeranjang()
  const { masuk } = useAkun()
  const favorit = useFavorit().filter((s) => cariProduk(s)).length
  const { key } = useLocation()
  const [kunci, setKunci] = useState(key)
  const [menu, setMenu] = useState(false)
  const [cari, setCari] = useState(false)

  // Setiap pindah halaman, menu dan panel cari ditutup.
  if (kunci !== key) {
    setKunci(key)
    setMenu(false)
    setCari(false)
  }

  const tutupMenu = () => setMenu(false)
  const akun = masuk ? "/akun" : "/masuk"

  return (
    <>
      <p className="flex min-h-[55px] items-center justify-center bg-background px-5 text-center text-[11px] tracking-[0.04em] text-foreground">
        {peringatan || toko.pengumuman}
      </p>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="a-wadah grid min-h-16 grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center min-[480px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[1000px]:gap-x-4">
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              aria-label="Buka menu"
              aria-expanded={menu}
              className={`${tombolIkon} -ml-3 min-[1000px]:hidden`}
              onClick={() => setMenu(true)}
            >
              <Menu
                aria-hidden="true"
                className="size-5.5"
                strokeWidth={1.25}
              />
            </button>
            <Logo className="max-[1000px]:hidden" />
          </div>
          <Logo className="justify-center min-[1000px]:hidden" />
          <nav
            aria-label="Menu utama"
            className="hidden items-center gap-6 min-[1000px]:flex min-[1200px]:gap-10"
          >
            <Turun judul="Belanja" isi={menuBelanja} />
            <Link to={tautanHemat.ke} className={gayaNav}>
              {tautanHemat.nama}
            </Link>
            <Turun judul="Tentang kami" isi={menuTentang} />
            <Link to={tautanTanya.ke} className={gayaNav}>
              {tautanTanya.nama}
            </Link>
          </nav>
          <div className="-mr-2.5 flex items-center justify-self-end">
            <span className="mr-2 hidden items-center gap-1.5 text-[11px] tracking-[0.04em] whitespace-nowrap min-[1000px]:flex">
              {/* Bendera merah putih kecil. Hanya keterangan, mata uangnya satu. */}
              <span
                aria-hidden="true"
                className="h-3 w-[18px] border bg-[linear-gradient(#d11f2f_50%,#fff_50%)]"
              />
              IDR Rp
            </span>
            <Link
              to={akun}
              aria-label={masuk ? "Akun saya" : "Masuk"}
              className={tombolIkon}
            >
              <UserRound
                aria-hidden="true"
                className="size-5.5"
                strokeWidth={1.25}
              />
            </Link>
            <button
              type="button"
              aria-label="Cari barang"
              aria-expanded={cari}
              className={tombolIkon}
              onClick={() => setCari(true)}
            >
              <Search
                aria-hidden="true"
                className="size-5.5"
                strokeWidth={1.25}
              />
            </button>
            {/* Di HP sempit, favorit ada di menu. */}
            <Link
              to="/favorit"
              aria-label={`Favorit, ${favorit} barang`}
              className={`${tombolIkon} max-[479px]:hidden`}
            >
              <Heart
                aria-hidden="true"
                className="size-5.5"
                strokeWidth={1.25}
              />
              {favorit > 0 && <Angka n={favorit} />}
            </Link>
            <button
              type="button"
              aria-label={`Keranjang, ${jumlah} barang`}
              className={tombolIkon}
              onClick={bukaKeranjang}
            >
              <ShoppingBag
                aria-hidden="true"
                className="size-5.5"
                strokeWidth={1.25}
              />
              {jumlah > 0 && <Angka n={jumlah} />}
            </button>
          </div>
        </div>
      </header>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="gap-0 overflow-y-auto motion-reduce:transition-none"
        >
          <div className="flex items-center justify-between py-2 pr-2 pl-5">
            <SheetTitle className="text-sm tracking-[0.08em] uppercase">
              Menu
            </SheetTitle>
            <SheetClose aria-label="Tutup menu" className={tombolIkon}>
              <X aria-hidden="true" className="size-5" strokeWidth={1.25} />
            </SheetClose>
          </div>
          <nav aria-label="Menu" className="flex flex-col px-5 pb-8">
            <Lipat judul="Belanja" isi={menuBelanja} tutup={tutupMenu} />
            <Link to={tautanHemat.ke} onClick={tutupMenu} className={gayaLaci}>
              {tautanHemat.nama}
            </Link>
            <Lipat judul="Tentang kami" isi={menuTentang} tutup={tutupMenu} />
            <Link to={tautanTanya.ke} onClick={tutupMenu} className={gayaLaci}>
              {tautanTanya.nama}
            </Link>
            <Link to="/favorit" onClick={tutupMenu} className={gayaLaci}>
              Favorit{favorit > 0 && ` (${favorit})`}
            </Link>
            <Link to={akun} onClick={tutupMenu} className={gayaLaci}>
              {masuk ? "Akun saya" : "Masuk"}
            </Link>
          </nav>
        </SheetContent>
      </Sheet>

      <Sheet open={cari} onOpenChange={setCari}>
        <SheetContent
          side="top"
          showCloseButton={false}
          className="motion-reduce:transition-none"
        >
          <SheetTitle className="sr-only">Cari barang</SheetTitle>
          <div className="a-wadah flex items-center gap-2 py-3">
            <div className="min-w-0 flex-1">
              <Pencarian />
            </div>
            <SheetClose aria-label="Tutup pencarian" className={tombolIkon}>
              <X aria-hidden="true" className="size-5" strokeWidth={1.25} />
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
