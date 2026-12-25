import { caraPakai } from "@/toko.skincare"

// Barang contoh di Scalev memakai akhiran "-contoh".
export function cariCara(slug: string) {
  const kunci = [slug, slug.replace(/-contoh$/, "")].find((s) =>
    Object.hasOwn(caraPakai, s)
  )
  return kunci === undefined ? undefined : caraPakai[kunci]
}
