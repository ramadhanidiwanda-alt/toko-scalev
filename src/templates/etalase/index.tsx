import { Beranda } from "./beranda"
import { Kaki } from "./kaki"
import { Kepala } from "./kepala"
import { Rangka } from "./rangka"

export default function Etalase() {
  return <Rangka Kepala={Kepala} Beranda={Beranda} Kaki={Kaki} />
}
