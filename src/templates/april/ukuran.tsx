import type { Produk, Varian } from "@/core/tipe"

// Kotak pilihan untuk tiap opsi (ukuran, warna, dan seterusnya).
export function PilihanUkuran({
  produk: p,
  varian,
  ganti,
}: {
  produk: Produk
  varian: Varian
  ganti: (v: Varian) => void
}) {
  // Varian yang didapat kalau satu opsi diganti dan opsi lain tetap.
  const jikaDipilih = (i: number, nilai: string) =>
    p.varian.find((v) =>
      v.opsi.every((o, j) => o === (j === i ? nilai : varian.opsi[j]))
    )

  return p.namaOpsi.map((nama, i) => (
    <div key={nama} className="mt-6" role="group" aria-label={nama}>
      <p className="mb-2.5 text-[13px] tracking-[0.04em]">
        {nama}: {varian.opsi[i]}
      </p>
      <div className="flex flex-wrap gap-2">
        {[...new Set(p.varian.map((v) => v.opsi[i]))].map((nilai) => {
          const v = jikaDipilih(i, nilai)
          const habis = !v || v.stok === "out_of_stock"
          return (
            <button
              key={nilai}
              type="button"
              disabled={!v}
              aria-pressed={nilai === varian.opsi[i]}
              onClick={() => v && ganti(v)}
              className={`a-fokus h-12 min-w-12 cursor-pointer border border-input px-3 text-[13px] disabled:cursor-not-allowed disabled:opacity-45 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background ${habis ? "line-through" : ""}`}
            >
              {nilai}
              {habis && <span className="sr-only"> (habis)</span>}
            </button>
          )
        })}
      </div>
    </div>
  ))
}
