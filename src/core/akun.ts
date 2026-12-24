import { useSyncExternalStore } from "react"

import { type Pesanan, terjemahkan } from "@/core/pesanan"
import { type Berhalaman, GalatScalev, minta } from "@/core/scalev"

// Akun pelanggan. Dokumentasi: https://dev.scalev.com/docs/storefront-api-auth
export type Profil = { name: string; email: string; phone: string }
export type Lokasi = {
  id: number
  kelurahan_name?: string | null
  subdistrict_name: string
  city_name: string
  province_name: string
}
export type Alamat = {
  id: string
  name: string
  phone: string
  address: string
  postal_code: string
  location: Lokasi | null
}

export const teksLokasi = (l: Lokasi | null) =>
  l
    ? [l.kelurahan_name, l.subdistrict_name, l.city_name, l.province_name]
        .filter(Boolean)
        .join(", ")
    : ""

type Sesi = { access: string; refresh: string }
type Data = {
  masuk: boolean
  siap: boolean // profil dan alamat sudah dimuat
  gagal: boolean
  profil: Profil
  alamat: Alamat[]
}
const KUNCI = "toko-sesi"
const kosong: Data = {
  masuk: false,
  siap: false,
  gagal: false,
  profil: { name: "", email: "", phone: "" },
  alamat: [],
}

// Hanya token yang disimpan. Kata sandi tidak pernah disimpan.
let cadangan: Sesi | null = null
function bacaSesi(): Sesi | null {
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI) ?? "null") as Sesi | null
    return s?.access && s.refresh ? s : null
  } catch {
    return cadangan
  }
}
function simpanSesi(s: Sesi | null) {
  cadangan = s
  try {
    if (s) {
      // Hanya dua kolom ini yang perlu.
      const { access, refresh } = s
      localStorage.setItem(KUNCI, JSON.stringify({ access, refresh }))
    } else localStorage.removeItem(KUNCI)
  } catch {
    // Penyimpanan diblokir: tetap masuk sampai halaman ditutup.
  }
}

let data: Data = { ...kosong, masuk: !!bacaSesi() }
const pendengar = new Set<() => void>()
function ubah(baru: Partial<Data>) {
  data = { ...data, ...baru }
  pendengar.forEach((f) => f())
}

// Token refresh hanya bisa dipakai sekali. Kunci ini mencegah dua tab
// memakainya bersamaan, karena Scalev akan menganggapnya dicuri.
const segarkan = (lama: string) =>
  navigator.locks.request("toko-sesi", async () => {
    const s = bacaSesi()
    if (!s) throw new GalatScalev(401)
    if (s.access !== lama) return s.access
    try {
      const baru = await minta<Sesi>("/public/auth/jwt/refresh", {
        metode: "POST",
        isi: { refresh: s.refresh },
      })
      simpanSesi(baru)
      return baru.access
    } catch (e) {
      if (e instanceof GalatScalev && e.status === 401) {
        simpanSesi(null)
        ubah(kosong)
      }
      throw e
    }
  })

// Permintaan atas nama pelanggan. Token yang kedaluwarsa diperbarui sekali.
export async function mintaAkun<T>(
  jalur: string,
  opsi: Omit<NonNullable<Parameters<typeof minta>[1]>, "akses"> = {}
): Promise<T> {
  const akses = bacaSesi()?.access
  if (!akses) {
    ubah(kosong)
    throw new GalatScalev(401)
  }
  try {
    return await minta<T>(`/customers/me${jalur}`, { ...opsi, akses })
  } catch (e) {
    if (!(e instanceof GalatScalev) || e.status !== 401) throw e
    return minta<T>(`/customers/me${jalur}`, {
      ...opsi,
      akses: await segarkan(akses),
    })
  }
}

export async function semuaHalaman<T>(jalur: string) {
  const hasil: T[] = []
  let kursor: string | null | undefined
  for (let i = 0; i < 20; i++) {
    const h = await mintaAkun<Berhalaman<T>>(
      kursor ? `${jalur}?next_cursor=${encodeURIComponent(kursor)}` : jalur
    )
    hasil.push(...h.data)
    kursor = h.has_next ? h.next_cursor : null
    if (!kursor) break
  }
  return hasil
}

type AlamatScalev = {
  [K in keyof Omit<Alamat, "id" | "location">]?: string | null
} & { id: string | number; location?: Lokasi | null }
const jadiAlamat = (a: AlamatScalev): Alamat => ({
  id: String(a.id),
  name: a.name ?? "",
  phone: a.phone ?? "",
  address: a.address ?? "",
  postal_code: a.postal_code ?? "",
  location: a.location ?? null,
})
type JawabProfil = { customer: { [K in keyof Profil]?: string | null } }
const jadiProfil = ({ customer: c }: JawabProfil): Profil => ({
  name: c.name ?? "",
  email: c.email ?? "",
  phone: c.phone ?? "",
})

export async function muatAkun() {
  if (!bacaSesi()) return
  ubah({ masuk: true, gagal: false })
  try {
    const [profil, alamat] = await Promise.all([
      mintaAkun<JawabProfil>(""),
      semuaHalaman<AlamatScalev>("/addresses"),
    ])
    // Bisa saja pelanggan keluar saat data masih dimuat.
    if (bacaSesi())
      ubah({
        siap: true,
        profil: jadiProfil(profil),
        alamat: alamat.map(jadiAlamat),
      })
  } catch {
    if (data.masuk) ubah({ gagal: true })
  }
}

// Masuk atau keluar di tab lain ikut berlaku di tab ini.
addEventListener("storage", (e) => {
  if (e.key !== KUNCI && e.key !== null) return
  if (!bacaSesi()) ubah(kosong)
  else if (!data.masuk) void muatAkun()
})

async function terima(jawab: Sesi) {
  simpanSesi(jawab)
  await muatAkun()
}

// Kalau toko mewajibkan kode OTP, Scalev belum memberi token di langkah ini.
export async function masukAkun(
  email: string,
  password: string
): Promise<"masuk" | "otp"> {
  const jawab = await minta<Sesi | { message: string }>("/public/auth/login", {
    metode: "POST",
    isi: { email: email.trim(), password },
  })
  if (!("access" in jawab)) return "otp"
  await terima(jawab)
  return "masuk"
}

export const cekOtp = async (email: string, otp: string) =>
  terima(
    await minta<Sesi>("/public/auth/otp/verify", {
      metode: "POST",
      isi: { email: email.trim(), otp: otp.trim() },
    })
  )

export function keluar() {
  const s = bacaSesi()
  simpanSesi(null)
  ubah(kosong)
  if (s)
    minta("/public/auth/jwt/blacklist", {
      metode: "POST",
      isi: { tokens: [s.access, s.refresh] },
    }).catch(() => {})
}

export const mintaSandiBaru = (email: string) =>
  minta("/public/auth/forget-password", {
    metode: "POST",
    isi: { email: email.trim() },
  })

export const simpanSandiBaru = (token: string, password: string) =>
  minta("/public/auth/save-password", {
    metode: "POST",
    isi: { token, password },
  })

export const gantiSandi = (password: string) =>
  mintaAkun("/set-new-password", { metode: "POST", isi: { password } })

export async function simpanProfil(p: Pick<Profil, "name" | "phone">) {
  const jawab = await mintaAkun<JawabProfil>("", { metode: "PATCH", isi: p })
  ubah({ profil: jadiProfil(jawab) })
}

export type IsiAlamat = Omit<Alamat, "id" | "location"> & { location: Lokasi }
export async function simpanAlamat(
  { location, ...isi }: IsiAlamat,
  id?: string
) {
  const jawab = jadiAlamat(
    await mintaAkun<AlamatScalev>(
      id ? `/addresses/${encodeURIComponent(id)}` : "/addresses",
      {
        metode: id ? "PATCH" : "POST",
        isi: { ...isi, location_id: location.id },
      }
    )
  )
  ubah({
    alamat: id
      ? data.alamat.map((a) => (a.id === id ? jawab : a))
      : [...data.alamat, jawab],
  })
  return jawab
}

export async function hapusAlamat(id: string) {
  await mintaAkun(`/addresses/${encodeURIComponent(id)}`, { metode: "DELETE" })
  ubah({ alamat: data.alamat.filter((a) => a.id !== id) })
}

export const ambilDaftarPesanan = async (): Promise<
  (Pesanan & { id: string })[]
> =>
  (await semuaHalaman<{ id: string | number }>("/orders")).map((o) => ({
    ...terjemahkan(o),
    id: String(o.id),
  }))

export const ambilPesananku = async (id: string) =>
  terjemahkan(await mintaAkun(`/orders/${encodeURIComponent(id)}`))

export const useAkun = () =>
  useSyncExternalStore(
    (f) => {
      pendengar.add(f)
      return () => pendengar.delete(f)
    },
    () => data
  )

// Kalimat untuk pembeli kalau permintaan gagal.
export function pesanGalat(e: unknown, khusus: Record<number, string> = {}) {
  if (!(e instanceof GalatScalev))
    return "Sambungan bermasalah. Cek internetmu, lalu coba lagi."
  if (khusus[e.status]) return khusus[e.status]
  if (e.status === 429) return "Terlalu sering mencoba. Tunggu sebentar, ya."
  if (e.status === 401) return "Sesi berakhir. Silakan masuk lagi."
  if (e.status === 400 || e.status === 422)
    return `Data belum diterima: ${e.message}`
  return "Toko sedang bermasalah. Coba lagi sebentar lagi."
}
