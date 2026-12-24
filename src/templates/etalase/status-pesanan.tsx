import { Check, X } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { tanggal } from "@/core/format"
import type { Pesanan } from "@/core/pesanan"

type Langkah = { nama: string; waktu?: string; sampai: boolean; akhir?: true }

const namaAkhir: Record<string, string> = {
  canceled: "Dibatalkan",
  closed: "Ditutup",
  rts: "Dikembalikan ke toko",
}

const perluKirim = (p: Pesanan) => !!(p.penerima || p.kurir)

function susunLangkah(p: Pesanan): Langkah[] {
  const cod = p.metode === "cod"
  const diproses = p.riwayat.find((r) =>
    ["in_process", "ready"].includes(r.status)
  )?.waktu
  // Status terakhir ikut dicek, karena riwayat dari Scalev bisa kosong.
  const langkah = (nama: string, waktu?: string, sampai = false): Langkah => ({
    nama,
    waktu,
    sampai: sampai || !!waktu,
  })
  const bayar = langkah("Pembayaran diterima", p.dibayar, p.lunas)
  const kirim = langkah("Dikirim", p.dikirim, p.status === "Dikirim")
  const semua = [
    langkah("Pesanan dibuat", p.dibuat, true),
    ...(cod ? [] : [bayar]),
    langkah(
      "Diproses",
      diproses,
      ["Diproses", "Siap dikirim"].includes(p.status)
    ),
    ...(perluKirim(p) ? [kirim] : []),
    ...(cod ? [bayar] : []),
    langkah("Selesai", p.selesai, p.status === "Selesai"),
  ]

  if (p.batal) {
    const akhir = p.riwayat.findLast((r) => r.status in namaAkhir)
    return [
      ...semua.filter((l) => l.waktu),
      {
        nama: akhir ? namaAkhir[akhir.status] : p.status,
        waktu: akhir?.waktu,
        sampai: true,
        akhir: true,
      },
    ]
  }

  // Langkah yang lebih jauh berarti langkah sebelumnya sudah lewat.
  // COD yang ditandai lunas lebih awal belum tentu sudah dikirim.
  const terjauh = semua.findLastIndex((l) => l.sampai && !(cod && l === bayar))
  // Pembayaran tidak ikut disimpulkan: hanya Scalev yang tahu uangnya masuk.
  return semua.map((l, i) => ({
    ...l,
    sampai: l.sampai || (l !== bayar && i < terjauh),
  }))
}

function SalinResi({ resi }: { resi: string }) {
  const [pesan, setPesan] = useState("Salin")
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(resi)
      setPesan("Tersalin")
    } catch {
      setPesan("Gagal menyalin")
    }
  }
  return (
    <Button
      variant="outline"
      className="h-11 px-4 font-semibold"
      onClick={() => void salin()}
    >
      <span aria-live="polite">{pesan}</span>
      <span className="sr-only">nomor resi</span>
    </Button>
  )
}

export function LangkahPesanan({ p }: { p: Pesanan }) {
  const langkah = susunLangkah(p)
  const kini = langkah.findLastIndex((l) => l.sampai)
  const terkirim = langkah.some((l) => l.nama === "Dikirim" && l.sampai)
  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-bold">Status pesanan</h2>
      <ol>
        {langkah.map((l, i) => (
          <li
            key={l.nama}
            aria-current={i === kini ? "step" : undefined}
            className="relative flex gap-3 pb-5 last:pb-0"
          >
            {i < langkah.length - 1 && (
              <span
                aria-hidden
                className={`absolute top-6 bottom-0 left-[11px] w-0.5 ${langkah[i + 1].sampai ? "bg-primary" : "bg-border"}`}
              />
            )}
            <span
              aria-hidden
              className={`grid size-6 shrink-0 place-items-center rounded-full ${
                l.akhir
                  ? "bg-foreground text-background"
                  : l.sampai
                    ? "bg-primary text-primary-foreground"
                    : "border-2 border-border"
              }`}
            >
              {l.akhir ? (
                <X className="size-4" />
              ) : (
                l.sampai && <Check className="size-4" />
              )}
            </span>
            <span className="min-w-0">
              <span
                className={`block ${l.sampai ? "font-semibold" : "text-muted-foreground"}`}
              >
                {l.nama}
                {l.sampai && !l.akhir && (
                  <span className="sr-only">, sudah</span>
                )}
              </span>
              {(l.waktu || !l.sampai) && (
                <span className="block text-sm text-muted-foreground">
                  {l.waktu ? tanggal(l.waktu, true) : "Belum"}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>

      {p.resi ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <div className="min-w-0">
            <p className="text-[15px] text-muted-foreground">
              Nomor resi{p.kurir && ` ${p.kurir}`}
            </p>
            <p className="text-lg font-bold break-all tabular-nums">{p.resi}</p>
          </div>
          <SalinResi key={p.resi} resi={p.resi} />
        </div>
      ) : (
        !p.batal &&
        perluKirim(p) && (
          <p className="mt-6 text-[15px] text-muted-foreground">
            {terkirim
              ? "Nomor resi belum tersedia."
              : "Nomor resi muncul di sini setelah toko mengirim pesananmu."}
          </p>
        )
      )}

      {p.riwayatPaket.length > 0 && (
        <>
          <h3 className="mt-6 mb-1 text-lg font-bold">Perjalanan paket</h3>
          <ol className="divide-y">
            {p.riwayatPaket.map((r, i) => (
              <li key={i} className="py-3">
                <span className="block break-words">{r.teks}</span>
                {r.waktu && (
                  <span className="text-sm text-muted-foreground">
                    {tanggal(r.waktu, true)}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}
