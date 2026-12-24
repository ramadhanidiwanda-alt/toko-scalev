import { type KeyboardEvent, type PointerEvent, useRef } from "react"

import {
  geser,
  hapus,
  pilihBarang,
  pindahkan,
  putar,
  teksMasalah,
  useDenah,
} from "./denah"
import { TampakAtas, TINTA, warnaBarang } from "./gambar"
import { kotak, PINTU, sisaLantai } from "./geometri"
import { tombolGaris } from "./gaya"

const DINDING = 9
const PANAH: Record<string, [number, number]> = {
  ArrowLeft: [-5, 0],
  ArrowRight: [5, 0],
  ArrowUp: [0, -5],
  ArrowDown: [0, 5],
}

const deret = (maks: number, langkah: number) =>
  Array.from({ length: Math.ceil(maks / langkah) }, (_, i) => i * langkah)

// Pita meteran di tepi denah. s membesarkan angka untuk kamar yang luas.
function Meteran({ n, s, tegak }: { n: number; s: number; tegak?: boolean }) {
  return (
    <>
      <rect
        width={tegak ? 38 * s : n}
        height={tegak ? n : 30 * s}
        fill="#fff"
      />
      <path
        d={[...deret(n, 10), n]
          .map((i) => {
            const z = (i % 50 ? 7 : 13) * s
            return tegak ? `M0 ${i}H${z}` : `M${i} 0V${z}`
          })
          .join("")}
        stroke={TINTA}
        strokeWidth="1.4"
      />
      <g className="m-judul" fontWeight="700" fontSize={12.5 * s}>
        {deret(n, 50)
          .slice(1)
          .map((i) => (
            <text
              key={i}
              x={tegak ? 16 * s : i}
              y={tegak ? i + 4 * s : 25 * s}
              textAnchor={tegak ? "start" : "middle"}
              fill={i % 100 ? TINTA : "#b81c16"}
            >
              {i}
            </text>
          ))}
      </g>
    </>
  )
}

export function DenahInteraktif() {
  const denah = useDenah()
  const { lebar: L, panjang: P, isi, pilih, pesan } = denah
  const lantai = useRef<SVGGElement>(null)
  const status = useRef<HTMLParagraphElement>(null)
  const seret = useRef<{ id: number; dx: number; dy: number } | null>(null)

  const s = Math.max(1, (L + 60) / 360)
  const kiri = 50 * s
  const atas = 42 * s
  // Kira-kira 44 px di layar HP, dalam cm.
  const sentuh = (44 * (L + kiri)) / 320

  const masalah = new Map(isi.map((b) => [b.id, teksMasalah(b, denah)]))
  const salah = isi.find((b) => masalah.get(b.id))
  const teks =
    pesan ||
    (salah
      ? `${salah.nama} ${masalah.get(salah.id)}.`
      : isi.length
        ? `Muat semua. Sisa lantai ${sisaLantai(denah, isi)}%.`
        : "Kamar masih kosong. Tambahkan barang dari daftar di bawah.")

  // Titik layar menjadi cm di lantai, juga saat gambarnya diperkecil.
  const titik = (e: PointerEvent) => {
    const m = lantai.current?.getScreenCTM()
    return m && new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
  }
  // Barang yang dipegang dibaca dari data-id pada elemennya.
  const tekan = (e: PointerEvent<SVGElement>) => {
    const b = isi.find((x) => String(x.id) === e.currentTarget.dataset.id)
    const k = titik(e)
    if (!b || !k || !e.isPrimary || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    seret.current = { id: b.id, dx: k.x - b.x, dy: k.y - b.y }
    pilihBarang(b.id)
  }
  const tarik = (e: PointerEvent<SVGElement>) => {
    const m = seret.current
    const k = m && e.isPrimary ? titik(e) : null
    if (m && k) pindahkan(m.id, k.x - m.dx, k.y - m.dy)
  }
  // Terpanggil saat jari diangkat, dibatalkan, atau barangnya hilang.
  const lepas = () => {
    seret.current = null
  }

  const buang = (id: number) => {
    hapus(id)
    // Tombolnya jadi mati, jadi fokus dipindah ke keterangan.
    status.current?.focus({ preventScroll: true })
  }
  const tombol = (e: KeyboardEvent, id: number) => {
    const arah = PANAH[e.key]
    if (arah) geser(id, ...arah)
    else if (e.key === "Enter" || e.key === " ") putar(id)
    else if (e.key === "Delete" || e.key === "Backspace") buang(id)
    else return
    e.preventDefault()
  }

  return (
    <>
      <svg
        viewBox={`0 0 ${L + kiri + DINDING + 1} ${P + atas + DINDING + 1}`}
        role="group"
        aria-label={`Denah kamar ${L} × ${P} cm`}
        className="block max-h-[min(66svh,620px)] w-full touch-pan-y select-none"
      >
        <g transform={`translate(${kiri} 0)`}>
          <Meteran n={L} s={s} />
        </g>
        <g transform={`translate(0 ${atas})`}>
          <Meteran n={P} s={s} tegak />
        </g>
        <g ref={lantai} transform={`translate(${kiri} ${atas})`}>
          <rect
            x={-DINDING}
            y={-DINDING}
            width={L + 2 * DINDING}
            height={P + 2 * DINDING}
            fill={TINTA}
          />
          <rect width={L} height={P} fill="#fbfaf5" />
          <g fill="#ebe8dc">
            {deret(L, 50).flatMap((x) =>
              deret(P, 50)
                .filter((y) => ((x + y) / 50) % 2)
                .map((y) => (
                  <rect
                    key={`${x}-${y}`}
                    x={x}
                    y={y}
                    width={Math.min(50, L - x)}
                    height={Math.min(50, P - y)}
                  />
                ))
            )}
          </g>
          <rect
            x={L}
            y={P - PINTU}
            width={DINDING}
            height={PINTU}
            fill="#ffd429"
          />
          <path
            d={`M${L} ${P - PINTU}H${L - PINTU}A${PINTU} ${PINTU} 0 0 0 ${L} ${P}`}
            fill="#ffd429"
            fillOpacity=".45"
            stroke={TINTA}
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <path
            d={`M${L} ${P - PINTU}H${L - PINTU}`}
            stroke={TINTA}
            strokeWidth="4"
          />
          <text
            x={L - 34}
            y={P - 46}
            textAnchor="middle"
            fontSize={13 * s}
            fontWeight="600"
            fill={TINTA}
          >
            Pintu
          </text>

          {/* Daerah sentuh tambahan untuk barang kecil, di bawah semua barang. */}
          {isi.map((b) => {
            const k = kotak(b)
            const w = Math.max(k.w, sentuh)
            const h = Math.max(k.h, sentuh)
            return (
              <rect
                key={b.id}
                x={b.x + (k.w - w) / 2}
                y={b.y + (k.h - h) / 2}
                width={w}
                height={h}
                fill="transparent"
                className="m-barang"
                data-id={b.id}
                onPointerDown={tekan}
                onPointerMove={tarik}
                onLostPointerCapture={lepas}
              />
            )
          })}
          {isi.map((b) => {
            const k = kotak(b)
            const m = masalah.get(b.id)
            return (
              <g
                key={b.id}
                tabIndex={0}
                role="button"
                aria-label={`${b.nama}${m ? `, ${m}` : ""}. Panah untuk menggeser, Enter untuk memutar, Delete untuk menghapus.`}
                className="m-barang"
                transform={`translate(${b.x} ${b.y})`}
                onFocus={() => pilihBarang(b.id)}
                onKeyDown={(e) => tombol(e, b.id)}
                data-id={b.id}
                onPointerDown={tekan}
                onPointerMove={tarik}
                onLostPointerCapture={lepas}
              >
                <rect
                  x="5"
                  y="6"
                  width={k.w}
                  height={k.h}
                  rx="6"
                  fill={TINTA}
                  fillOpacity=".22"
                />
                <g
                  transform={
                    b.putar ? `translate(${b.dalam} 0) rotate(90)` : undefined
                  }
                >
                  <TampakAtas
                    jenis={b.jenis}
                    lebar={b.lebar}
                    dalam={b.dalam}
                    warna={warnaBarang(b.jenis, b.slug)}
                  />
                </g>
                {(m || pilih === b.id) && (
                  <rect
                    className="m-cincin"
                    x="-3"
                    y="-3"
                    width={k.w + 6}
                    height={k.h + 6}
                    rx="7"
                    fill={m ? "#c8201a" : "none"}
                    fillOpacity=".34"
                    stroke={m ? "#c8201a" : TINTA}
                    strokeWidth="3.5"
                  />
                )}
              </g>
            )
          })}
        </g>
      </svg>
      <div className="mt-2.5 flex min-h-12 flex-wrap items-center gap-2">
        <p
          ref={status}
          role="status"
          tabIndex={-1}
          className={`flex-[1_1_9rem] font-semibold outline-none ${salah || pesan ? "text-[#8f100b]" : ""}`}
        >
          {teks}
        </p>
        <button
          type="button"
          disabled={pilih === null}
          onClick={() => pilih !== null && putar(pilih)}
          className={`${tombolGaris} min-h-11 bg-white px-4`}
        >
          Putar
        </button>
        <button
          type="button"
          disabled={pilih === null}
          onClick={() => pilih !== null && buang(pilih)}
          className={`${tombolGaris} min-h-11 bg-white px-4`}
        >
          Hapus
        </button>
      </div>
    </>
  )
}
