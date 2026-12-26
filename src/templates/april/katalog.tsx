import { SlidersHorizontal, X } from "lucide-react"
import { useState } from "react"
import { Link, useSearchParams } from "react-router"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { rupiah } from "@/core/format"
import { hargaTerendah, semuaProduk } from "@/core/katalog"
import { Saringan, type Ubahan } from "@/templates/etalase/saringan"
import { toko } from "@/toko.config"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { KartuProduk } from "./kartu-produk"

const urutan = {
  terbaru: "Terbaru",
  termurah: "Harga terendah",
  termahal: "Harga tertinggi",
}

// Hanya rupiah bulat yang dipakai, isian lain diabaikan.
const bacaRupiah = (teks: string | null) =>
  teks && /^\d+$/.test(teks) && Number.isSafeInteger(Number(teks))
    ? Number(teks)
    : null

export function Katalog({ beli }: { beli: Beli }) {
  const [param, setParam] = useSearchParams()
  const kategori = param.get("kategori") ?? ""
  const cari = param.get("cari") ?? ""
  const urut = param.get("urut") ?? "terbaru"
  let min = bacaRupiah(param.get("min"))
  let maks = bacaRupiah(param.get("max"))
  if (min !== null && maks !== null && min > maks) [min, maks] = [maks, min]
  const adaStok = param.get("stok") === "ada"
  const [laci, setLaci] = useState(false)

  const ubah = (baru: Ubahan & { urut?: string }) =>
    setParam((p) => {
      for (const [kunci, nilai] of Object.entries(baru)) {
        if (nilai) p.set(kunci, nilai)
        else p.delete(kunci)
      }
      return p
    })
  const hapusSaringan = () => ubah({ kategori: "", min: "", max: "", stok: "" })
  const alamatKategori = (k: string) => {
    const p = new URLSearchParams(param)
    if (k) p.set("kategori", k)
    else p.delete("kategori")
    return { search: p.toString() }
  }

  const q = cari.toLowerCase()
  const hasil = semuaProduk.filter((p) => {
    const harga = hargaTerendah(p)
    return (
      (!kategori || p.kategori === kategori) &&
      (min === null || harga >= min) &&
      (maks === null || harga <= maks) &&
      (!adaStok || p.tersedia) &&
      `${p.nama} ${p.ringkas} ${p.kategori}`.toLowerCase().includes(q)
    )
  })
  if (urut !== "terbaru")
    hasil.sort(
      (a, b) =>
        (hargaTerendah(a) - hargaTerendah(b)) * (urut === "termurah" ? 1 : -1)
    )

  const teksHarga =
    min !== null && maks !== null
      ? `${rupiah(min)} sampai ${rupiah(maks)}`
      : min !== null
        ? `Mulai ${rupiah(min)}`
        : maks !== null
          ? `Sampai ${rupiah(maks)}`
          : ""
  const aktif = [
    { teks: kategori, hapus: { kategori: "" } },
    { teks: teksHarga, hapus: { min: "", max: "" } },
    { teks: adaStok ? "Stok ada" : "", hapus: { stok: "" } },
  ].filter((s) => s.teks)
  const judul = cari ? `Hasil untuk “${cari}”` : kategori || "Semua barang"

  return (
    <div className="a-wadah pb-20">
      <title>{`${judul} · ${toko.nama}`}</title>
      <h1 className="a-judul a-besar pt-10 pb-6 min-[1000px]:pt-16 min-[1000px]:pb-8">
        {judul}
      </h1>
      <nav aria-label="Kategori" className="overflow-x-auto pb-4">
        <ul className="mx-auto flex w-max gap-7 px-1">
          {["", ...toko.kategori.map((k) => k.nama)].map((k) => (
            <li key={k}>
              <Link
                to={alamatKategori(k)}
                aria-current={k === kategori ? "page" : undefined}
                className="a-fokus inline-flex min-h-11 min-w-11 items-center justify-center text-[13px] tracking-[0.04em] whitespace-nowrap underline-offset-8 -outline-offset-2! aria-[current=page]:underline"
              >
                {k || "Semua"}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-y py-1">
        <Sheet open={laci} onOpenChange={setLaci}>
          <SheetTrigger className="a-fokus flex min-h-11 cursor-pointer items-center gap-2 justify-self-start text-[13px]">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Saring{aktif.length > 0 && ` (${aktif.length})`}
          </SheetTrigger>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="gap-0 data-[side=left]:w-[85%]"
          >
            <SheetHeader className="flex-row items-center justify-between border-b px-4 py-2">
              <SheetTitle className="text-[13px] tracking-[0.18em] uppercase">
                Saring
              </SheetTitle>
              <SheetClose
                className="a-fokus grid size-11 cursor-pointer place-items-center"
                aria-label="Tutup"
              >
                <X className="size-5" />
              </SheetClose>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <Saringan nilai={{ kategori, min, maks, adaStok }} ubah={ubah} />
            </div>
            <SheetFooter className="border-t pb-[max(16px,env(safe-area-inset-bottom))]">
              <button
                type="button"
                className="a-tombol"
                onClick={() => setLaci(false)}
              >
                Lihat {hasil.length} barang
              </button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <span className="text-[13px] text-muted-foreground" role="status">
          {hasil.length} barang
        </span>
        <div className="min-w-0 justify-self-end">
          <Select
            items={urutan}
            value={urut}
            onValueChange={(v) =>
              ubah({ urut: v === "terbaru" ? "" : String(v) })
            }
          >
            <SelectTrigger
              aria-label="Urutkan"
              className="max-w-full border-0 px-0 text-[13px] data-[size=default]:h-11"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              align="end"
              alignItemWithTrigger={false}
              className="min-w-44"
            >
              {Object.entries(urutan).map(([v, t]) => (
                <SelectItem key={v} value={v} className="min-h-11 text-[13px]">
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {aktif.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {aktif.map((s) => (
            <button
              key={s.teks}
              type="button"
              className="a-fokus flex min-h-11 max-w-full cursor-pointer items-center gap-2 bg-muted px-3 text-[13px]"
              aria-label={`Hapus saringan ${s.teks}`}
              onClick={() => ubah(s.hapus)}
            >
              {s.teks}
              <X className="size-4 shrink-0" />
            </button>
          ))}
          <button
            type="button"
            className="a-fokus min-h-11 cursor-pointer px-2 text-[13px] underline underline-offset-4"
            onClick={hapusSaringan}
          >
            Hapus semua
          </button>
        </div>
      )}

      {hasil.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 min-[700px]:grid-cols-3 min-[1000px]:grid-cols-4 min-[1000px]:gap-y-12 min-[1400px]:grid-cols-5">
          {hasil.map((p) => (
            <KartuProduk key={p.slug} produk={p} beli={beli} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg">Tidak ada barang yang cocok</p>
          <p className="mt-2 mb-6 text-sm text-muted-foreground">
            {aktif.length
              ? "Coba longgarkan atau hapus saringannya."
              : "Coba kata lain, atau lihat semua barang."}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {aktif.length > 0 && (
              <button
                type="button"
                className="a-tombol"
                onClick={hapusSaringan}
              >
                Hapus saringan
              </button>
            )}
            {(cari || !aktif.length) && (
              <button
                type="button"
                className={`a-tombol ${aktif.length ? "a-tombol-garis" : ""}`}
                onClick={() => setParam({})}
              >
                Lihat semua barang
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
