import type { Beli } from "@/templates/etalase/kartu-produk"
import { deretan } from "@/toko.april"
import { toko } from "@/toko.config"
import { BelanjaGaya } from "./belanja-gaya"
import { DeretanInstagram } from "./deretan-instagram"
import { DeretanProduk } from "./deretan-produk"
import { KotakKategori } from "./kotak-kategori"
import { SlideUtama } from "./slide-utama"
import { VideoLebar } from "./video-lebar"

// Beranda ini tidak punya tombol "tambah ke keranjang", jadi beli tidak dipakai.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Beranda(_: { beli: Beli }) {
  return (
    <>
      <h1 className="sr-only">{toko.nama}</h1>
      <SlideUtama />
      <KotakKategori />
      <VideoLebar />
      {deretan.map((d) => (
        <DeretanProduk key={d.judul} {...d} />
      ))}
      <BelanjaGaya />
      <DeretanInstagram />
    </>
  )
}
