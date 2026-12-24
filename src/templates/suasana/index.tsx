import { Rangka } from "@/templates/etalase/rangka"
import { Beranda } from "./beranda"
import { Kaki } from "./kaki"
import { Kepala } from "./kepala"

export default function Suasana() {
  return <Rangka Kepala={Kepala} Beranda={Beranda} Kaki={Kaki} />
}
