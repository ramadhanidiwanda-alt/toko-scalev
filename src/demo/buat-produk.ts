import type { Produk, StatusStok, Varian } from "@/core/tipe"

// Pembantu untuk menulis produk contoh dengan singkat.
type Pilihan = {
  opsi?: string[]
  harga: number
  berat: number
  sisa?: number
}

const status = (sisa: number): StatusStok =>
  sisa === 0 ? "out_of_stock" : sisa <= 5 ? "low_stock" : "in_stock"

function varian(sku: string, pilihan: Pilihan[]): Varian[] {
  return pilihan.map(({ opsi = [], harga, berat, sisa = 24 }, i) => ({
    id: `${sku}-${i + 1}`,
    nama: opsi.join(", ") || "Standar",
    opsi,
    harga,
    berat,
    sku: `${sku}-${i + 1}`,
    sisa,
    stok: status(sisa),
  }))
}

type Bahan = Omit<
  Produk,
  "varian" | "tersedia" | "namaOpsi" | "jalurKategori"
> & { namaOpsi?: string[]; sku: string; pilihan: Pilihan[]; induk?: string }

// induk: kelompok besar di atas kategori.
export function produk({
  sku,
  pilihan,
  namaOpsi = [],
  induk = "Rumah",
  ...p
}: Bahan): Produk {
  const v = varian(sku, pilihan)
  return {
    ...p,
    namaOpsi,
    jalurKategori: `${induk} > ${p.kategori}`,
    varian: v,
    tersedia: v.some((x) => x.stok !== "out_of_stock"),
  }
}
