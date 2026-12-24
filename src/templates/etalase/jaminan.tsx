import {
  Banknote,
  CreditCard,
  Landmark,
  type LucideIcon,
  QrCode,
  ShieldCheck,
  Truck,
  Undo2,
  Wallet,
} from "lucide-react"

import { toko } from "@/toko.config"

const ikonJaminan: Record<string, LucideIcon> = {
  garansi: ShieldCheck,
  ongkir: Truck,
  refund: Undo2,
  cod: Banknote,
}

// Janji toko. Teks dan pilihannya diatur di toko.config.ts.
export function Jaminan({ ringkas = false }: { ringkas?: boolean }) {
  return (
    <ul
      className={
        ringkas
          ? "grid gap-x-5 gap-y-4 sm:grid-cols-2"
          : "grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-x-8"
      }
    >
      {toko.jaminan.map((j) => {
        const Ikon = ikonJaminan[j.ikon] ?? ShieldCheck
        return (
          <li
            key={j.judul}
            className={`flex gap-3 ${ringkas ? "items-start" : "flex-col sm:flex-row sm:items-center sm:gap-4"}`}
          >
            <span
              className={`grid shrink-0 place-items-center rounded-full bg-sorot text-foreground ${ringkas ? "size-10" : "size-12"}`}
            >
              <Ikon
                className={ringkas ? "size-5" : "size-6"}
                aria-hidden="true"
              />
            </span>
            <span className="min-w-0 text-[15px] leading-snug">
              <span className="block font-semibold">{j.judul}</span>
              <span className="text-muted-foreground">{j.teks}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

const ikonBayar: Record<string, LucideIcon> = {
  QRIS: QrCode,
  "Virtual account": CreditCard,
  "E-wallet": Wallet,
  "Transfer bank": Landmark,
  COD: Banknote,
}

export function IkonBayar({ nama }: { nama: string }) {
  const Ikon = ikonBayar[nama] ?? CreditCard
  return <Ikon className="size-5.5 shrink-0" aria-hidden="true" />
}

const namaLogo: Record<string, string> = {
  qris: "QRIS",
  bca: "BCA",
  mandiri: "Mandiri",
  bri: "BRI",
  bni: "BNI",
  gopay: "GoPay",
  ovo: "OVO",
  dana: "DANA",
}

// Ikon atau logo untuk satu metode dari Scalev, misalnya "va_bca".
export function IkonMetode({ kode }: { kode: string }) {
  const nama = kode.replace(/^va_/, "")
  if (nama in namaLogo) return <LogoBayar logo={[nama]} />
  const jenis = kode.startsWith("va_")
    ? "Virtual account"
    : kode === "cod"
      ? "COD"
      : kode === "bank_transfer"
        ? "Transfer bank"
        : kode === "card"
          ? "Kartu"
          : "E-wallet"
  return <IkonBayar nama={jenis} />
}

export function LogoBayar({ logo }: { logo: readonly string[] }) {
  return logo.map((l) => (
    <span
      key={l}
      className="inline-grid h-8 w-13 place-items-center rounded-md border bg-white px-1.5 sm:w-14"
    >
      <img
        src={`${import.meta.env.BASE_URL}pembayaran/${l}.svg`}
        alt={namaLogo[l] ?? l}
        className="max-h-5 w-full object-contain"
      />
    </span>
  ))
}
