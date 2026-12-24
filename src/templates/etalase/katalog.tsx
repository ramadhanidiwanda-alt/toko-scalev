import { SlidersHorizontal, X } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"

import { Button } from "@/components/ui/button"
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
import { type Beli, KartuProduk } from "./kartu-produk"
import { Saringan, type Ubahan } from "./saringan"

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
  const saringan = (
    <Saringan nilai={{ kategori, min, maks, adaStok }} ubah={ubah} />
  )

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-7 pb-20 md:px-8 md:pt-10">
      <h1 className="text-3xl font-bold tracking-tight md:text-[40px]">
        {cari ? `Hasil untuk “${cari}”` : kategori || "Semua barang"}
      </h1>
      <div className="mt-5 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-10">
        <aside aria-label="Saringan" className="max-lg:hidden">
          {saringan}
        </aside>
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Sheet open={laci} onOpenChange={setLaci}>
              <SheetTrigger
                render={
                  <Button
                    variant="outline"
                    className="h-11 px-4 text-[15px] lg:hidden"
                  />
                }
              >
                <SlidersHorizontal />
                Saring{aktif.length > 0 && ` (${aktif.length})`}
              </SheetTrigger>
              <SheetContent
                side="bottom"
                showCloseButton={false}
                className="gap-0 text-base data-[side=bottom]:max-h-[85dvh]"
              >
                <SheetHeader className="flex-row items-center justify-between border-b px-4 py-2">
                  <SheetTitle className="text-lg font-semibold">
                    Saring
                  </SheetTitle>
                  <SheetClose
                    render={
                      <Button
                        variant="ghost"
                        className="size-11"
                        aria-label="Tutup"
                      />
                    }
                  >
                    <X className="size-5" />
                  </SheetClose>
                </SheetHeader>
                <div className="min-h-0 overflow-y-auto p-4">{saringan}</div>
                <SheetFooter className="border-t pb-[max(16px,env(safe-area-inset-bottom))]">
                  <Button
                    className="h-12 text-base font-semibold"
                    onClick={() => setLaci(false)}
                  >
                    Lihat {hasil.length} barang
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            <span className="text-[15px] text-muted-foreground" role="status">
              {hasil.length} barang
            </span>
            <div className="ml-auto">
              <Select
                items={urutan}
                value={urut}
                onValueChange={(v) =>
                  ubah({ urut: v === "terbaru" ? "" : String(v) })
                }
              >
                <SelectTrigger
                  aria-label="Urutkan"
                  className="min-w-44 px-3 text-[15px] data-[size=default]:h-11"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {Object.entries(urutan).map(([v, t]) => (
                    <SelectItem
                      key={v}
                      value={v}
                      className="min-h-11 py-2 text-[15px]"
                    >
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {aktif.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {aktif.map((s) => (
                <Button
                  key={s.teks}
                  variant="secondary"
                  className="h-auto min-h-11 max-w-full gap-2 px-3 whitespace-normal"
                  aria-label={`Hapus saringan ${s.teks}`}
                  onClick={() => ubah(s.hapus)}
                >
                  {s.teks}
                  <X />
                </Button>
              ))}
              <Button
                variant="link"
                className="h-11 px-2"
                onClick={hapusSaringan}
              >
                Hapus semua
              </Button>
            </div>
          )}
          {hasil.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-10 xl:grid-cols-4">
              {hasil.map((p) => (
                <KartuProduk key={p.slug} produk={p} beli={beli} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-muted p-8">
              <p className="text-lg font-semibold">
                Tidak ada barang yang cocok
              </p>
              <p className="mt-1 mb-5">
                {aktif.length
                  ? "Coba longgarkan atau hapus saringannya."
                  : "Coba kata lain, atau lihat semua barang."}
              </p>
              <div className="flex flex-wrap gap-2">
                {aktif.length > 0 && (
                  <Button className="h-11 px-5" onClick={hapusSaringan}>
                    Hapus saringan
                  </Button>
                )}
                {(cari || !aktif.length) && (
                  <Button
                    variant={aktif.length ? "outline" : "default"}
                    className="h-11 px-5"
                    onClick={() => setParam({})}
                  >
                    Lihat semua barang
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
