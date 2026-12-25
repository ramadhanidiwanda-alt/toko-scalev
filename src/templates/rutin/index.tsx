import { Rangka } from "@/templates/etalase/rangka"
import { Beranda } from "./beranda"
import { Kaki } from "./kaki"
import { Kepala } from "./kepala"
import { UrutanPakai } from "./urutan-pakai"

export default function Rutin() {
  return (
    <Rangka
      Kepala={Kepala}
      Beranda={Beranda}
      Kaki={Kaki}
      sisipan={(produk) => <UrutanPakai produk={produk} />}
    />
  )
}
