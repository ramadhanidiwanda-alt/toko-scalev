import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { CekVoucher } from "@/core/checkout"
import { alasanVoucher, rapikanKode } from "@/core/checkout"
import { rupiah } from "@/core/format"
import { demo } from "@/core/scalev"
import { toko } from "@/toko.config"
import { Baris } from "./isian"

// Keterangan ongkir di keranjang, sebelum pembeli sampai ke checkout.
export function InfoOngkir({ subtotal }: { subtotal: number }) {
  const v = toko.voucherOngkir
  if (!v) return "Ongkir dihitung saat checkout."
  const gratis = `gratis ongkir sampai ${rupiah(v.potongan)}`
  return subtotal < v.minimal
    ? `Tambah ${rupiah(v.minimal - subtotal)} lagi untuk ${gratis}.`
    : `Kamu dapat ${gratis}, otomatis di checkout.`
}

// Kolom kode voucher di checkout. Yang memutuskan berlaku atau tidak: Scalev.
export function Voucher({
  kode,
  pasang,
  hasil,
  potongan,
  memuat,
  siap,
}: {
  kode: string
  pasang: (kode: string) => void
  hasil?: CekVoucher
  potongan: number
  memuat: boolean
  siap: boolean // alamat dan kurir sudah dipilih, jadi kode bisa dicek
}) {
  const [isian, setIsian] = useState("")
  const pakai = () => pasang(rapikanKode(isian))
  const berlaku = !!hasil?.is_eligible
  const ongkir = toko.voucherOngkir
  const otomatis = !!ongkir && kode === ongkir.kode
  const lepas = () => {
    // Melepas kode lain mengembalikan voucher ongkir toko.
    pasang(otomatis || !ongkir ? "" : ongkir.kode)
    setIsian("")
  }

  if (kode && (berlaku || !siap || memuat))
    return (
      <div className="flex items-center justify-between gap-3 border-t py-4">
        <p role="status" className="min-w-0 leading-snug">
          Voucher <strong className="break-all">{kode}</strong>
          <span className="block text-sm text-muted-foreground">
            {!siap
              ? otomatis
                ? `Gratis ongkir sampai ${rupiah(ongkir.potongan)}. Potongannya muncul setelah alamat dan kurir dipilih.`
                : "Dicek setelah alamat dan kurir dipilih."
              : memuat
                ? "Mengecek voucher…"
                : potongan
                  ? `Hemat ${rupiah(potongan)}${otomatis ? ", terpasang otomatis" : ""}`
                  : "Terpasang"}
          </span>
        </p>
        <button
          type="button"
          aria-label={`Lepas voucher ${kode}`}
          onClick={lepas}
          className="min-h-11 cursor-pointer px-2 text-sm font-medium text-primary underline underline-offset-4"
        >
          Lepas
        </button>
      </div>
    )

  return (
    <div className="border-t py-4">
      <Baris label="Kode voucher (opsional)" id="voucher">
        <div className="flex gap-2">
          <Input
            id="voucher"
            value={isian}
            onChange={(e) => setIsian(e.target.value)}
            onKeyDown={(e) => {
              // Enter memasang voucher, bukan membuat pesanan.
              if (e.key !== "Enter") return
              e.preventDefault()
              pakai()
            }}
            maxLength={60}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={!!(kode && hasil && !otomatis)}
            aria-describedby="voucher-pesan"
            className="h-12 min-w-0 bg-background px-3.5 text-base uppercase placeholder:normal-case md:text-base"
          />
          <Button
            type="button"
            variant="outline"
            className="h-12 px-5 font-semibold"
            disabled={!rapikanKode(isian)}
            onClick={pakai}
          >
            Pakai
          </Button>
        </div>
      </Baris>
      <p
        id="voucher-pesan"
        role="alert"
        className="mt-2 text-[15px] font-medium text-destructive empty:hidden"
      >
        {kode && hasil && !otomatis ? alasanVoucher(hasil) : ""}
      </p>
      {ongkir &&
        (otomatis ? (
          hasil?.eligibility_details.is_minimum_revenue_check === false && (
            <p className="mt-2 text-sm text-muted-foreground">
              Belanja mulai {rupiah(ongkir.minimal)} dapat gratis ongkir sampai{" "}
              {rupiah(ongkir.potongan)}.
            </p>
          )
        ) : (
          <button
            type="button"
            onClick={() => pasang(ongkir.kode)}
            className="min-h-11 cursor-pointer text-sm font-medium text-primary underline underline-offset-4"
          >
            Pakai voucher {ongkir.kode}
          </button>
        ))}
      {demo && (
        <p className="mt-2 text-sm text-muted-foreground">
          Mode demo: coba kode CONTOH10.
        </p>
      )}
    </div>
  )
}
