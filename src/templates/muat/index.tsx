import { Rangka } from "@/templates/etalase/rangka"
import { Beranda } from "./beranda"
import { Kaki } from "./kaki"
import { Kepala } from "./kepala"
import { Skala } from "./skala"

export default function Muat() {
  return (
    <Rangka
      Kepala={Kepala}
      Beranda={Beranda}
      Kaki={Kaki}
      sisipan={(produk, varian) => <Skala produk={produk} varian={varian} />}
    />
  )
}
