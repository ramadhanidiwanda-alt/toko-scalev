import type { Produk } from "@/core/tipe"
import { foto } from "@/demo/foto"
import { produkMebel } from "@/demo/produk"
import { produkFashion } from "@/demo/produk-fashion"
import { produkSkincare } from "@/demo/produk-skincare"

// Foto untuk barang contoh di Scalev, yaitu yang slug-nya berakhiran "-contoh".
// Barang asli tidak tersentuh dan selalu memakai fotonya sendiri dari Scalev.
// Isi: foto dan bagian foto yang ditonjolkan.
const pasangan: Record<string, [string, string]> = {
  "sofa-sudut-krem": [foto.ruangPutih, "18% 50%"],
  "sofa-bed-lipat": [foto.mejaTamu, "12% 50%"],
  "puf-bulat": [foto.sofaHijau, "8% 100%"],
  "kursi-makan-kayu": [foto.ruangTamu, "66% 50%"],
  "kursi-kerja-jaring": [foto.kamar, "58% 100%"],
  "bangku-panjang": [foto.ruangTamu, "0% 50%"],
  "meja-makan-empat-kursi": [foto.kamar, "42% 100%"],
  "meja-samping-bulat": [foto.sofaPutih, "100% 100%"],
  "meja-tv-rendah": [foto.ruangTamu, "36% 50%"],
  "meja-rias": [foto.kamarKerja, "78% 50%"],
  "rak-buku-lima-susun": [foto.kamarKerja, "44% 0%"],
  "rak-sepatu": [foto.kamarKerja, "30% 50%"],
  "rak-dinding": [foto.kamarKerja, "54% 0%"],
  "lemari-pakaian-dua-pintu": [foto.kamar, "100% 50%"],
  "lemari-laci-empat": [foto.kamar, "88% 50%"],
  "lemari-pajangan-kaca": [foto.kamar, "76% 50%"],
  "nakas-satu-laci": [foto.ranjangBesi, "56% 50%"],
  "dipan-kayu-queen": [foto.ranjangBesi, "36% 50%"],
  "cermin-berdiri": [foto.kamar, "46% 50%"],
  "bantal-hias-polos": [foto.sofaHijau, "78% 0%"],
  "karpet-anyam": [foto.nampan, "50% 100%"],
  "jam-dinding-kayu": [foto.jam, "36% 50%"],
  "lampu-lantai": [foto.kamar, "24% 50%"],
}

export function pakaiFotoContoh(p: Produk): Produk {
  if (!p.slug.endsWith("-contoh")) return p
  const nama = p.slug.slice(0, -"-contoh".length)
  const kembar = [...produkMebel, ...produkSkincare, ...produkFashion].find(
    (x) => x.slug === nama
  )
  const pilihan = pasangan[nama]
  if (!kembar && !pilihan) return p
  return {
    ...p,
    gambar: kembar?.gambar ?? [pilihan[0]],
    posisiGambar: kembar ? kembar.posisiGambar : pilihan[1],
    varian: p.varian.map((v) => ({ ...v, gambar: undefined })),
  }
}
