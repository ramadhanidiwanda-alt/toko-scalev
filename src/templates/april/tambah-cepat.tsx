import { Plus } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"

import { rupiah } from "@/core/format"
import { muatRincian } from "@/core/katalog"
import type { Produk, Varian } from "@/core/tipe"
import type { Beli } from "@/templates/etalase/kartu-produk"

const habis = (v: Varian) => v.stok === "out_of_stock" || v.sisa === 0

// Tombol + di foto. Satu pilihan langsung masuk keranjang, kalau ada beberapa
// ukuran pembeli memilih dulu supaya tidak salah barang.
export function TambahCepat({
  produk: p,
  beli,
}: {
  produk: Produk
  beli: Beli
}) {
  const [pilihan, setPilihan] = useState<Produk | null>(null)
  const [memuat, setMemuat] = useState(false)
  const kotak = useRef<HTMLDivElement>(null)
  const tombol = useRef<HTMLButtonElement>(null)
  const terpasang = useRef(false)
  const pergi = useNavigate()

  useEffect(() => {
    terpasang.current = true
    return () => {
      terpasang.current = false
    }
  }, [])

  useEffect(() => {
    if (pilihan)
      kotak.current?.querySelector<HTMLElement>("button:enabled")?.focus()
  }, [pilihan])

  async function klik() {
    if (memuat) return
    setMemuat(true)
    // Barang dari Scalev belum membawa variannya, jadi diambil dulu.
    const isi = await muatRincian(p.slug).catch(() => undefined)
    // Pembeli sudah pindah halaman: jangan tarik mereka kembali.
    if (!terpasang.current) return
    setMemuat(false)
    const ada = isi?.varian.find((v) => !habis(v))
    // Gagal dimuat atau ternyata habis: jangan menebak ukuran, buka halamannya.
    if (!isi || !ada) void pergi(`/produk/${p.slug}`)
    else if (isi.varian.length > 1) setPilihan(isi)
    else beli(isi, ada)
  }

  // Fokus kembali ke tombol + supaya pemakai keyboard tidak mulai dari atas.
  function tutup() {
    tombol.current?.focus()
    setPilihan(null)
  }

  const bedaHarga = pilihan?.varian.some(
    (v) => v.harga !== pilihan.varian[0].harga
  )

  // Di layar sentuh tidak ada sorotan, jadi tombolnya selalu terlihat.
  return (
    <>
      <button
        ref={tombol}
        type="button"
        aria-label={`Tambah ${p.nama} ke keranjang`}
        aria-busy={memuat}
        onClick={() => void klik()}
        className="a-fokus group/tambah absolute right-2 bottom-2 z-10 grid size-8 cursor-pointer place-items-center bg-background transition duration-200 before:absolute before:-inset-1.5 focus-visible:translate-y-0 focus-visible:opacity-100 aria-busy:opacity-60 motion-reduce:transition-none [@media(hover:hover)]:not-focus-visible:not-group-hover:translate-y-[5px] [@media(hover:hover)]:not-focus-visible:not-group-hover:opacity-0"
      >
        <Plus
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover/tambah:rotate-90 motion-reduce:transition-none"
        />
      </button>
      {pilihan && (
        // Safari tidak memberi fokus ke tombol yang ditekan. Tanpa tabIndex dan
        // onMouseDown, pilihan ini tertutup sebelum kliknya sampai.
        <div
          ref={kotak}
          role="group"
          tabIndex={-1}
          aria-label={`Pilih ${pilihan.namaOpsi.join(" dan ") || "varian"} ${p.nama}`}
          onMouseDown={(e) => e.preventDefault()}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setPilihan(null)
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") tutup()
          }}
          className="absolute inset-x-2 bottom-2 z-20 max-h-[60%] overflow-y-auto bg-background p-2 outline-none"
        >
          <p className="mb-1.5 text-center text-xs">
            Pilih {pilihan.namaOpsi.join(" dan ").toLowerCase() || "varian"}
          </p>
          <div className="flex flex-wrap justify-center gap-1">
            {pilihan.varian.map((v) => (
              <button
                key={v.id}
                type="button"
                disabled={habis(v)}
                aria-label={`${v.nama}${bedaHarga ? `, ${rupiah(v.harga)}` : ""}${habis(v) ? ", habis" : ""}`}
                onClick={() => {
                  tutup()
                  beli(pilihan, v)
                }}
                className="a-fokus min-h-10 min-w-8 flex-1 cursor-pointer border border-input px-1 text-[13px] hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:border-border disabled:bg-background disabled:text-muted-foreground disabled:line-through"
              >
                {v.nama}
                {bedaHarga && (
                  <span className="block text-[11px]">{rupiah(v.harga)}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
