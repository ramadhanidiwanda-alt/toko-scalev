import { type Ukuran, warnaPilihan } from "@/ukuran.config"

type Jenis = Ukuran["jenis"]
export const TINTA = "#17160f"

const palet: Record<Jenis, string[]> = {
  sofa: ["#9cc4b8", "#e6dcc3", "#a5a19e", "#c9a58f", "#a9b8cc"],
  kursi: ["#e2932b", "#e8a067", "#a89d97", "#8fb3a2", "#d9b84a"],
  meja: ["#fafafa", "#d9b48a", "#cfd3d4", "#e9dfc9"],
  kerja: ["#cfd3d4", "#d9b48a", "#e9dfc9"],
  kasur: ["#f3f1ec", "#e7ddd0", "#dfe5ea"],
  lemari: ["#c99f70", "#d8d3c6", "#a98463", "#bcc5c4"],
}

// Warna dari ukuran.config.ts. Kalau kosong, dihitung dari slug supaya tetap sama.
export function warnaBarang(jenis: Jenis, slug: string) {
  const nama = slug.replace(/-contoh$/, "")
  const pilihan = warnaPilihan(nama)
  if (pilihan) return pilihan
  let n = 0
  for (const h of nama) n = (n * 31 + h.charCodeAt(0)) >>> 0
  return palet[jenis][n % palet[jenis].length]
}

function Kt({
  x,
  y,
  w,
  h,
  c,
  r = 4,
}: {
  x: number
  y: number
  w: number
  h: number
  c: string
  r?: number
}) {
  // Ukuran yang sangat kecil tidak boleh membuat sisi negatif.
  if (w <= 0 || h <= 0) return null
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      fill={c}
      stroke={TINTA}
      strokeWidth="1.6"
    />
  )
}

const deret = (n: number) => Array.from({ length: n }, (_, i) => i)

type Bentuk = { jenis: Jenis; lebar: number; warna: string }

// Dilihat dari atas, satuan cm.
export function TampakAtas({
  jenis,
  lebar: l,
  dalam: d,
  warna: c,
}: Bentuk & { dalam: number }) {
  if (jenis === "kasur") {
    const n = l > 120 ? 2 : 1
    const w = (l - 12 - 8 * n) / n
    return (
      <>
        <Kt x={0} y={0} w={l} h={d} c="#7a5a3c" r={3} />
        <Kt x={4} y={8} w={l - 8} h={d - 12} c={c} r={6} />
        {deret(n).map((i) => (
          <Kt key={i} x={10 + i * (w + 8)} y={14} w={w} h={34} c="#fff" r={9} />
        ))}
        <Kt x={4} y={70} w={l - 8} h={d - 74} c="#5d7f9e" r={6} />
        <path d={`M4 86H${l - 4}`} stroke={TINTA} strokeWidth="1.2" />
      </>
    )
  }
  if (jenis === "kerja") {
    const x = Math.max(4, (l - 86) / 2)
    return (
      <>
        <Kt x={0} y={0} w={l} h={d} c={c} r={2} />
        <path
          d={`M${l - 42} 0V${d}`}
          stroke={TINTA}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <Kt x={x} y={10} w={44} h={28} c="#3d4347" r={3} />
        <Kt x={x + 4} y={13} w={36} h={14} c="#aeb7bb" r={1} />
      </>
    )
  }
  if (jenis === "meja")
    return (
      <>
        <Kt x={0} y={0} w={l} h={d} c={c} r={3} />
        <circle
          cx={l * 0.34}
          cy={d * 0.5}
          r="9"
          fill="#5e8a57"
          stroke={TINTA}
          strokeWidth="1.4"
        />
      </>
    )
  if (jenis === "lemari") {
    const n = l > 100 ? 3 : 2
    return (
      <>
        <Kt x={0} y={0} w={l} h={d} c={c} r={2} />
        <path
          d={`M0 ${d - 5}H${l}${deret(n - 1)
            .map((i) => `M${(l * (i + 1)) / n} ${d - 5}V${d}`)
            .join("")}`}
          stroke={TINTA}
          strokeWidth="1.4"
        />
        <path
          d={`M0 0L${l} ${d - 5}M${l} 0L0 ${d - 5}`}
          stroke={TINTA}
          strokeOpacity=".3"
          strokeWidth="1.2"
        />
      </>
    )
  }
  const n = jenis === "kursi" ? 1 : l > 200 ? 3 : 2
  const a = jenis === "kursi" ? 11 : 17
  const w = (l - 2 * a) / n
  return (
    <>
      <Kt x={0} y={0} w={l} h={d} c={c} r={10} />
      <Kt x={a} y={0} w={l - 2 * a} h={20} c={c} r={6} />
      {deret(n).map((i) => (
        <Kt key={i} x={a + i * w} y={20} w={w} h={d - 24} c={c} r={7} />
      ))}
    </>
  )
}

// Dilihat dari depan. x = tepi kiri barang, g = garis lantai.
export function TampakDepan({
  jenis,
  lebar: l,
  tinggi: t,
  warna: c,
  x,
  g,
}: Bentuk & { tinggi: number; x: number; g: number }) {
  const y = g - t
  const kaki = (a: number, tebal: number, atas = g - 14) => (
    <path
      d={`M${x + a} ${atas}V${g}M${x + l - a} ${atas}V${g}`}
      stroke={TINTA}
      strokeWidth={tebal}
    />
  )
  if (jenis === "kasur")
    return (
      <>
        <Kt x={x} y={y} w={l} h={t} c="#7a5a3c" r={8} />
        <Kt x={x + 4} y={g - 46} w={l - 8} h={28} c="#5d7f9e" r={6} />
        <Kt x={x + 2} y={g - 22} w={l - 4} h={20} c="#7a5a3c" r={2} />
      </>
    )
  if (jenis === "kerja")
    return (
      <>
        {kaki(4, 4, y)}
        <Kt x={x} y={y} w={l} h={5} c={c} r={1} />
        <Kt x={x + l - 42} y={y + 5} w={40} h={t - 9} c={c} r={1} />
        <path
          d={`M${x + l - 28} ${y + 18}h12m-12 ${t * 0.28}h12`}
          stroke={TINTA}
          strokeWidth="2"
        />
      </>
    )
  if (jenis === "meja")
    return (
      <>
        {kaki(4, 4, y)}
        <Kt x={x} y={y} w={l} h={7} c={c} r={2} />
      </>
    )
  if (jenis === "lemari") {
    // Yang tinggi berpintu, yang rendah berlaci.
    const kolom = l > 100 ? 3 : l > 55 ? 2 : 1
    const baris = t >= 130 ? 1 : Math.max(1, Math.round(t / 28))
    const w = (l - 8) / kolom
    const h = (t - 14) / baris
    return (
      <>
        {kaki(6, 5)}
        <Kt x={x} y={y} w={l} h={t - 6} c={c} r={2} />
        {deret(kolom * baris).map((i) => {
          const kx = x + 4 + (i % kolom) * w
          const ky = y + 4 + Math.floor(i / kolom) * h
          return (
            <g key={i}>
              <Kt x={kx} y={ky} w={w} h={h} c={c} r={1} />
              <circle cx={kx + w / 2} cy={ky + h / 2} r="2.2" fill={TINTA} />
            </g>
          )
        })}
      </>
    )
  }
  // Kursi atau bangku rendah tanpa sandaran.
  if (t < 60)
    return (
      <>
        {kaki(8, 4)}
        <Kt x={x} y={y} w={l} h={t - 10} c={c} r={7} />
      </>
    )
  const sofa = jenis === "sofa"
  const lengan = sofa ? 18 : 13
  const atas = y + t * (sofa ? 0.3 : 0.38)
  const n = !sofa ? 1 : l > 200 ? 3 : 2
  const w = (l - 2 * lengan) / n
  return (
    <>
      {kaki(sofa ? 12 : 8, sofa ? 5 : 4)}
      <Kt x={x + 7} y={y} w={l - 14} h={t - 14} c={c} r={9} />
      <Kt x={x} y={atas} w={lengan} h={g - 12 - atas} c={c} r={6} />
      <Kt
        x={x + l - lengan}
        y={atas}
        w={lengan}
        h={g - 12 - atas}
        c={c}
        r={6}
      />
      {deret(n).map((i) => (
        <Kt
          key={i}
          x={x + lengan + i * w}
          y={g - 45}
          w={w}
          h={27}
          c={c}
          r={5}
        />
      ))}
    </>
  )
}
