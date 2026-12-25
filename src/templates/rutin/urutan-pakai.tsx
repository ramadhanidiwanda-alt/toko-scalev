import { Moon, Sun } from "lucide-react"

import type { Produk } from "@/core/tipe"
import { toko } from "@/toko.config"
import { kategoriPagi } from "@/toko.skincare"
import { cariCara } from "./cara"

// Posisi barang dalam urutan pemakaian, di bawah pilihan varian.
export function UrutanPakai({ produk }: { produk: Produk }) {
  const cara = cariCara(produk.slug)
  const pagi = cara?.waktu.includes("pagi")
  const malam = cara?.waktu.includes("malam")
  // Tabir surya tidak dipakai malam, jadi tidak ikut di barang khusus malam.
  const langkah = toko.kategori.filter(
    (k) => pagi || !malam || k.nama !== kategoriPagi
  )
  const posisi = langkah.findIndex((k) => k.nama === produk.kategori)
  if (!cara && posisi < 0) return null
  return (
    <section
      aria-labelledby="r-urutan-pakai"
      className="mt-6 rounded-xl bg-muted p-4 text-[15px]"
    >
      <h2 id="r-urutan-pakai" className="text-lg leading-tight font-bold">
        {cara ? "Cara pakai" : "Urutan pakai"}
      </h2>
      {cara && (
        <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 leading-snug">
          {(pagi || malam) && (
            <>
              <dt className="text-muted-foreground">Waktu</dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                {pagi && (
                  <span className="flex items-center gap-1.5">
                    <Sun className="size-4.5 shrink-0" aria-hidden="true" />
                    Pagi
                  </span>
                )}
                {malam && (
                  <span className="flex items-center gap-1.5">
                    <Moon className="size-4.5 shrink-0" aria-hidden="true" />
                    Malam
                  </span>
                )}
              </dd>
            </>
          )}
          <dt className="text-muted-foreground">Takaran</dt>
          <dd className="font-semibold">{cara.takaran}</dd>
        </dl>
      )}
      {posisi >= 0 && (
        <ol aria-label="Urutan langkah" className="mt-3 list-none">
          {langkah.map((k, i) => (
            <li
              key={k.nama}
              aria-current={i === posisi ? "step" : undefined}
              className="flex min-h-8 items-center gap-3 rounded-md px-2.5 py-1 leading-snug aria-[current=step]:bg-primary aria-[current=step]:font-semibold aria-[current=step]:text-primary-foreground"
            >
              <span className="w-4 shrink-0 text-center tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0 break-words">{k.nama}</span>
              {i === posisi && (
                <span className="ml-auto shrink-0 text-sm">Barang ini</span>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
