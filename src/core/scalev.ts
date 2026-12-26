import { paksaContoh } from "@/core/template"
import type { Produk, StatusStok, Varian } from "@/core/tipe"
import { toko } from "@/toko.config"

// Penghubung ke Scalev Storefront API v3. Browser memanggil Scalev langsung.
// Dokumentasi: https://dev.scalev.com/docs/storefront-api-overview
const API = "https://api.scalev.com"
const idToko: string = import.meta.env.VITE_SCALEV_STORE_ID ?? ""
const kunci: string = import.meta.env.VITE_SCALEV_API_KEY ?? ""

// Hanya kunci publik sfpk_ yang boleh dipakai di browser.
export const adaScalev =
  !paksaContoh && idToko.startsWith("store_") && kunci.startsWith("sfpk_")

// Mode demo: semua permintaan dijawab server tiruan di src/demo/server.ts.
export let demo = !adaScalev
export const pakaiDemo = () => {
  demo = true
}

export class GalatScalev extends Error {
  status: number
  constructor(status: number, pesan = `Scalev menjawab ${status}`) {
    super(pesan)
    this.status = status
  }
}

type Opsi = {
  metode?: "GET" | "POST" | "PATCH" | "DELETE"
  isi?: unknown
  akses?: string // token pelanggan yang sudah masuk
  batas?: number // batas waktu dalam milidetik
}

// Satu-satunya tempat yang memanggil Scalev. Jalur ditulis setelah /stores/{id}.
export async function minta<T>(
  jalur: string,
  { metode = "GET", isi, akses, batas = 15000 }: Opsi = {}
): Promise<T> {
  if (demo) {
    const { layani } = await import("@/demo/server")
    return (await layani(metode, jalur, isi, akses)) as T
  }
  const jawab = await fetch(
    `${API}/v3/stores/${encodeURIComponent(idToko)}${jalur}`,
    {
      method: metode,
      headers: {
        Accept: "application/json",
        ...(akses
          ? { Authorization: `Bearer ${akses}` }
          : { "X-Scalev-Storefront-Api-Key": kunci }),
        ...(isi !== undefined && { "Content-Type": "application/json" }),
      },
      body: isi === undefined ? undefined : JSON.stringify(isi),
      credentials: "omit",
      signal: AbortSignal.timeout(batas),
    }
  )
  const teks = await jawab.text()
  let data: unknown
  try {
    data = teks ? JSON.parse(teks) : undefined
  } catch {
    data = undefined
  }
  if (!jawab.ok) {
    const g = (data ?? {}) as { error?: unknown; message?: unknown }
    const pesan = [g.message, g.error].find((x) => typeof x === "string")
    throw new GalatScalev(jawab.status, pesan as string | undefined)
  }
  return data as T
}

const ambil = <T>(jalur: string) => minta<T>(`/public${jalur}`)

// Daftar akun pelanggan datang per halaman. Kursornya diteruskan apa adanya.
export type Berhalaman<T> = {
  data: T[]
  has_next?: boolean
  next_cursor?: string | null
}

export type Uang = string | number | null
type Kartu = {
  id: number
  slug: string
  name: string
  description?: string | null
  meta_thumbnail?: string | null
  entity_type: "product" | "bundle_price_option"
  bundle_price_option_id?: number
  item_type?: string
  is_multiple?: boolean | null
  option1_name?: string | null
  option2_name?: string | null
  option3_name?: string | null
  in_stock: boolean
  price_range: { min?: Uang; max?: Uang }
  images: string[]
  taxonomy?: { name?: string; full_path?: string } | null
  created_at?: string | null
}
type VarianScalev = {
  id: number
  unique_id?: string | null
  sku?: string | null
  name?: string | null
  fullname?: string | null
  rich_description?: string | null
  option1_value?: string | null
  option2_value?: string | null
  option3_value?: string | null
  price?: Uang
  images?: string[]
  is_active?: boolean | null
  weight?: number | null
}
type Rincian = Kartu & {
  rich_description?: string | null
  variants?: VarianScalev[]
  price?: Uang
  bundlelines?: {
    quantity: number
    variant_name?: string | null
    product_name?: string | null
  }[]
}
type Ketersediaan = {
  available: boolean
  available_qty: number | null
  stock_status: StatusStok
}
type Halaman = {
  data: Kartu[]
  has_next?: boolean
  next_cursor?: string | null
}

const TANPA_FOTO = `${import.meta.env.BASE_URL}tanpa-foto.svg`

// Kategori menu diatur di toko.config.ts. Dicocokkan dengan kategori Scalev dulu,
// lalu dengan awal nama barang (boleh lebih dari satu kata).
function kategoriToko(k: Kartu) {
  const asli = k.taxonomy?.name ?? ""
  const nama = `${k.name.trim().toLowerCase().replace(/\s+/g, " ")} `
  return (
    toko.kategori.find((x) => x.nama.toLowerCase() === asli.toLowerCase()) ??
    toko.kategori.find((x) =>
      x.awalan.some((a) => nama.startsWith(`${a} `))
    ) ?? {
      nama: asli || "Lainnya",
    }
  ).nama
}

function jadiKartu(k: Kartu): Produk {
  const foto = k.images?.length
    ? k.images
    : k.meta_thumbnail
      ? [k.meta_thumbnail]
      : [TANPA_FOTO]
  return {
    slug: k.slug,
    nama: k.name,
    kategori: kategoriToko(k),
    jalurKategori: k.taxonomy?.full_path ?? "",
    digital: !!k.item_type && k.item_type !== "physical",
    ringkas: k.description ?? "",
    deskripsi: "",
    gambar: foto,
    namaOpsi: [k.option1_name, k.option2_name, k.option3_name].filter(
      (n): n is string => !!n
    ),
    varian: [],
    tersedia: k.in_stock,
    hargaMulai: Number(k.price_range?.min ?? 0),
    beragam: !!k.is_multiple,
    belumLengkap: true,
  }
}

// Slug paket memakai alamat detail yang berbeda dari produk biasa.
const slugPaket = new Set<string>()

export async function ambilDaftar(): Promise<Produk[]> {
  const semua = new Map<string, Kartu>()
  let kursor: string | null | undefined
  do {
    const h = await ambil<Halaman>(
      `/items${kursor ? `?next_cursor=${encodeURIComponent(kursor)}` : ""}`
    )
    const sebelum = semua.size
    for (const k of h.data) semua.set(`${k.entity_type}-${k.id}`, k)
    // Tidak ada barang baru = berhenti, supaya tidak berputar terus.
    kursor = h.has_next && semua.size > sebelum ? h.next_cursor : null
  } while (kursor)
  for (const k of semua.values())
    if (k.entity_type === "bundle_price_option") slugPaket.add(k.slug)
  return [...semua.values()]
    .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))
    .map(jadiKartu)
}

async function jadiVarian(
  v: VarianScalev,
  jumlahOpsi: number,
  tersedia: boolean
): Promise<Varian> {
  const opsi = [v.option1_value, v.option2_value, v.option3_value]
    .slice(0, jumlahOpsi)
    .map((o) => o ?? "")
  const stok = await ambil<Ketersediaan>(
    `/variants/${v.id}/availability`
  ).catch(() => null)
  return {
    id: String(v.id),
    idUnik: v.unique_id ?? undefined,
    nama: opsi.filter(Boolean).join(", ") || v.name || "Standar",
    opsi,
    harga: Number(v.price ?? 0),
    sku: v.sku ?? undefined,
    berat: v.weight ?? undefined,
    gambar: v.images,
    stok: stok
      ? stok.available
        ? stok.stock_status
        : "out_of_stock"
      : tersedia
        ? "in_stock"
        : "out_of_stock",
    sisa: stok?.available_qty ?? null,
  }
}

export async function ambilRincian(slug: string): Promise<Produk> {
  const paket = slugPaket.has(slug)
  const r = await ambil<Rincian>(
    `/${paket ? "bundle-price-options" : "products"}/${encodeURIComponent(slug)}`
  )
  const dasar = { ...jadiKartu(r), belumLengkap: false }
  if (paket)
    return {
      ...dasar,
      deskripsi: r.rich_description ?? "",
      beragam: false,
      varian: [
        {
          id: `paket-${r.bundle_price_option_id}`,
          nama: "Paket",
          opsi: [],
          harga: Number(r.price ?? r.price_range?.min ?? 0),
          stok: r.in_stock ? "in_stock" : "out_of_stock",
          sisa: null,
        },
      ],
      isiPaket: r.bundlelines?.map((b) => ({
        nama: [b.product_name, b.variant_name].filter(Boolean).join(", "),
        jumlah: b.quantity,
      })),
    }

  const aktif = (r.variants ?? []).filter((v) => v.is_active !== false)
  // Beberapa varian tanpa nama opsi: tampilkan sebagai satu pilihan "Pilihan".
  const tanpaOpsi = aktif.length > 1 && !dasar.namaOpsi.length
  let varian = await Promise.all(
    aktif.map((v) => jadiVarian(v, dasar.namaOpsi.length, r.in_stock))
  )
  if (tanpaOpsi)
    varian = varian.map((v, i) => {
      const nama =
        aktif[i].option1_value ||
        aktif[i].name ||
        aktif[i].fullname ||
        `Pilihan ${i + 1}`
      return { ...v, nama, opsi: [nama] }
    })
  const fotoVarian = aktif.flatMap((v) => v.images ?? [])
  return {
    ...dasar,
    deskripsi:
      r.rich_description ??
      aktif.find((v) => v.rich_description)?.rich_description ??
      "",
    gambar:
      dasar.gambar[0] === TANPA_FOTO && fotoVarian.length
        ? [...new Set(fotoVarian)]
        : dasar.gambar,
    namaOpsi: tanpaOpsi ? ["Pilihan"] : dasar.namaOpsi,
    beragam: varian.length > 1,
    varian,
    tersedia: varian.some((v) => v.stok !== "out_of_stock"),
  }
}
