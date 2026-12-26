import { Route } from "react-router"

import { Rangka } from "@/templates/etalase/rangka"
import { BilahOngkir } from "./bilah-ongkir"
import { Beranda } from "./beranda"
import { Detail } from "./detail"
import { Favorit } from "./favorit"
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
        rute={(beli) => (
          <>
            <Route path="/info/:slug" element={<Info />} />
            <Route path="/favorit" element={<Favorit beli={beli} />} />
          </>
        )}
        atasLaci={<BilahOngkir />}
      />
      <TombolWhatsapp />
      <PopupEmail />
    </>
  )
}
