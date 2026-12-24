import { cariProduk } from "@/core/katalog"
import { useTerakhirDilihat } from "@/core/terakhir-dilihat"
import { type Beli, KartuProduk } from "./kartu-produk"

export function TerakhirDilihat({
  slug,
  kecuali = [],
  beli,
}: {
  slug: string
  kecuali?: string[] // sudah tampil di bagian lain halaman
  beli: Beli
}) {
  const produk = useTerakhirDilihat()
    .filter((s) => s !== slug && !kecuali.includes(s))
    .flatMap((s) => cariProduk(s) ?? [])
    .slice(0, 4)
  if (!produk.length) return null
  return (
    <section className="mt-16 md:mt-24">
      <h2 className="mb-5 text-2xl font-bold tracking-tight md:text-[28px]">
        Terakhir dilihat
      </h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5">
        {produk.map((x) => (
          <KartuProduk key={x.slug} produk={x} beli={beli} />
        ))}
      </div>
    </section>
  )
}
