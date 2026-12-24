import { semuaProduk } from "@/core/katalog"
import { minta, type Uang } from "@/core/scalev"

// Bentuk pesanan dari Scalev, untuk pembeli tamu maupun yang sudah masuk.
type Objek = Record<string, unknown>
type PesananScalev = {
  secret_slug: string
  order_id: string
  status: string
  payment_status?: string | null
  payment_method: string
  public_order_url?: string | null
  redirect_url?: string | null
  created_at?: string | null
  draft_time?: string | null
  paid_time?: string | null
  shipped_time?: string | null
  completed_time?: string | null
  payment_expiration_at?: string | null
  shipment_receipt?: string | null
  status_history?: { at?: string | null; status?: string | null }[] | null
  shipment_status_history?: Objek[] | null
  customer?: { email?: string | null } | null
  courier_service?: {
    name?: string | null
    courier?: { name?: string | null } | null
  } | null
  product_price: Uang
  product_discount?: Uang
  discount_code_discount?: Uang
  unique_code_discount?: Uang
  shipping_cost: Uang
  shipping_discount?: Uang
  other_income?: Uang
  other_income_name?: string | null
  service_fee?: Uang
  gross_revenue: Uang
  epayment_provider?: string | null
  pg_payment_info?: Objek | null
  orderlines: {
    quantity?: number
    product_name?: string | null
    variant_option1_value?: string | null
    variant_option2_value?: string | null
    variant_option3_value?: string | null
    variant_price?: Uang
  }[]
  store?: {
    name?: string | null
    payment_accounts?: {
      account_holder?: string | null
      account_number?: string | null
      method?: string | null
      financial_entity?: { name?: string | null } | null
    }[]
  } | null
  destination_address?: {
    name?: string | null
    phone?: string | null
    address?: string | null
    subdistrict?: string | null
    city?: string | null
    province?: string | null
    postal_code?: string | null
  } | null
}

export type Pembayaran = {
  qr?: string
  nomor?: string // nomor virtual account atau kode bayar
  atasNama?: string
  tautan?: string
  tombol?: boolean // tautan dibuka langsung, bukan dijadikan kode QR
  kodePerusahaan?: string // dipakai Mandiri dan BSI
}

export type Pesanan = {
  slug: string
  nomor: string
  status: string
  lunas: boolean
  batal: boolean
  metode: string
  dibuat?: string
  dibayar?: string
  dikirim?: string
  selesai?: string
  batasBayar?: string
  resi?: string
  kurir: string
  riwayat: { status: string; waktu: string }[] // terlama dulu, status = kode Scalev
  riwayatPaket: { teks: string; waktu?: string }[] // dari kurir, terbaru dulu
  email: string
  namaToko: string
  barang: {
    nama: string
    pilihan: string
    jumlah: number
    harga: number
    gambar?: string
    posisi?: string
    slug?: string
  }[]
  biaya: [string, number][]
  total: number
  penerima: string
  bayar: Pembayaran
  rekening: { bank: string; nomor: string; nama: string }[]
  tautan?: string // halaman pesanan buatan Scalev
  tujuan?: string // langkah berikutnya yang dipilih Scalev
}

export const angka = (n?: Uang) => Number(n ?? 0) || 0

// Alamat dari luar tidak boleh menjalankan skrip.
export function tautanAman(u: unknown) {
  if (typeof u !== "string" || !URL.canParse(u)) return undefined
  return /^(javascript|data|vbscript|blob|file):$/.test(new URL(u).protocol)
    ? undefined
    : u
}

const bank: Record<string, string> = {
  bsi: "BSI",
  bca: "BCA",
  bni: "BNI",
  bri: "BRI",
  bnc: "BNC",
  btn: "BTN",
  ocbc: "OCBC",
  bjb: "BJB",
  cimb: "CIMB Niaga",
}
const namaMetode: Record<string, string> = {
  qris: "QRIS",
  cod: "COD",
  bank_transfer: "Transfer bank",
  card: "Kartu kredit atau debit",
  payment_link: "Halaman bayar Scalev",
  invoice: "Halaman bayar",
  gopay: "GoPay",
  ovo: "OVO",
  dana: "DANA",
  shopeepay: "ShopeePay",
  linkaja: "LinkAja",
  alfamart: "Alfamart",
}
const rapi = (s: string) =>
  s.replaceAll("_", " ").replace(/\b\w/g, (h) => h.toUpperCase())

export const labelMetode = (kode: string) =>
  kode.startsWith("va_")
    ? `Virtual account ${bank[kode.slice(3)] ?? rapi(kode.slice(3))}`
    : (namaMetode[kode] ?? rapi(kode))

const namaStatus: Record<string, string> = {
  draft: "Baru dibuat",
  pending: "Menunggu diproses",
  confirmed: "Dikonfirmasi",
  in_process: "Diproses",
  ready: "Siap dikirim",
  shipped: "Dikirim",
  completed: "Selesai",
  rts: "Dikembalikan ke toko",
  canceled: "Dibatalkan",
  closed: "Ditutup",
}

const gali = (o: unknown, jalur: string) =>
  jalur
    .split(".")
    .reduce<unknown>((x, k) => (x as Objek | null | undefined)?.[k], o)
const teks = (o: unknown, ...jalur: string[]) =>
  jalur
    .map((j) => gali(o, j))
    .find((x): x is string => typeof x === "string" && x !== "")

export const diPonsel = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

// Pemetaan mengikuti https://dev.scalev.com/docs/storefront-api-checkout-payments
// Kolom DOKU belum ada di dokumentasi. Namanya diambil dari jawaban API asli
// dan dari halaman pesanan resmi Scalev.
function infoBayar(info: unknown, penyedia?: string | null): Pembayaran {
  const doku = penyedia === "doku"
  const va = "payment_method.virtual_account.channel_properties"
  const gerai = "payment_method.over_the_counter.channel_properties"
  const aksi = gali(info, "actions")
  const daftar = Array.isArray(aksi) ? (aksi as Objek[]) : []
  const urutan = diPonsel() ? ["WEB", "DEEPLINK"] : ["MOBILE", "DEEPLINK"]
  const dariAksi =
    urutan
      .map((t) => daftar.find((a) => a.url_type === t)?.url)
      .find((u) => u) ?? daftar.find((a) => a.url)?.url
  return {
    qr: teks(
      info,
      "doku_qris.qr_content",
      "qr_string",
      "payment_method.qr_code.channel_properties.qr_string"
    ),
    nomor: teks(
      info,
      "va_number",
      `${va}.virtual_account_number`,
      `${gerai}.payment_code`
    ),
    atasNama: teks(
      info,
      "va_name",
      `${va}.customer_name`,
      `${gerai}.customer_name`
    ),
    kodePerusahaan: doku ? teks(info, "partner_service_id")?.trim() : undefined,
    tombol: doku,
    tautan: tautanAman(
      dariAksi ?? teks(info, "invoice_url", "redirect_url", "payment_url")
    ),
  }
}

function jadiPesanan(o: PesananScalev): Pesanan {
  const a = o.destination_address
  const potongan =
    angka(o.product_discount) +
    angka(o.discount_code_discount) +
    angka(o.unique_code_discount)
  const lainnya: [string, number][] = [
    ["Potongan", -potongan],
    [o.other_income_name || "Biaya lain", angka(o.other_income)],
    ["Biaya layanan", angka(o.service_fee)],
  ]
  const riwayat = (o.status_history ?? [])
    .flatMap((r) =>
      r.at && r.status ? [{ status: r.status, waktu: r.at }] : []
    )
    .sort((x, y) => Date.parse(x.waktu) - Date.parse(y.waktu))
  const pada = (status: string) =>
    riwayat.findLast((r) => r.status === status)?.waktu
  const lunas = !!o.paid_time || o.payment_status === "paid"
  return {
    slug: o.secret_slug,
    nomor: o.order_id,
    status: namaStatus[o.status] ?? rapi(o.status),
    lunas,
    batal: ["canceled", "closed", "rts"].includes(o.status),
    metode: o.payment_method,
    dibuat: o.created_at ?? o.draft_time ?? undefined,
    dibayar: o.paid_time ?? undefined,
    // Pesanan tamu tidak membawa dua waktu ini, jadi diambil dari riwayat.
    dikirim: o.shipped_time ?? pada("shipped"),
    selesai: o.completed_time ?? pada("completed"),
    riwayat,
    riwayatPaket: (o.shipment_status_history ?? [])
      .flatMap((r) => {
        const isi = teks(r, "description", "status")
        const waktu = teks(r, "timestamp_source")
        // Waktu dari kurir tidak selalu berbentuk tanggal yang bisa dibaca.
        const sah = waktu && !Number.isNaN(Date.parse(waktu))
        return isi ? [{ teks: isi, waktu: sah ? waktu : undefined }] : []
      })
      .sort(
        (x, y) =>
          (Date.parse(y.waktu ?? "") || 0) - (Date.parse(x.waktu ?? "") || 0)
      ),
    email: o.customer?.email ?? "",
    namaToko: o.store?.name ?? "",
    batasBayar: o.payment_expiration_at ?? undefined,
    resi: o.shipment_receipt ?? undefined,
    kurir: [o.courier_service?.courier?.name, o.courier_service?.name]
      .filter(Boolean)
      .join(" "),
    barang: o.orderlines.map((b) => {
      // Baris pesanan tidak membawa foto, jadi dicocokkan dengan katalog.
      const produk = semuaProduk.find((p) => p.nama === b.product_name)
      return {
        nama: b.product_name ?? "Barang",
        pilihan: [
          b.variant_option1_value,
          b.variant_option2_value,
          b.variant_option3_value,
        ]
          .filter(Boolean)
          .join(", "),
        jumlah: b.quantity ?? 1,
        harga: angka(b.variant_price),
        gambar: produk?.gambar[0],
        posisi: produk?.posisiGambar,
        slug: produk?.slug,
      }
    }),
    biaya: [
      ["Subtotal", angka(o.product_price)],
      ["Ongkir", angka(o.shipping_cost) - angka(o.shipping_discount)],
      ...lainnya.filter(([, n]) => n !== 0),
    ],
    total: angka(o.gross_revenue),
    penerima: [
      a?.name,
      a?.phone,
      a?.address,
      a?.subdistrict,
      a?.city,
      a?.province,
      a?.postal_code,
    ]
      .filter(Boolean)
      .join(", "),
    bayar: infoBayar(o.pg_payment_info, o.epayment_provider),
    rekening: (o.store?.payment_accounts ?? [])
      .filter((r) => r.method === "bank_transfer")
      .map((r) => ({
        bank: r.financial_entity?.name ?? "Bank",
        nomor: r.account_number ?? "",
        nama: r.account_holder ?? "",
      })),
    tautan: tautanAman(o.public_order_url),
    tujuan: tautanAman(o.redirect_url),
  }
}

export const terjemahkan = (o: unknown) => jadiPesanan(o as PesananScalev)

const jalur = (slug: string) => `/public/orders/${encodeURIComponent(slug)}`

export const ambilPesanan = async (slug: string) =>
  terjemahkan(await minta(jalur(slug)))

// Aman dipanggil berulang: Scalev mengembalikan instruksi bayar yang sama.
export const buatPembayaran = async (slug: string) =>
  terjemahkan(
    await minta(`${jalur(slug)}/payment`, { metode: "POST", batas: 40000 })
  )
