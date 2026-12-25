// Gambar kemasan contoh, digambar dari kode supaya tidak perlu foto.
// Satu barang = satu bentuk + warna + tulisan. Alas benda selalu di y=360,
// tengahnya di x=100, jadi semua barang bisa berdiri di rak yang sama.
const hijau = "#0d4f3c"
const krem = "#fbf1dc"
const mentega = "#f5d163"
const koral = "#ec6a4c"
const lilac = "#8a6dbb"
const biru = "#3a72a8"
const amber = "#9c4d14"

type Bentuk = "pompa" | "botol" | "pipet" | "toples" | "tube"
type Motif = "busa" | "susu" | "tetes" | "beras" | "titik" | "daun" | "matahari"
type Barang = {
  bentuk: Bentuk
  warna: string // badan kemasan
  tutup: string
  tinta: string // tulisan
  aksen: string // hiasan
  jenis: string // tulisan kecil
  nama: string[] // tulisan besar, paling banyak dua baris
  ukuran: number // besar huruf nama
  catatan?: string // baris kecil di bawah nama
  motif?: Motif
  label?: string // warna label botol pipet
  bahu?: number // lengkung bahu botol pompa
  atas?: number // y ujung atas tube
  isi: "gel" | "krim" | "cair"
  olesan: string // warna isi produk
  latar: string // latar foto
}

const barang = {
  "gel-pembersih-ringan": {
    bentuk: "pompa",
    warna: hijau,
    tutup: krem,
    tinta: krem,
    aksen: "#8cc7a1",
    jenis: "pembersih",
    nama: ["Gel", "ringan"],
    ukuran: 23,
    motif: "busa",
    isi: "gel",
    olesan: "#7fc49a",
    latar: "#d9ebdd",
  },
  "susu-pembersih-lembut": {
    bentuk: "pompa",
    warna: krem,
    tutup: koral,
    tinta: hijau,
    aksen: koral,
    jenis: "pembersih",
    nama: ["Susu", "lembut"],
    ukuran: 23,
    motif: "susu",
    bahu: 48,
    isi: "krim",
    olesan: "#fffaf0",
    latar: "#f6cfc0",
  },
  "minyak-pembersih-riasan": {
    bentuk: "pompa",
    warna: "#e3a62f",
    tutup: hijau,
    tinta: "#3b2403",
    aksen: "#fbe6a4",
    jenis: "pembersih",
    nama: ["Minyak", "riasan"],
    ukuran: 21,
    motif: "tetes",
    bahu: 14,
    isi: "cair",
    olesan: "#eab33c",
    latar: "#faeabd",
  },
  "toner-air-beras": {
    bentuk: "botol",
    warna: biru,
    tutup: krem,
    tinta: "#ffffff",
    aksen: "#fbf1dc",
    jenis: "toner",
    nama: ["Air", "beras"],
    ukuran: 22,
    motif: "beras",
    isi: "cair",
    olesan: "#8fbfe0",
    latar: "#d5e7f3",
  },
  "toner-bha": {
    bentuk: "botol",
    warna: mentega,
    tutup: hijau,
    tinta: hijau,
    aksen: koral,
    jenis: "toner",
    nama: ["BHA", "2%"],
    ukuran: 26,
    motif: "titik",
    isi: "cair",
    olesan: "#f0c95c",
    latar: "#fbeecb",
  },
  "serum-niacinamide": {
    bentuk: "pipet",
    warna: amber,
    tutup: hijau,
    tinta: hijau,
    aksen: hijau,
    label: krem,
    jenis: "Niacinamide",
    nama: ["5%"],
    ukuran: 32,
    isi: "cair",
    olesan: "#a5d1b3",
    latar: "#dcebdf",
  },
  "serum-vitamin-c": {
    bentuk: "pipet",
    warna: amber,
    tutup: koral,
    tinta: "#4a2306",
    aksen: koral,
    label: mentega,
    jenis: "Vitamin C",
    nama: ["10%"],
    ukuran: 32,
    isi: "cair",
    olesan: "#f1a23a",
    latar: "#fbe0b8",
  },
  "serum-hyaluronic-acid": {
    bentuk: "pipet",
    warna: amber,
    tutup: biru,
    tinta: "#143a5c",
    aksen: biru,
    label: "#c3def0",
    jenis: "Hyaluronic",
    nama: ["HA"],
    ukuran: 32,
    isi: "cair",
    olesan: "#9ccbe8",
    latar: "#d8e9f4",
  },
  "serum-retinol": {
    bentuk: "pipet",
    warna: amber,
    tutup: "#4a3672",
    tinta: "#35245a",
    aksen: lilac,
    label: "#dccbee",
    jenis: "Retinol",
    nama: ["0,2%"],
    ukuran: 29,
    isi: "cair",
    olesan: "#e6bd5f",
    latar: "#e6dbf1",
  },
  "pelembap-gel-lidah-buaya": {
    bentuk: "tube",
    warna: "#4a9e6c",
    tutup: krem,
    tinta: "#ffffff",
    aksen: "#c4e6bd",
    jenis: "pelembap gel",
    nama: ["Lidah", "buaya"],
    ukuran: 22,
    motif: "daun",
    atas: 138,
    isi: "gel",
    olesan: "#a6d98f",
    latar: "#e2f0d6",
  },
  "krim-ceramide": {
    bentuk: "toples",
    warna: lilac,
    tutup: krem,
    tinta: "#ffffff",
    aksen: mentega,
    jenis: "krim pelembap",
    nama: ["Ceramide"],
    ukuran: 22,
    isi: "krim",
    olesan: "#fff8ea",
    latar: "#dccdec",
  },
  "tabir-surya-spf-50": {
    bentuk: "tube",
    warna: koral,
    tutup: mentega,
    tinta: "#ffffff",
    aksen: mentega,
    jenis: "tabir surya",
    nama: ["SPF", "50"],
    ukuran: 30,
    catatan: "PA++++",
    motif: "matahari",
    atas: 92,
    isi: "krim",
    olesan: "#fff3d6",
    latar: "#f8d3a4",
  },
} satisfies Record<string, Barang>

export type KunciKemasan = keyof typeof barang | "paket-dasar-tiga-langkah"

// ---- Pembantu gambar ----

// Kotak dengan sudut atas dan bawah yang lengkungnya boleh berbeda.
const kotak = (
  x: number,
  y: number,
  w: number,
  h: number,
  a: number,
  b: number
) =>
  `M${x} ${y + a}Q${x} ${y} ${x + a} ${y}H${x + w - a}Q${x + w} ${y} ${x + w} ${y + a}V${y + h - b}Q${x + w} ${y + h} ${x + w - b} ${y + h}H${x + b}Q${x} ${y + h} ${x} ${y + h - b}Z`

const rata = (d: string, warna: string, tembus = 1) =>
  `<path d="${d}" fill="${warna}" opacity="${tembus}"/>`

// Warna solid + gradasi "lekuk" supaya terlihat membulat.
const padat = (d: string, warna: string) =>
  rata(d, warna) + rata(d, "url(#lekuk)")

const garis = (d: string, warna: string, tebal: number, tembus = 1) =>
  `<path d="${d}" fill="none" stroke="${warna}" stroke-width="${tebal}" stroke-linecap="round" opacity="${tembus}"/>`

const bulat = (x: number, y: number, r: number, warna: string, tembus = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r}" fill="${warna}" opacity="${tembus}"/>`

const tulis = (
  x: number,
  y: number,
  ukuran: number,
  isi: string,
  warna: string,
  tebal = 700
) =>
  `<text x="${x}" y="${y}" font-size="${ukuran}" font-weight="${tebal}" fill="${warna}">${isi}</text>`

// Alur tegak di tutup botol.
const alur = (x: number, y: number, w: number, h: number) =>
  garis(
    Array.from(
      { length: Math.floor(w / 6) },
      (_, i) => `M${x + 3 + i * 6} ${y}V${y + h}`
    ).join(""),
    "#06231a",
    1,
    0.16
  )

// Hiasan di bagian bawah kemasan, di dalam kotak 70 x 44.
const motif: Record<Motif, (x: number, y: number, w: string) => string> = {
  busa: (x, y, w) =>
    bulat(x + 17, y + 27, 17, w) +
    bulat(x + 47, y + 34, 10, w) +
    bulat(x + 43, y + 11, 6, w),
  susu: (x, y, w) =>
    [8, 22, 36]
      .map((d) => garis(`M${x + 3} ${y + d}q8-9 16 0t16 0t16 0t16 0`, w, 5))
      .join(""),
  tetes: (x, y, w) =>
    [
      [15, 1],
      [46, 0.7],
    ]
      .map(([dx, s]) =>
        rata(
          `M${x + dx} ${y + 44 - 44 * s}C${x + dx + 4 * s} ${y + 44 - 32 * s} ${x + dx + 15 * s} ${y + 44 - 25 * s} ${x + dx + 15 * s} ${y + 44 - 15 * s}A${15 * s} ${15 * s} 0 0 1 ${x + dx - 15 * s} ${y + 44 - 15 * s}C${x + dx - 15 * s} ${y + 44 - 25 * s} ${x + dx - 4 * s} ${y + 44 - 32 * s} ${x + dx} ${y + 44 - 44 * s}Z`,
          w
        )
      )
      .join(""),
  beras: (x, y, w) =>
    [
      [12, 14, 28],
      [35, 28, -18],
      [54, 10, 40],
    ]
      .map(
        ([dx, dy, sudut]) =>
          `<g transform="translate(${x + dx} ${y + dy}) rotate(${sudut})"><ellipse cx="0" cy="0" rx="5.5" ry="13" fill="${w}"/></g>`
      )
      .join(""),
  titik: (x, y, w) =>
    [0, 1, 2]
      .flatMap((b) =>
        [0, 1, 2, 3].map((k) =>
          bulat(x + 6 + k * 16, y + 6 + b * 16, 5.5 - b * 1.4, w)
        )
      )
      .join(""),
  daun: (x, y, w) =>
    [-34, 0, 34]
      .map(
        (sudut) =>
          `<g transform="translate(${x + 32} ${y + 46}) rotate(${sudut})">${rata("M-7 0Q-11-22 0-46Q11-22 7 0Z", w)}</g>`
      )
      .join(""),
  matahari: (x, y, w) =>
    rata(`M${x + 4} ${y + 44}A28 28 0 0 1 ${x + 60} ${y + 44}Z`, w),
}

// Merek, jenis, dan nama barang rata kiri mulai dari titik (x, y).
const tulisan = (b: Barang, x: number, y: number) =>
  tulis(x, y, 11.5, "mas baim", b.tinta) +
  tulis(x, y + 24, 11, b.jenis, b.tinta, 400) +
  b.nama
    .map((n, i) =>
      tulis(x, y + 25 + b.ukuran * (i + 0.95), b.ukuran, n, b.tinta)
    )
    .join("") +
  (b.catatan
    ? tulis(x, y + 45 + b.ukuran * b.nama.length, 14, b.catatan, b.tinta)
    : "")

const hias = (b: Barang, x: number, y: number) =>
  b.motif ? motif[b.motif](x, y, b.aksen) : ""

const kilau = (x: number, y1: number, y2: number, tembus = 0.45) =>
  garis(`M${x} ${y1}V${y2}`, "#ffffff", 3, tembus)

// ---- Satu fungsi per bentuk ----

const gambarBentuk: Record<Bentuk, (b: Barang) => string> = {
  pompa: (b) => {
    const bahu = b.bahu ?? 28
    return (
      padat("M95 112H105V152H95Z", b.tutup) +
      padat(
        "M80 92H118Q130 92 130 103V107Q130 116 121 116H82L52 119Q45 120 45 113V109Q45 104 50 103L72 99Q74 92 80 92Z",
        b.tutup
      ) +
      padat(kotak(75, 144, 50, 30, 5, 2), b.tutup) +
      alur(77, 149, 46, 20) +
      padat(kotak(46, 172, 108, 188, bahu, 12), b.warna) +
      kilau(54, 176 + bahu, 340) +
      tulisan(b, 63, 216) +
      hias(b, 63, 300)
    )
  },
  botol: (b) =>
    padat(kotak(72, 62, 56, 60, 7, 2), b.tutup) +
    padat("M78 122H122V132H78Z", b.warna) +
    padat(kotak(56, 129, 88, 231, 24, 11), b.warna) +
    kilau(64, 158, 340) +
    tulisan(b, 73, 182) +
    hias(b, 72, 298),
  pipet: (b) =>
    padat(kotak(85, 146, 30, 52, 15, 3), b.tutup) +
    padat(kotak(76, 194, 48, 32, 4, 2), b.tutup) +
    alur(78, 198, 44, 24) +
    padat(kotak(80, 224, 40, 12, 2, 0), b.warna) +
    padat(kotak(54, 232, 92, 128, 24, 11), b.warna) +
    // Batang pipet terlihat lewat kaca, lalu alas kaca yang tebal.
    rata("M96 236H104V262H96Z", "#ffffff", 0.35) +
    rata(kotak(60, 350, 80, 5, 2, 2), "#ffffff", 0.28) +
    padat("M54 262H146V344H54Z", b.label ?? krem) +
    rata("M54 338H146V344H54Z", b.aksen) +
    kilau(62, 250, 258, 0.6) +
    tulis(65, 279, 11.5, "mas baim", b.tinta) +
    tulis(64, 311, b.ukuran, b.nama[0], b.tinta) +
    tulis(65, 328, 12, b.jenis, b.tinta),
  toples: (b) =>
    padat(kotak(33, 286, 134, 74, 5, 20), b.warna) +
    padat(kotak(29, 252, 142, 37, 9, 3), b.tutup) +
    alur(34, 263, 132, 20) +
    kilau(42, 300, 336) +
    tulis(55, 306, 11.5, "mas baim", b.tinta) +
    tulis(54, 329, b.ukuran, b.nama[0], b.tinta) +
    tulis(55, 345, 11, b.jenis, b.tinta, 400),
  tube: (b) => {
    const y = b.atas ?? 92
    return (
      padat(kotak(65, 320, 70, 40, 2, 7), b.tutup) +
      alur(68, 328, 64, 24) +
      padat(`M48 ${y}H152L142 308Q141 322 130 322H70Q59 322 58 308Z`, b.warna) +
      // Ujung tube yang dipres.
      rata(`M48 ${y}H152L151 ${y + 13}H49Z`, "#06231a", 0.14) +
      kilau(64, y + 28, 296, 0.35) +
      tulisan(b, 72, y + 38) +
      hias(b, 71, 262)
    )
  },
}

// slug, titik tengah. Yang terakhir berdiri paling depan.
const isiPaket = [
  ["gel-pembersih-ringan", 42],
  ["tabir-surya-spf-50", 161],
  ["pelembap-gel-lidah-buaya", 104],
] as const
const latarPaket = "#f3e3bf"

const gambarPaket = () =>
  isiPaket
    .map(
      ([slug, x]) =>
        `<g transform="translate(${x - 66} ${360 - 360 * 0.66}) scale(0.66)">${gambarBentuk[barang[slug].bentuk](barang[slug])}</g>`
    )
    .join("")

// ---- Isi produk: olesan krim, gel, dan tetesan ----

const sapuan = (y: number, warna: string, lebar: number) => {
  const d = (g: number) =>
    `M170 ${y + g + 40}C300 ${y + g - 80} 380 ${y + g + 90} 500 ${y + g}S620 ${y + g - 60} 650 ${y + g - 40}`
  const alurKuas = [-0.34, -0.2, -0.04, 0.13, 0.3]
  return (
    garis(d(16), "#06231a", lebar, 0.1) +
    garis(d(0), warna, lebar) +
    alurKuas
      .map(
        (g, i) =>
          garis(d(g * lebar), "#06231a", 5 + (i % 2) * 5, 0.07) +
          garis(d(g * lebar + 8), "#ffffff", 5, 0.6)
      )
      .join("")
  )
}

const genangan =
  "M-98 14C-104-60-46-104 14-98C78-92 108-40 98 22C88 80 40 104-16 98C-66 92-94 62-98 14Z"

const tetesan = (x: number, y: number, r: number, warna: string) =>
  `<g transform="translate(${x} ${y}) scale(${r / 100})">` +
  rata(genangan, "#06231a", 0.12) +
  `<g transform="translate(-5 -9)">` +
  rata(genangan, warna) +
  rata(genangan, "url(#tetes)") +
  garis("M-72-14C-68-46-44-68-14-74", "#ffffff", 9, 0.9) +
  bulat(12, -74, 5, "#ffffff", 0.9) +
  `</g></g>`

const gambarIsi = {
  krim: (w: string) => sapuan(500, w, 220),
  gel: (w: string) =>
    tetesan(385, 480, 235, w) +
    tetesan(640, 740, 62, w) +
    [
      [330, 520, 13],
      [420, 440, 9],
      [470, 560, 17],
      [380, 610, 8],
      [520, 470, 7],
    ]
      .map(
        ([x, y, r]) =>
          bulat(x, y, r, "#ffffff", 0.4) + bulat(x + 1, y + 2, r - 3, w, 0.8)
      )
      .join(""),
  cair: (w: string) =>
    tetesan(330, 400, 150, w) +
    tetesan(560, 600, 105, w) +
    tetesan(320, 720, 62, w) +
    tetesan(590, 330, 44, w) +
    tetesan(440, 800, 26, w) +
    tetesan(190, 610, 30, w),
}

// ---- Bungkus jadi data URI ----

const uri = (lebar: number, tinggi: number, isi: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${tinggi}" viewBox="0 0 ${lebar} ${tinggi}" font-family="'Segoe UI', Helvetica, Arial, sans-serif"><defs><linearGradient id="lekuk"><stop offset="0" stop-color="#06231a" stop-opacity="0.24"/><stop offset="0.13" stop-color="#06231a" stop-opacity="0"/><stop offset="0.66" stop-color="#06231a" stop-opacity="0"/><stop offset="1" stop-color="#06231a" stop-opacity="0.26"/></linearGradient><linearGradient id="tetes" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#06231a" stop-opacity="0.16"/><stop offset="0.45" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.6"/></linearGradient><radialGradient id="lantai"><stop offset="0" stop-color="#06231a" stop-opacity="0.36"/><stop offset="0.6" stop-color="#06231a" stop-opacity="0.13"/><stop offset="1" stop-color="#06231a" stop-opacity="0"/></radialGradient></defs>${isi}</svg>`
  )}`

const alas = (warna: string) => rata("M0 0H800V1000H0Z", warna)

// Lebar dan tinggi benda, untuk menghitung besarnya di foto.
const badan: Record<Bentuk, [number, number]> = {
  pompa: [108, 268],
  botol: [88, 298],
  pipet: [92, 214],
  toples: [142, 108],
  tube: [104, 268],
}

function foto(benda: string, latar: string, lebar: number, tinggi: number) {
  const s = Math.min(680 / tinggi, 540 / lebar, 3.2)
  const dasar = 500 + (tinggi * s) / 2
  return uri(
    800,
    1000,
    `${alas(latar)}<ellipse cx="400" cy="${dasar}" rx="${lebar * s * 0.68}" ry="${26 + lebar * s * 0.03}" fill="url(#lantai)"/><g transform="translate(${400 - 100 * s} ${dasar - 360 * s}) scale(${s})">${benda}</g>`
  )
}

type Gambar = { foto: string; tekstur: string; lepas: string }

const satuan = (b: Barang): Gambar => {
  const benda = gambarBentuk[b.bentuk](b)
  const [lebar, baku] = badan[b.bentuk]
  const tinggi = b.atas ? 360 - b.atas : baku
  return {
    lepas: uri(200, 360, benda),
    foto: foto(benda, b.latar, lebar, tinggi),
    tekstur: uri(800, 1000, alas(b.latar) + gambarIsi[b.isi](b.olesan)),
  }
}

export const kemasan = {
  ...Object.fromEntries(
    Object.entries(barang).map(([slug, b]) => [slug, satuan(b)])
  ),
  "paket-dasar-tiga-langkah": {
    lepas: uri(200, 360, gambarPaket()),
    foto: foto(gambarPaket(), latarPaket, 190, 177),
    // Satu olesan untuk tiap barang di paket.
    tekstur: uri(
      800,
      1000,
      alas(latarPaket) +
        sapuan(270, barang["gel-pembersih-ringan"].olesan, 150) +
        sapuan(505, barang["pelembap-gel-lidah-buaya"].olesan, 150) +
        sapuan(740, barang["tabir-surya-spf-50"].olesan, 150)
    ),
  },
} as Record<KunciKemasan, Gambar>

const pasangan = new Map(
  Object.values(kemasan).map((g) => [g.foto, g.lepas] as const)
)

// Dari foto berlatar ke gambar tanpa latar. Foto lain menghasilkan undefined.
export const lepasDari = (foto: string): string | undefined =>
  pasangan.get(foto)
