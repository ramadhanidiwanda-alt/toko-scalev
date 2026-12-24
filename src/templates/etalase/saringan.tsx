import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { rupiah } from "@/core/format"
import { hargaTerendah, semuaProduk } from "@/core/katalog"
import { toko } from "@/toko.config"

export type NilaiSaringan = {
  kategori: string
  min: number | null
  maks: number | null
  adaStok: boolean
}

// Nama kunci sama dengan yang tampil di alamat halaman.
export type Ubahan = Partial<
  Record<"kategori" | "min" | "max" | "stok", string>
>

// Batas pilihan cepat diambil dari sebaran harga barang, lalu dibulatkan.
function rentangCepat() {
  const harga = semuaProduk.map(hargaTerendah).sort((a, b) => a - b)
  const batas = [1, 2].map((n) =>
    Number((harga[Math.floor((harga.length * n) / 3)] ?? 0).toPrecision(2))
  )
  const [bawah, atas] = batas
  if (!bawah || bawah >= atas) return []
  return [
    { teks: `Sampai ${rupiah(bawah)}`, min: null, maks: bawah },
    { teks: `${rupiah(bawah)} – ${rupiah(atas)}`, min: bawah, maks: atas },
    { teks: `Mulai ${rupiah(atas)}`, min: atas, maks: null },
  ]
}

const teksAngka = (n: number | null) => (n === null ? "" : String(n))

export function Saringan({
  nilai,
  ubah,
}: {
  nilai: NilaiSaringan
  ubah: (baru: Ubahan) => void
}) {
  const id = useId()
  const min = teksAngka(nilai.min)
  const maks = teksAngka(nilai.maks)
  const [isian, setIsian] = useState({ min, maks, dari: `${min}-${maks}` })
  // Isian ikut berubah kalau harga di alamat halaman berubah.
  if (isian.dari !== `${min}-${maks}`)
    setIsian({ min, maks, dari: `${min}-${maks}` })

  const terapkan = () => {
    let a = isian.min
    let b = isian.maks
    // Kalau terbalik, tukar supaya tetap masuk akal.
    if (a && b && Number(a) > Number(b)) [a, b] = [b, a]
    if (a !== min || b !== maks) ubah({ min: a, max: b })
    setIsian({ ...isian, min: a, maks: b })
  }

  const rentang = rentangCepat()

  return (
    <div className="space-y-7">
      <div role="group" aria-labelledby={`${id}-kategori`}>
        <h2 id={`${id}-kategori`} className="mb-2 text-[15px] font-semibold">
          Kategori
        </h2>
        <div className="flex flex-col gap-1">
          {["", ...toko.kategori.map((k) => k.nama)].map((k) => (
            <Button
              key={k}
              variant="ghost"
              aria-pressed={k === nilai.kategori}
              className="h-auto min-h-11 justify-start px-3 text-left text-[15px] whitespace-normal aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-primary"
              onClick={() => ubah({ kategori: k })}
            >
              {k || "Semua"}
            </Button>
          ))}
        </div>
      </div>

      <div role="group" aria-labelledby={`${id}-harga`}>
        <h2 id={`${id}-harga`} className="mb-2 text-[15px] font-semibold">
          Harga
        </h2>
        <form
          noValidate
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            terapkan()
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) terapkan()
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["min", "Terendah (Rp)"],
                ["maks", "Tertinggi (Rp)"],
              ] as const
            ).map(([kunci, label]) => (
              <div key={kunci} className="min-w-0">
                <Label htmlFor={`${id}-${kunci}`} className="mb-1.5">
                  {label}
                </Label>
                <Input
                  id={`${id}-${kunci}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  className="h-11"
                  value={isian[kunci]}
                  onChange={(e) =>
                    setIsian({ ...isian, [kunci]: e.target.value })
                  }
                />
              </div>
            ))}
          </div>
          <Button type="submit" variant="outline" className="h-11 w-full">
            Terapkan harga
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {rentang.map((r) => {
            const aktif = r.min === nilai.min && r.maks === nilai.maks
            return (
              <Button
                key={r.teks}
                variant="secondary"
                aria-pressed={aktif}
                className="h-auto min-h-11 px-3 whitespace-normal aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                onClick={() =>
                  ubah({
                    min: aktif ? "" : teksAngka(r.min),
                    max: aktif ? "" : teksAngka(r.maks),
                  })
                }
              >
                {r.teks}
              </Button>
            )
          })}
        </div>
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={nilai.adaStok}
          onChange={(e) => ubah({ stok: e.target.checked ? "ada" : "" })}
        />
        Hanya yang stoknya ada
      </label>
    </div>
  )
}
