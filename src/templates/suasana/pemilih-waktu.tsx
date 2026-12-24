import { gantiWaktu, semuaWaktu, useWaktu, WAKTU, type Waktu } from "./waktu"

export const idWaktu = (w: Waktu) => `s-waktu-${w}`

// Busur matahari. Pilihannya radio asli, jadi bisa digeser dengan tombol panah.
export function PemilihWaktu() {
  const kini = useWaktu()
  const { surya, bola } = WAKTU[kini]
  return (
    <fieldset className="mx-auto w-full max-w-[420px] min-w-0 md:mx-0">
      <legend className="sr-only">Pilih suasana</legend>
      <svg
        viewBox="0 0 400 100"
        aria-hidden="true"
        className="block h-auto w-full overflow-visible"
      >
        <mask id="s-sabit">
          <rect x="-20" y="-20" width="40" height="40" fill="#fff" />
          <circle cx="9" cy="-6" r="16" fill="#000" />
        </mask>
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <path
            d="M44 74Q200 -30 356 74"
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
          <path d="M0 92H400" />
        </g>
        <g
          className="s-surya"
          style={{ transform: `translate(${surya[0]}px, ${surya[1]}px)` }}
        >
          <circle
            r="19"
            fill={bola}
            mask={kini === "malam" ? "url(#s-sabit)" : undefined}
          />
        </g>
      </svg>
      <div className="flex justify-between">
        {semuaWaktu.map((w) => (
          <label
            key={w}
            className="s-fokus relative grid min-h-[46px] min-w-19 cursor-pointer place-items-center rounded-full px-3 text-[19px] font-semibold has-checked:bg-primary has-checked:text-primary-foreground"
          >
            <input
              id={idWaktu(w)}
              type="radio"
              name="waktu"
              value={w}
              checked={w === kini}
              onChange={() => gantiWaktu(w)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            {WAKTU[w].nama}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
