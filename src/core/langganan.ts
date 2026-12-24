import { mintaAkun, semuaHalaman } from "@/core/akun"
import { angka } from "@/core/pesanan"
import type { Uang } from "@/core/scalev"

// Langganan pelanggan: https://dev.scalev.com/docs/subscriptions-overview
type LanggananScalev = {
  id: string
  subscription_id?: string | null
  status: string
  interval?: string | null
  interval_count?: number | null
  current_period_start?: string | null
  current_period_end?: string | null
  is_cancel_at_period_end?: boolean | null
  subscription_items?: {
    id: string
    quantity?: number | null
    unit_price?: Uang
    price?: Uang // nama kolomnya di jawaban rincian
    variant?: { name?: string | null; product_name?: string | null } | null
  }[]
  // Hanya ada di jawaban rincian.
  latest_renewal_invoice?: {
    amount?: Uang
    due_date?: string | null
    order_id?: string | null
    paid_at?: string | null
    status?: string | null
  } | null
}

export type Langganan = {
  id: string
  nomor: string
  status: string
  aktif: boolean
  akanBerhenti: boolean
  periode: string
  mulai?: string
  sampai?: string
  total: number
  barang: { id: string; nama: string; pilihan: string; jumlah: number }[]
  tagihan?: { jumlah: number; batas?: string; idPesanan: string }
}

const namaStatus: Record<string, string> = {
  unactivated: "Menunggu pembayaran",
  active: "Aktif",
  canceled: "Berhenti",
  expired: "Berakhir",
  failed: "Gagal dimulai",
}
const satuan: Record<string, string> = {
  day: "hari",
  week: "minggu",
  month: "bulan",
  year: "tahun",
}

function jadiLangganan(l: LanggananScalev): Langganan {
  const barang = l.subscription_items ?? []
  const n = l.interval_count ?? 1
  const unit = satuan[l.interval ?? ""] ?? ""
  const t = l.latest_renewal_invoice
  const aktif = l.status === "active"
  return {
    id: l.id,
    nomor: l.subscription_id ?? "",
    status: namaStatus[l.status] ?? l.status,
    aktif,
    akanBerhenti: aktif && !!l.is_cancel_at_period_end,
    periode: unit && (n > 1 ? `per ${n} ${unit}` : `per ${unit}`),
    mulai: l.current_period_start ?? undefined,
    sampai: l.current_period_end ?? undefined,
    total: barang.reduce(
      (j, b) => j + angka(b.unit_price ?? b.price) * (b.quantity ?? 1),
      0
    ),
    barang: barang.map((b) => ({
      id: b.id,
      nama: b.variant?.product_name ?? b.variant?.name ?? "Langganan",
      pilihan: b.variant?.product_name ? (b.variant.name ?? "") : "",
      jumlah: b.quantity ?? 1,
    })),
    // Tagihan perpanjangan yang masih bisa dibayar.
    tagihan:
      aktif && t?.order_id && !t.paid_at && t.status === "pending"
        ? {
            jumlah: angka(t.amount),
            batas: t.due_date ?? undefined,
            idPesanan: t.order_id,
          }
        : undefined,
  }
}

const jalur = (id: string) => `/subscriptions/${encodeURIComponent(id)}`

export const ambilDaftarLangganan = async () =>
  (await semuaHalaman<LanggananScalev>("/subscriptions")).map(jadiLangganan)

export const ambilLangganan = async (id: string) =>
  jadiLangganan(await mintaAkun(jalur(id)))

// Berhenti berlaku di akhir masa yang sudah dibayar, dan bisa dibatalkan
// dengan "resume" sebelum tanggal itu.
export const ubahLangganan = (id: string, aksi: "cancel" | "resume") =>
  mintaAkun(`${jalur(id)}/${aksi}`, { metode: "POST" })
