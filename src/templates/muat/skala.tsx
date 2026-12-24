import { useNavigate } from "react-router"

import type { Produk, Varian } from "@/core/tipe"
import { ukuranProduk } from "@/ukuran.config"
import { pilihanUkuran, taruh } from "./denah"
import { TampakDepan, TINTA, warnaBarang } from "./gambar"
import { PINTU } from "./geometri"
import { tombolGaris } from "./gaya"

const TINGGI_PINTU = 200

// Gambar barang di samping orang dan pintu, di halaman produk.
export function Skala({
  produk: p,
  varian,
}: {
  produk: Produk
  varian: Varian
}) {
  const pergi = useNavigate()
  const u = ukuranProduk(p, varian)
  if (!u) return null
  const { lebar: l, dalam: d, tinggi: t } = u
  const g = Math.max(205, t + 5)
  const x = 66
  const W = x + l + 124
  const huruf = Math.max(13, W * 0.04)
  const terkecil = Math.min(l, d, t)
  const ada = p.tersedia && varian.stok !== "out_of_stock"
  return (
    <section
      aria-label="Ukuran barang"
      className="mt-6 rounded-lg bg-sorot p-4 text-foreground"
    >
      <svg
        viewBox={`0 0 ${W} ${g + 30}`}
        role="img"
        aria-label={`${p.nama} selebar ${l} cm dan setinggi ${t} cm, di samping orang 165 cm dan pintu ${PINTU} × ${TINGGI_PINTU} cm`}
        className="block max-h-[300px] w-full"
      >
        <rect
          x={W - 100}
          y={g - TINGGI_PINTU}
          width={PINTU}
          height={TINGGI_PINTU}
          fill="#fff"
          stroke={TINTA}
          strokeWidth="3"
        />
        <circle cx={W - 89} cy={g - 98} r="3.5" fill={TINTA} />
        <g fill={TINTA}>
          <circle cx="32" cy={g - 153} r="12" />
          <path
            d={`M18 ${g - 122}Q18 ${g - 137} 32 ${g - 137}T46 ${g - 122}V${g - 74}H41V${g}H34V${g - 72}H30V${g}H23V${g - 74}H18Z`}
          />
        </g>
        <TampakDepan
          jenis={u.jenis}
          lebar={l}
          tinggi={t}
          warna={warnaBarang(u.jenis, p.slug)}
          x={x}
          g={g}
        />
        <path d={`M0 ${g}H${W}`} stroke={TINTA} strokeWidth="3" />
        <g
          className="m-judul"
          fontWeight="700"
          fontSize={huruf}
          textAnchor="middle"
          fill={TINTA}
        >
          <text x="32" y={g + 21}>
            165 cm
          </text>
          <text x={x + l / 2} y={g + 21} fill="#9c120d">
            {l} cm
          </text>
          <text x={W - 60} y={g + 21}>
            pintu {PINTU}
          </text>
        </g>
      </svg>
      <p className="mt-2 font-semibold">
        Lebar {l} × dalam {d} × tinggi {t} cm
      </p>
      <p className="mt-1 text-[15px]">
        {terkecil < PINTU - 2
          ? `Kemungkinan bisa lewat pintu ${PINTU} cm.`
          : `Kemungkinan tidak bisa lewat pintu ${PINTU} cm.`}{" "}
        Ini perkiraan dari sisi terkecilnya, {terkecil} cm. Ukur dulu pintu dan
        jalan masuk rumahmu.
      </p>
      <button
        type="button"
        disabled={!ada}
        className={`${tombolGaris} mt-3 min-h-12 w-full bg-white px-4`}
        onClick={() => {
          taruh(p, pilihanUkuran(p, varian))
          pergi("/", { state: { keDenah: true } })
        }}
      >
        {ada ? "Coba di denah kamarku" : "Stok habis, belum bisa dicoba"}
      </button>
    </section>
  )
}
