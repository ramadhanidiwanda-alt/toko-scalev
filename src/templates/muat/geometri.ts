// Hitungan denah murni, tanpa React. Satuan cm dari pojok kiri atas.
export const PINTU = 80

export type Kamar = { lebar: number; panjang: number }
export type Kotak = { x: number; y: number; w: number; h: number }
export type Benda = {
  x: number
  y: number
  lebar: number
  dalam: number
  putar: boolean // diputar 90 derajat
}

export const kotak = (b: Benda): Kotak => ({
  x: b.x,
  y: b.y,
  w: b.putar ? b.dalam : b.lebar,
  h: b.putar ? b.lebar : b.dalam,
})

// Pecahan kecil dari ukuran desimal tidak dihitung sebagai tabrakan.
const TOLERANSI = 0.01

export const tindih = (a: Kotak, b: Kotak) =>
  a.x + TOLERANSI < b.x + b.w &&
  b.x + TOLERANSI < a.x + a.w &&
  a.y + TOLERANSI < b.y + b.h &&
  b.y + TOLERANSI < a.y + a.h

// Pintu di dinding kanan dekat pojok bawah, membuka ke dalam.
export const daerahPintu = (k: Kamar): Kotak => ({
  x: k.lebar - PINTU,
  y: k.panjang - PINTU,
  w: PINTU,
  h: PINTU,
})

// null = aman. Kalau bertabrakan, hasilnya barang yang ditabrak.
export function masalah<T extends Benda>(
  b: Benda,
  kamar: Kamar,
  lain: T[]
): "dinding" | "pintu" | T | null {
  const k = kotak(b)
  if (
    k.x < -TOLERANSI ||
    k.y < -TOLERANSI ||
    k.x + k.w > kamar.lebar + TOLERANSI ||
    k.y + k.h > kamar.panjang + TOLERANSI
  )
    return "dinding"
  if (tindih(k, daerahPintu(kamar))) return "pintu"
  return lain.find((l) => tindih(k, kotak(l))) ?? null
}

// Tempat kosong pertama dari kiri atas. Barang yang muat selalu bisa digeser ke
// kiri dan ke atas sampai menempel, jadi cukup mencoba tepi dinding dan barang lain.
export function cariTempat(
  ukuran: { lebar: number; dalam: number },
  kamar: Kamar,
  lain: Benda[]
): { x: number; y: number; putar: boolean } | null {
  const isi = lain.map(kotak)
  const urut = (n: number[]) => [...new Set([0, ...n])].sort((a, b) => a - b)
  const kolom = urut(isi.map((k) => k.x + k.w))
  const baris = urut(isi.map((k) => k.y + k.h))
  for (const putar of [false, true])
    for (const y of baris)
      for (const x of kolom)
        if (!masalah({ ...ukuran, x, y, putar }, kamar, lain))
          return { x, y, putar }
  return null
}

const apit = (n: number, maks: number) =>
  Math.max(0, Math.min(Math.max(0, maks), n))

// Menahan barang di dalam dinding.
export function jepit<T extends Benda>(b: T, kamar: Kamar): T {
  const k = kotak(b)
  return {
    ...b,
    x: apit(b.x, kamar.lebar - k.w),
    y: apit(b.y, kamar.panjang - k.h),
  }
}

export const kelipatan5 = (n: number) => Math.round(n / 5) * 5

// Persen lantai yang kosong. Tepat selama tidak ada barang yang bertumpuk.
export function sisaLantai(kamar: Kamar, isi: Benda[]) {
  const terpakai = isi.reduce((n, b) => n + b.lebar * b.dalam, 0)
  return Math.max(
    0,
    Math.round((1 - terpakai / (kamar.lebar * kamar.panjang)) * 100)
  )
}
