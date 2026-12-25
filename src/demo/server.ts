import type { Lokasi } from "@/core/akun"
import { GalatScalev } from "@/core/scalev"
import { akunDemo } from "@/demo/akun"
import { produkContoh } from "@/demo/produk"
import { templateAktif, toko } from "@/toko.config"

// Server tiruan untuk mode demo. Bentuk jawabannya mengikuti Scalev, jadi
// halaman toko tidak perlu tahu sedang memakai data contoh atau data asli.
// Tidak ada yang dikirim ke internet. Datanya hilang saat tab ditutup.
const lokasi: (Lokasi & { pos: string })[] = [
  [1, "Gambir", "Kota Jakarta Pusat", "DKI Jakarta", "10110"],
  [2, "Coblong", "Kota Bandung", "Jawa Barat", "40132"],
  [3, "Gubeng", "Kota Surabaya", "Jawa Timur", "60281"],
].map(([id, subdistrict_name, city_name, province_name, pos]) => ({
  id: Number(id),
  subdistrict_name: String(subdistrict_name),
  city_name: String(city_name),
  province_name: String(province_name),
  pos: String(pos),
}))

const kurir = [
  { id: 1, name: "Reguler", etd: "2-4", cost: 18000 },
  { id: 2, name: "Kilat", etd: "1", cost: 34000 },
]
const metode = [
  ["qris", "QRIS"],
  ["va_bca", "BCA Virtual Account"],
  ["va_mandiri", "Mandiri Virtual Account"],
  ["bank_transfer", "Transfer bank"],
  ["cod", "COD"],
]

type Isi = Record<string, unknown>
type Butir = { variant_id: string; quantity: number }

function barisPesanan(items: Butir[]) {
  return items.map((i) => {
    for (const p of produkContoh) {
      const v = p.varian.find((x) => x.id === i.variant_id)
      if (v)
        return {
          quantity: i.quantity,
          product_name: p.nama,
          variant_option1_value: v.opsi[0],
          variant_option2_value: v.opsi[1],
          variant_price: v.harga,
        }
    }
    throw new GalatScalev(400, "barang tidak ditemukan")
  })
}

// Voucher contoh untuk mode demo: potongan 10% dari harga barang.
const VOUCHER = "CONTOH10"

function harga(items: Butir[], idKurir?: unknown, kode?: unknown) {
  const barang = barisPesanan(items).reduce(
    (n, b) => n + b.variant_price * b.quantity,
    0
  )
  const k = kurir.find((x) => x.id === Number(idKurir))
  const kirim =
    !k || (k.id === 1 && barang >= toko.gratisOngkirMulai) ? 0 : k.cost
  const o = toko.voucherOngkir
  const potongan =
    kode === VOUCHER
      ? Math.round(barang / 10)
      : o && kode === o.kode && barang + kirim >= o.minimal
        ? Math.min(kirim, o.potongan)
        : 0
  return {
    product_price: barang,
    shipping_cost: kirim,
    other_income: 0,
    other_income_name: null,
    service_fee: 0,
    gross_revenue: barang + kirim - potongan,
  }
}

const alamatContoh = {
  id: 1,
  name: "Pembeli Contoh",
  phone: "0812-0000-0000",
  address: "Jalan Contoh No. 1",
  postal_code: lokasi[0].pos,
  location: lokasi[0],
}

function pesananContoh(
  id: number,
  items: [string, number][],
  sisa: Isi & { courier: number }
) {
  const butir = items.map(([variant_id, quantity]) => ({
    variant_id,
    quantity,
  }))
  return {
    id: `contoh-${id}`,
    secret_slug: `contoh-${id}`,
    order_id: `CONTOH-100${id}`,
    ...harga(butir, sisa.courier),
    orderlines: barisPesanan(butir),
    courier_service: { name: kurir[sisa.courier - 1].name },
    destination_address: { ...alamatContoh, ...lokasiTeks(lokasi[0]) },
    ...sisa,
  }
}
const lokasiTeks = (l: Lokasi) => ({
  subdistrict: l.subdistrict_name,
  city: l.city_name,
  province: l.province_name,
})

// Barang di pesanan dan langganan contoh, mengikuti isi toko yang aktif.
const rutin = templateAktif === "rutin"
const contoh: {
  baru: [string, number][]
  dikirim: [string, number][]
  selesai: [string, number][]
  langganan: string
} = rutin
  ? {
      baru: [
        ["NIA-1", 1],
        ["SPF-1", 2],
      ],
      dikirim: [["CRM-1", 1]],
      selesai: [["GPR-1", 3]],
      langganan: "Gel Pembersih Bulanan",
    }
  : {
      baru: [
        ["LMP-1", 1],
        ["VSP-2", 2],
      ],
      dikirim: [["KRS-1", 1]],
      selesai: [["LLN-1", 3]],
      langganan: "Lilin Aroma Bulanan",
    }

const awal = () => ({
  profil: {
    name: "Pembeli Contoh",
    email: akunDemo.email,
    phone: "0812-0000-0000",
  },
  alamat: [alamatContoh] as (typeof alamatContoh)[],
  langganan: [
    {
      id: "langganan-1",
      subscription_id: "SUB-CONTOH-1",
      status: "active",
      interval: "month",
      interval_count: 1,
      current_period_start: "2026-12-10T10:00:00+07:00",
      current_period_end: "2027-01-10T10:00:00+07:00",
      is_cancel_at_period_end: false,
      subscription_items: [
        {
          id: "isi-1",
          quantity: 1,
          unit_price: 75000,
          variant: { name: "Bulanan", product_name: contoh.langganan },
        },
      ],
    },
  ],
  pesanan: [
    pesananContoh(3, contoh.baru, {
      courier: 1,
      status: "pending",
      payment_status: "unpaid",
      payment_method: "qris",
      created_at: "2026-12-22T10:15:00+07:00",
    }),
    pesananContoh(2, contoh.dikirim, {
      courier: 1,
      status: "shipped",
      payment_status: "paid",
      payment_method: "va_bca",
      created_at: "2026-12-18T09:20:00+07:00",
      paid_time: "2026-12-18T09:32:00+07:00",
      shipped_time: "2026-12-20T14:05:00+07:00",
      shipment_receipt: "RESI-CONTOH-1002",
      status_history: [
        { status: "pending", at: "2026-12-18T09:20:00+07:00" },
        { status: "confirmed", at: "2026-12-18T09:32:00+07:00" },
        { status: "in_process", at: "2026-12-19T08:10:00+07:00" },
        { status: "shipped", at: "2026-12-20T14:05:00+07:00" },
      ],
      shipment_status_history: [
        {
          status: "picked_up",
          description: "Paket diambil kurir",
          timestamp_source: "2026-12-20T14:05:00+07:00",
        },
        {
          status: "in_transit",
          description: "Paket tiba di gudang Bandung",
          timestamp_source: "2026-12-21T07:40:00+07:00",
        },
      ],
    }),
    pesananContoh(1, contoh.selesai, {
      courier: 2,
      status: "completed",
      payment_status: "paid",
      payment_method: "bank_transfer",
      created_at: "2026-11-28T19:40:00+07:00",
      paid_time: "2026-11-28T20:10:00+07:00",
      shipped_time: "2026-11-29T13:00:00+07:00",
      completed_time: "2026-12-02T11:25:00+07:00",
      shipment_receipt: "RESI-CONTOH-1001",
    }),
  ] as Isi[],
})

// Dibedakan supaya pesanan mebel tidak muncul di toko skincare.
const KUNCI = rutin ? "toko-demo-server-rutin" : "toko-demo-server"
let data = awal()
try {
  data = { ...data, ...JSON.parse(sessionStorage.getItem(KUNCI) ?? "{}") }
} catch {
  // Pakai data awal.
}
function simpan() {
  try {
    sessionStorage.setItem(KUNCI, JSON.stringify(data))
  } catch {
    // Penyimpanan diblokir: data bertahan sampai halaman ditutup.
  }
}

const token = { access: "demo", refresh: "demo" }

export async function layani(
  cara: string,
  alamat: string,
  badan: unknown,
  akses?: string
): Promise<unknown> {
  // Jeda kecil supaya tampilan "memuat" ikut terlihat.
  await new Promise((r) => setTimeout(r, 250))
  const url = new URL(alamat, "https://demo.invalid")
  const [, ruang, ...b] = url.pathname.split("/")
  const isi = (badan ?? {}) as Isi
  const daftar = <T>(d: T[]) => ({ data: d, is_paginated: false })
  const buat = () => {
    const id = Math.max(...data.pesanan.map((p) => +String(p.id).slice(7))) + 1
    const items = isi.items as Butir[]
    const tersimpan = data.alamat.find((a) => a.id === Number(isi.address_id))
    const l =
      tersimpan?.location ??
      lokasi.find((x) => x.id === Number(isi.shipping_location_id))
    const baru = {
      id: `contoh-${id}`,
      secret_slug: `contoh-${id}`,
      order_id: `CONTOH-100${id}`,
      status: "pending",
      payment_status: "unpaid",
      payment_method: isi.payment_method,
      created_at: new Date().toISOString(),
      ...harga(items, isi.courier_service_id, isi.discount_code_code),
      discount_code_discount:
        harga(items, isi.courier_service_id).gross_revenue -
        harga(items, isi.courier_service_id, isi.discount_code_code)
          .gross_revenue,
      orderlines: barisPesanan(items),
      courier_service: {
        name: kurir.find((k) => k.id === Number(isi.courier_service_id))?.name,
      },
      destination_address: {
        name: tersimpan?.name ?? isi.customer_name,
        phone: tersimpan?.phone ?? isi.customer_phone,
        address: tersimpan?.address ?? isi.shipping_address,
        postal_code: tersimpan?.postal_code ?? isi.shipping_postal_code,
        ...(l && lokasiTeks(l)),
      },
    }
    data = { ...data, pesanan: [baru, ...data.pesanan] }
    simpan()
    return baru
  }

  if (ruang === "public") {
    if (b[0] === "payment-methods")
      return daftar(
        metode.map(([code, label]) => ({ code, label, enabled: true }))
      )
    if (b[0] === "locations" && b[2])
      return daftar(
        lokasi
          .filter((l) => l.id === Number(b[1]))
          .map((l) => ({ postal_code: l.pos }))
      )
    if (b[0] === "locations") {
      const q = (url.searchParams.get("search") ?? "").toLowerCase()
      return daftar(
        lokasi
          .map((l) => ({
            ...l,
            display: Object.values(lokasiTeks(l)).join(", "),
          }))
          .filter((l) => l.display.toLowerCase().includes(q))
      )
    }
    if (b[0] === "discount-codes") {
      const ada = isi.code === VOUCHER || isi.code === toko.voucherOngkir?.kode
      const total = (kode?: unknown) =>
        harga(isi.items as Butir[], isi.courier_service_id, kode).gross_revenue
      const potongan = total() - total(isi.code)
      return {
        is_eligible: potongan > 0,
        discount_code: ada ? { code: isi.code } : null,
        eligibility_details: ada
          ? { is_minimum_revenue_check: potongan > 0 }
          : { reason: "discount_code_not_found" },
        discount_code_discount: potongan,
      }
    }
    if (b[0] === "checkout") {
      if (b[1] === "summary")
        return harga(
          isi.items as Butir[],
          isi.courier_service_id,
          isi.discount_code_code
        )
      if (!b[1]) return buat()
      const items = isi.items as Butir[]
      return daftar(
        kurir.map((k) => ({
          courier_service_id: k.id,
          courier_code: "contoh",
          name: k.name,
          etd: k.etd,
          cost: harga(items, k.id).shipping_cost,
          warehouse_unique_id: "gudang-contoh",
          courier_aggregator_code: null,
        }))
      )
    }
    if (b[0] === "orders") {
      const p = data.pesanan.find((x) => x.secret_slug === b[1])
      if (!p) throw new GalatScalev(404)
      const kode = String(p.payment_method)
      return {
        ...p,
        pg_payment_info:
          kode === "qris"
            ? { qr_string: "QRIS CONTOH, BUKAN PEMBAYARAN" }
            : kode.startsWith("va_")
              ? {
                  payment_method: {
                    virtual_account: {
                      channel_properties: {
                        virtual_account_number: "0000 0000 0000",
                        customer_name: "Pembeli Contoh",
                      },
                    },
                  },
                }
              : {},
        customer: { email: data.profil.email },
        store: {
          name: "Toko Contoh",
          payment_accounts: [
            {
              method: "bank_transfer",
              account_holder: "Toko Contoh",
              account_number: "000-000-0000",
              financial_entity: { name: "Bank Contoh" },
            },
          ],
        },
      }
    }
    if (b[0] === "auth") {
      if (b[1] === "login") {
        if (
          String(isi.email).toLowerCase() !== akunDemo.email ||
          isi.password !== akunDemo.sandi
        )
          throw new GalatScalev(401)
        return { message: "OTP" }
      }
      if (b[1] === "otp") {
        if (isi.otp !== akunDemo.otp) throw new GalatScalev(401)
        return token
      }
      return b[2] === "refresh" ? token : undefined
    }
  }

  if (ruang === "customers" && akses === token.access) {
    const [, bagian, id] = b
    if (!bagian) {
      if (cara === "PATCH") {
        data = { ...data, profil: { ...data.profil, ...isi } }
        simpan()
      }
      return { customer: data.profil }
    }
    if (bagian === "addresses") {
      if (cara === "GET") return daftar(data.alamat)
      if (cara === "DELETE") {
        data = {
          ...data,
          alamat: data.alamat.filter((a) => a.id !== Number(id)),
        }
        simpan()
        return undefined
      }
      const { location_id, ...sisa } = isi
      const baru = {
        ...(sisa as typeof alamatContoh),
        id: id ? Number(id) : Math.max(0, ...data.alamat.map((a) => a.id)) + 1,
        location: lokasi.find((l) => l.id === Number(location_id)) ?? lokasi[0],
      }
      data = {
        ...data,
        alamat: id
          ? data.alamat.map((a) => (a.id === baru.id ? baru : a))
          : [...data.alamat, baru],
      }
      simpan()
      return baru
    }
    if (bagian === "subscriptions") {
      if (!id) return daftar(data.langganan)
      const l = data.langganan.find((x) => x.id === id)
      if (!l) throw new GalatScalev(404)
      const aksi = b[3]
      if (!aksi) return l
      const baru = { ...l, is_cancel_at_period_end: aksi === "cancel" }
      data = {
        ...data,
        langganan: data.langganan.map((x) => (x.id === id ? baru : x)),
      }
      simpan()
      return baru
    }
    if (bagian === "checkout") return buat()
    if (bagian === "orders") {
      if (!id) return daftar(data.pesanan)
      const p = data.pesanan.find((x) => x.id === id)
      if (p) return p
      throw new GalatScalev(404)
    }
    return undefined
  }
  throw new GalatScalev(ruang === "customers" ? 401 : 404)
}
