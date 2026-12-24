import type { Baris } from "@/core/keranjang"
import { demo, minta } from "@/core/scalev"
import { toko } from "@/toko.config"

// Pelacakan iklan lewat Scalev, dinyalakan di toko.config.ts.
// Dokumentasi: https://dev.scalev.com/docs/storefront-api-advertising-conversion-events
// Nama, email, dan nomor pembeli sengaja tidak dikirim.
type Penyedia = "meta" | "tiktok"
type Kejadian = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase"
type Barang = Pick<Baris, "produk" | "varian" | "jumlah">

// Kunjungan di komputer sendiri tidak dihitung supaya data iklan bersih.
const lokal = /^(localhost|127\.|\[::1\]|.*\.localhost$)/.test(
  location.hostname
)
const aktif = () => (demo || lokal ? [] : toko.pelacakan)

const bacaKuki = (nama: string) => {
  const isi = document.cookie
    .split("; ")
    .find((k) => k.startsWith(`${nama}=`))
    ?.slice(nama.length + 1)
  try {
    return isi && decodeURIComponent(isi)
  } catch {
    return undefined
  }
}
const tulisKuki = (nama: string, isi: string, hari: number) => {
  document.cookie = `${nama}=${encodeURIComponent(isi)}; Max-Age=${hari * 86400}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`
}

// Dipanggil sekali saat toko dibuka, sebelum alamatnya berganti.
export function catatAsalIklan() {
  const penyedia = aktif()
  const cari = new URLSearchParams(location.search)
  if (penyedia.includes("meta")) {
    const klik = cari.get("fbclid")
    if (klik) tulisKuki("_fbc", `fb.1.${Date.now()}.${klik}`, 90)
    if (!bacaKuki("_fbp"))
      tulisKuki(
        "_fbp",
        `fb.1.${Date.now()}.${Math.floor(Math.random() * 1e10)}`,
        90
      )
  }
  const klik = cari.get("ttclid")
  if (klik && penyedia.includes("tiktok")) tulisKuki("_ttclid", klik, 7)
}

export function isiKejadian(
  penyedia: Penyedia,
  kejadian: Kejadian,
  id: string,
  barang: Barang[],
  nilai: number
) {
  const kode = (b: Barang) => b.varian.idUnik ?? b.varian.id
  const tiktok = penyedia === "tiktok"
  const parameters = {
    content_type: "product",
    contents: barang.map((b) => ({
      [tiktok ? "content_id" : "id"]: kode(b),
      quantity: b.jumlah,
      [tiktok ? "price" : "item_price"]: b.varian.harga,
    })),
    value: nilai,
    currency: "IDR",
    ...(tiktok
      ? { content_id: barang[0] && kode(barang[0]) }
      : {
          content_ids: barang.map(kode),
          num_items: barang.reduce((n, b) => n + b.jumlah, 0),
        }),
  }
  const variants = barang.flatMap((b) =>
    b.varian.idUnik
      ? [{ variant_unique_id: b.varian.idUnik, quantity: b.jumlah }]
      : []
  )
  return {
    // Tanpa tanda tanya ke belakang, karena bisa berisi token.
    event_source_url: location.origin + location.pathname,
    referrer_url: document.referrer || undefined,
    ...(tiktok
      ? { user: { ttclid: bacaKuki("_ttclid"), ttp: bacaKuki("_ttp") } }
      : {
          user_data: {
            country: "id",
            fbc: bacaKuki("_fbc"),
            fbp: bacaKuki("_fbp"),
          },
        }),
    events: [
      {
        event_id: id,
        // TikTok menamai pembelian "CompletePayment".
        ...(tiktok
          ? { event: kejadian === "Purchase" ? "CompletePayment" : kejadian }
          : { event_name: kejadian }),
        parameters,
      },
    ],
    ...(variants.length && { variants }),
  }
}

// Gagal melacak tidak boleh mengganggu belanja, jadi galatnya hanya dicatat.
export function lacak(
  kejadian: Kejadian,
  barang: Barang[],
  pesanan?: { nomor: string; total: number }
) {
  const nilai =
    pesanan?.total ?? barang.reduce((n, b) => n + b.varian.harga * b.jumlah, 0)
  const acak = `${kejadian}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  for (const p of aktif()) {
    const nama =
      p === "tiktok" && kejadian === "Purchase" ? "CompletePayment" : kejadian
    const id = pesanan ? `${pesanan.nomor}-${nama}-FORM` : acak
    // Isinya disusun di dalam fungsi async supaya galat apa pun tertangkap.
    void (async () =>
      minta(`/public/analytics/${p}/events`, {
        metode: "POST",
        isi: isiKejadian(p, kejadian, id, barang, nilai),
      }))().catch((e: unknown) => console.warn("Pelacakan iklan gagal", e))
  }
}
