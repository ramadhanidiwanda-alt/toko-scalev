import { useEffect, useId, useState } from "react"

import { Input } from "@/components/ui/input"
import { type Lokasi, pesanGalat, teksLokasi } from "@/core/akun"
import { ambilKodePos, cariLokasi } from "@/core/checkout"
import { useMuat } from "@/core/muat"
import { cn } from "@/lib/utils"
import { Baris } from "./isian"

// Kecamatan dicari di daftar Scalev, karena ongkir dihitung dari kecamatan.
function CariKecamatan({
  lokasi,
  pilih,
}: {
  lokasi: Lokasi | null
  pilih: (l: Lokasi | null) => void
}) {
  const [teks, setTeks] = useState(teksLokasi(lokasi))
  const [cari, setCari] = useState("")
  const [buka, setBuka] = useState(false)
  const [aktif, setAktif] = useState(0)
  const id = useId()

  // Tunggu pembeli berhenti mengetik supaya tidak mencari di setiap huruf.
  const kata = teks.trim()
  useEffect(() => {
    const jam = setTimeout(() => setCari(kata), 350)
    return () => clearTimeout(jam)
  }, [kata])

  const mencari = !lokasi && kata.length >= 3
  const { data, galat, cobaLagi } = useMuat(
    mencari && cari === kata ? kata : null,
    () => cariLokasi(kata)
  )
  const hasil = data ?? []
  const tampil = buka && mencari

  const ambil = (l: Lokasi) => {
    pilih(l)
    setTeks(teksLokasi(l))
    setBuka(false)
  }

  return (
    <Baris label="Kecamatan atau kota" id="lokasi" lebar>
      <div className="relative">
        <Input
          id="lokasi"
          role="combobox"
          required
          aria-autocomplete="list"
          aria-expanded={tampil}
          aria-controls={id}
          aria-activedescendant={
            tampil && hasil[aktif] ? `${id}-${aktif}` : undefined
          }
          autoComplete="off"
          placeholder="Ketik minimal 3 huruf, lalu pilih"
          className="h-12 px-3.5 text-base md:text-base"
          value={teks}
          onChange={(e) => {
            setTeks(e.target.value)
            setBuka(true)
            setAktif(0)
            if (lokasi) pilih(null)
          }}
          onFocus={() => setBuka(true)}
          onBlur={() => setBuka(false)}
          onKeyDown={(e) => {
            if (!tampil) return
            if (e.key === "Escape") setBuka(false)
            else if (e.key === "Enter") {
              e.preventDefault()
              if (hasil[aktif]) ambil(hasil[aktif])
            } else if (
              hasil.length &&
              (e.key === "ArrowDown" || e.key === "ArrowUp")
            ) {
              e.preventDefault()
              const baru =
                (aktif + (e.key === "ArrowDown" ? 1 : -1) + hasil.length) %
                hasil.length
              setAktif(baru)
              document
                .getElementById(`${id}-${baru}`)
                ?.scrollIntoView({ block: "nearest" })
            }
          }}
        />
        <div
          hidden={!tampil}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-xl border bg-popover text-[15px] shadow-lg"
          onMouseDown={(e) => e.preventDefault()}
        >
          <ul id={id} role="listbox" aria-label="Pilihan kecamatan">
            {hasil.map((l, i) => (
              <li
                key={`${l.id}-${i}`}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === aktif}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center px-3.5 py-2",
                  i === aktif && "bg-accent"
                )}
                onMouseMove={() => setAktif(i)}
                onClick={() => ambil(l)}
              >
                {l.display || teksLokasi(l)}
              </li>
            ))}
          </ul>
          {!hasil.length && (
            <p role="status" className="px-3.5 py-3">
              {galat
                ? "Pencarian gagal. "
                : data
                  ? "Belum ketemu. Coba nama kecamatan lain."
                  : "Mencari…"}
              {!!galat && (
                <button
                  type="button"
                  onClick={cobaLagi}
                  className="cursor-pointer font-semibold text-primary underline underline-offset-4"
                >
                  Coba lagi
                </button>
              )}
            </p>
          )}
        </div>
      </div>
    </Baris>
  )
}

export function PilihLokasi({
  lokasi,
  kodePos,
  pilih,
}: {
  lokasi: Lokasi | null
  kodePos: string
  pilih: (l: Lokasi | null, kodePos: string) => void
}) {
  const { data, galat, memuat, cobaLagi } = useMuat(
    lokasi ? String(lokasi.id) : null,
    async () => {
      const daftar = await ambilKodePos(lokasi!.id)
      // Hanya satu kode pos: langsung dipilihkan.
      if (daftar.length === 1 && daftar[0] !== kodePos) pilih(lokasi, daftar[0])
      return daftar
    }
  )
  // Kode pos lama tetap ditawarkan walau tidak ada di daftar.
  const daftar = [...new Set([...(data ?? []), ...(kodePos ? [kodePos] : [])])]
  return (
    <>
      <CariKecamatan lokasi={lokasi} pilih={(l) => pilih(l, "")} />
      <Baris label="Kode pos" id="kodepos">
        <select
          id="kodepos"
          required
          disabled={!daftar.length}
          value={kodePos}
          onChange={(e) => pilih(lokasi, e.target.value)}
          className="h-12 w-full rounded-lg border border-input bg-background px-3 text-base disabled:opacity-60"
        >
          <option value="">
            {memuat ? "Memuat…" : lokasi ? "Pilih kode pos" : "Pilih kecamatan"}
          </option>
          {daftar.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        {!!galat && (
          <p role="alert" className="text-[15px] text-destructive">
            {pesanGalat(galat)}{" "}
            <button
              type="button"
              onClick={cobaLagi}
              className="cursor-pointer font-semibold underline underline-offset-4"
            >
              Coba lagi
            </button>
          </p>
        )}
      </Baris>
    </>
  )
}
