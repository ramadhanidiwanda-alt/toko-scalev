import type { Beli } from "@/templates/etalase/kartu-produk"
import { deretan } from "@/toko.april"
import { toko } from "@/toko.config"
import { BelanjaGaya } from "./belanja-gaya"
import { DeretanInstagram } from "./deretan-instagram"
import { DeretanProduk } from "./deretan-produk"
import { KotakKategori } from "./kotak-kategori"
import { SlideUtama } from "./slide-utama"
import { VideoLebar } from "./video-lebar"

export function Beranda({ beli }: { beli: Beli }) {
  return (
    <>
      <h1 className="sr-only">{toko.nama}</h1>
      <SlideUtama />
      <div className="a-muncul">
        <KotakKategori />
      </div>
      <VideoLebar />
      {deretan.map((d) => (
        <div key={d.judul} className="a-muncul">
          <DeretanProduk {...d} beli={beli} />
        </div>
      ))}
      <div className="a-muncul">
        <BelanjaGaya beli={beli} />
      </div>
      <div className="a-muncul">
        <DeretanInstagram />
      </div>
    </>
  )
}
