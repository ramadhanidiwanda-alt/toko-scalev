import { Route } from "react-router"

import { Rangka } from "@/templates/etalase/rangka"
import { Beranda } from "./beranda"
import { Detail } from "./detail"
import { Info } from "./info"
import { Kaki } from "./kaki"
import { Katalog } from "./katalog"
import { Kepala } from "./kepala"
import { Keranjang } from "./keranjang"
import { PopupEmail } from "./popup-email"
import { TombolWhatsapp } from "./whatsapp"

export default function April() {
  return (
    <>
      <Rangka
        Kepala={Kepala}
        Beranda={Beranda}
        Kaki={Kaki}
        halaman={{ Katalog, Detail, Keranjang }}
        rute={<Route path="/info/:slug" element={<Info />} />}
      />
      <TombolWhatsapp />
      <PopupEmail />
    </>
  )
}
