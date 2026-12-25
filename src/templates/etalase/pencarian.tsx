import { Search } from "lucide-react"
import { useId, useState } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router"

import { Input } from "@/components/ui/input"
import { rupiah } from "@/core/format"
import { hargaTerendah, semuaProduk } from "@/core/katalog"
import { cn } from "@/lib/utils"
import { toko } from "@/toko.config"

const semuaKategori = [...new Set(semuaProduk.map((p) => p.kategori))]
const keKatalog = (q: string) =>
  q ? `/katalog?cari=${encodeURIComponent(q)}` : "/katalog"

export function Pencarian() {
  const pergi = useNavigate()
  const [param] = useSearchParams()
  const { key } = useLocation()
  const cari = param.get("cari") ?? ""
  const [teks, setTeks] = useState(cari)
  const [buka, setBuka] = useState(false)
  const [aktif, setAktif] = useState(-1)
  const [kunci, setKunci] = useState(key)
  const id = useId()

  // Setiap pindah halaman: samakan isian dengan ?cari= lalu tutup saran.
  if (kunci !== key) {
    setKunci(key)
    setTeks(cari)
    setBuka(false)
    setAktif(-1)
  }

  const q = teks.trim()
  const kecil = q.toLowerCase()
  // Kolom yang dicocokkan sama dengan halaman katalog.
  const produk = q
    ? semuaProduk
        .filter((p) =>
          `${p.nama} ${p.ringkas} ${p.kategori}`.toLowerCase().includes(kecil)
        )
        .slice(0, 5)
    : []
  const kategori = q
    ? semuaKategori.filter((k) => k.toLowerCase().includes(kecil))
    : []
  const ada = produk.length + kategori.length > 0
  const opsi = ada
    ? [
        ...kategori.map((k) => ({
          ke: `/katalog?kategori=${encodeURIComponent(k)}`,
          isi: (
            <span>
              <span className="text-muted-foreground">Kategori </span>
              <span className="font-semibold">{k}</span>
            </span>
          ),
        })),
        ...produk.map((p) => {
          const harga = hargaTerendah(p)
          return {
            ke: `/produk/${p.slug}`,
            isi: (
              <>
                <img
                  src={p.gambar[0]}
                  alt=""
                  style={{ objectPosition: p.posisiGambar }}
                  className="size-12 shrink-0 rounded-md bg-muted object-cover"
                />
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium">{p.nama}</span>
                  <span className="block text-sm text-muted-foreground tabular-nums">
                    {p.varian.some((v) => v.harga !== harga) && "Mulai "}
                    {rupiah(harga)}
                  </span>
                </span>
              </>
            ),
          }
        }),
        {
          ke: keKatalog(q),
          isi: (
            <span className="font-semibold break-all text-primary">
              Lihat semua hasil untuk “{q}”
            </span>
          ),
        },
      ]
    : []
  const tampil = buka && q !== ""
  const terpilih = tampil ? opsi[aktif] : undefined

  const tutup = () => {
    setBuka(false)
    setAktif(-1)
  }
  const menuju = (ke: string) => {
    tutup()
    pergi(ke)
  }

  function tombol(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      setBuka(true)
      if (!opsi.length) return
      const n = opsi.length
      const baru =
        e.key === "ArrowDown"
          ? (terpilih ? aktif + 1 : 0) % n
          : (terpilih ? aktif - 1 + n : n - 1) % n
      setAktif(baru)
      document
        .getElementById(`${id}-${baru}`)
        ?.scrollIntoView({ block: "nearest" })
    } else if (e.key === "Escape") {
      e.preventDefault()
      if (tampil) tutup()
      else setTeks("")
    }
  }

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault()
        menuju(terpilih?.ke ?? keKatalog(q))
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        role="combobox"
        aria-label="Cari barang"
        aria-autocomplete="list"
        aria-expanded={tampil && ada}
        aria-controls={id}
        aria-activedescendant={terpilih ? `${id}-${aktif}` : undefined}
        autoComplete="off"
        enterKeyHint="search"
        placeholder={`Cari ${toko.contohCari.join(", ")}`}
        className="h-11 border-transparent bg-muted pl-10.5 text-base md:text-base"
        value={teks}
        onChange={(e) => {
          setTeks(e.target.value)
          setBuka(true)
          setAktif(-1)
        }}
        onFocus={() => setBuka(true)}
        onClick={() => setBuka(true)}
        onBlur={tutup}
        onKeyDown={tombol}
      />
      <div
        hidden={!tampil}
        className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70svh,30rem)] overflow-y-auto rounded-xl border bg-popover text-[15px] text-popover-foreground shadow-lg"
        // Menahan fokus di kolom cari saat saran diklik atau digulir.
        onMouseDown={(e) => e.preventDefault()}
      >
        <ul id={id} role="listbox" aria-label="Saran pencarian">
          {opsi.map((o, i) => (
            <li
              key={o.ke}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === aktif}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2",
                i === aktif && "bg-accent"
              )}
              onMouseMove={() => setAktif(i)}
              onClick={() => menuju(o.ke)}
            >
              {o.isi}
            </li>
          ))}
        </ul>
        {!ada && (
          <p className="px-3 py-3 break-words">
            Belum ada yang cocok dengan “{q}”. Coba kata lain, misalnya{" "}
            {toko.contohCari.slice(0, 2).join(" atau ")}.
          </p>
        )}
      </div>
      <p className="sr-only" role="status">
        {tampil &&
          (ada ? `${opsi.length} saran tersedia` : "Tidak ada yang cocok")}
      </p>
    </form>
  )
}
