import { type Lokasi, mintaAkun } from "@/core/akun"
import { rupiah } from "@/core/format"
import type { Baris } from "@/core/keranjang"
import { angka, type Pesanan, terjemahkan } from "@/core/pesanan"
import { minta, type Uang } from "@/core/scalev"

// Checkout Scalev: https://dev.scalev.com/docs/storefront-api-checkout-payments
// Harga, ongkir, dan biaya selalu dihitung Scalev, bukan oleh website ini.
type Barang =
  | { type: "variant"; variant_id: number | string; quantity: number }
  | {
      type: "bundle_price_option"
      bundle_price_option_id: number
      quantity: number
    }

export const jadiBarang = (baris: Baris[]): Barang[] =>
  baris.map(({ varian: { id }, jumlah: quantity }) =>
    id.startsWith("paket-")
      ? {
          type: "bundle_price_option",
          bundle_price_option_id: Number(id.slice(6)),
          quantity,
        }
      : // ID contoh berupa teks, ID Scalev selalu angka.
        { type: "variant", variant_id: Number(id) || id, quantity }
  )

type Metode = { code: string; label: string; enabled: boolean }
export const ambilMetode = async () =>
  (await minta<{ data: Metode[] }>("/public/payment-methods")).data.filter(
    (m) => m.enabled
  )

export const cariLokasi = async (kata: string) =>
  (
    await minta<{ data: (Lokasi & { display: string })[] }>(
      `/public/locations?search=${encodeURIComponent(kata)}`
    )
  ).data

export const ambilKodePos = async (id: number) =>
  (
    await minta<{ data: { postal_code: string }[] }>(
      `/public/locations/${id}/postal-codes`
    )
  ).data.map((k) => k.postal_code)

export type Kurir = {
  courier_service_id: number
  courier_name?: string
  courier_code: string
  name: string
  cost: Uang
  etd: string | null
  warehouse_unique_id: string
  courier_aggregator_code: string | null
}
export const kunciKurir = (k: Kurir) =>
  [k.courier_service_id, k.warehouse_unique_id, k.courier_aggregator_code].join(
    "|"
  )

export type Tujuan = { location_id: number; postal_code: string }
type Dasar = {
  items: Barang[]
  destination?: Tujuan
  payment_method: string
}

export const ambilKurir = async (isi: Dasar) =>
  (
    await minta<{ data: Kurir[] }>("/public/checkout/shipping-options", {
      metode: "POST",
      isi,
      batas: 30000,
    })
  ).data.sort((a, b) => Number(a.cost ?? 0) - Number(b.cost ?? 0))

const pilihanKurir = (k?: Kurir) =>
  k && {
    courier_service_id: k.courier_service_id,
    warehouse_unique_id: k.warehouse_unique_id,
    courier_aggregator_code: k.courier_aggregator_code,
  }

export type Ringkasan = {
  product_price: Uang
  shipping_cost: Uang
  other_income: Uang
  other_income_name: string | null
  service_fee: Uang
  gross_revenue: Uang
}
// Kode voucher yang tidak berlaku tidak memotong apa pun.
export const hitung = (isi: Dasar, kurir?: Kurir, kode?: string) =>
  minta<Ringkasan>("/public/checkout/summary", {
    metode: "POST",
    isi: {
      ...isi,
      ...pilihanKurir(kurir),
      ...(kode && { discount_code_code: kode }),
    },
    batas: 30000,
  })

// Potongan = selisih antara jumlah semua biaya dan total dari Scalev.
export const potonganVoucher = (r: Ringkasan) =>
  Math.max(
    0,
    angka(r.product_price) +
      angka(r.shipping_cost) +
      angka(r.other_income) +
      angka(r.service_fee) -
      angka(r.gross_revenue)
  )

// Scalev menyimpan kode dengan huruf besar tanpa spasi.
export const rapikanKode = (kode: string) =>
  kode.replace(/\s+/g, "").toUpperCase()

export type CekVoucher = {
  is_eligible: boolean
  discount_code: { minimum_revenue?: Uang } | null
  eligibility_details: Record<string, unknown>
}
export const cekVoucher = (kode: string, isi: Dasar, kurir?: Kurir) =>
  minta<CekVoucher>("/public/discount-codes/check", {
    metode: "POST",
    isi: { ...isi, ...pilihanKurir(kurir), code: kode },
    batas: 30000,
  })

export function alasanVoucher({
  is_eligible,
  discount_code,
  eligibility_details: d,
}: CekVoucher) {
  if (is_eligible) return ""
  if (!discount_code) return "Kode voucher tidak ditemukan."
  const minimal = angka(discount_code.minimum_revenue)
  const alasan: [string, string][] = [
    ["is_enabled", "Voucher ini sedang tidak aktif."],
    ["is_expiry_check", "Voucher ini sudah kedaluwarsa."],
    ["is_usage_limit_check", "Kuota voucher ini sudah habis."],
    [
      "is_minimum_revenue_check",
      minimal
        ? `Voucher ini untuk belanja mulai ${rupiah(minimal)}.`
        : "Belanjamu belum mencapai batas minimal voucher ini.",
    ],
    [
      "is_limited_to_payment_methods_check",
      "Voucher ini tidak berlaku untuk cara bayar yang dipilih.",
    ],
    ["is_limited_to_pages_check", "Voucher ini bukan untuk toko ini."],
    ["is_storefront_use_discount", "Toko ini belum menerima voucher."],
  ]
  return (
    alasan.find(([k]) => d[k] === false)?.[1] ??
    "Voucher ini tidak bisa dipakai untuk pesanan ini."
  )
}

type Umum = {
  items: Barang[]
  payment_method: string
  notes?: string
  discount_code_code?: string
}
type Tamu = {
  customer_name: string
  customer_email: string
  customer_phone?: string
  shipping_address?: string
  lokasi?: Lokasi
  postal_code?: string
}

export async function pesanTamu(
  umum: Umum,
  { lokasi, postal_code, ...tamu }: Tamu,
  kurir?: Kurir
): Promise<Pesanan> {
  return terjemahkan(
    await minta("/public/checkout", {
      metode: "POST",
      batas: 60000,
      isi: {
        ...umum,
        ...tamu,
        ...(lokasi && {
          shipping_location_id: lokasi.id,
          shipping_subdistrict: lokasi.subdistrict_name,
          shipping_city: lokasi.city_name,
          shipping_province: lokasi.province_name,
          shipping_postal_code: postal_code,
        }),
        ...pilihanKurir(kurir),
      },
    })
  )
}

export const pesanAkun = async (
  umum: Umum,
  address_id?: string,
  kurir?: Kurir
): Promise<Pesanan> =>
  terjemahkan(
    await mintaAkun("/checkout", {
      metode: "POST",
      batas: 60000,
      isi: {
        ...umum,
        ...(address_id && { address_id }),
        ...pilihanKurir(kurir),
      },
    })
  )
