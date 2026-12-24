import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router"

import { rupiah } from "@/core/format"
import { banyakPilihan, hargaTerendah, muatRincian } from "@/core/katalog"
import { tambah } from "@/core/keranjang"
import type { Produk } from "@/core/tipe"
import { varianTermurah } from "./barang"

const sebutan = ["", "", "keduanya", "ketiganya", "keempatnya", "kelimanya"]
const nama = (daftar: Produk[]) => daftar.map((p) => p.nama).join(", ")

type Hasil = { masuk: number; habis: Produk[]; gagal: Produk[] }

// Memasukkan semua barang di susunan ke keranjang sekaligus.
export function Borong({ barang }: { barang: Produk[] }) {
  const [sibuk, setSibuk] = useState(false)
  const [hasil, setHasil] = useState<Hasil>()
  const pergi = useNavigate()
  // Klik kedua bisa datang sebelum layar sempat berubah, jadi dicatat di ref.
  const jalan = useRef(false)
  // Pembeli bisa pindah halaman atau waktu sebelum selesai: jangan dibawa ke keranjang.
  const tampil = useRef(false)
  useEffect(() => {
    tampil.current = true
    return () => {
      tampil.current = false
    }
  }, [])

  const ada = barang.filter((p) => p.tersedia)
  if (!ada.length) return null

  // Sebelum rincian dimuat, varian belum ada dan yang dipakai harga mulainya.
  const total = ada.reduce(
    (n, p) => n + (varianTermurah(p)?.harga ?? hargaTerendah(p)),
    0
  )
  const beragam = ada.some(banyakPilihan)

  async function borong(daftar: Produk[]) {
    if (jalan.current) return
    jalan.current = true
    setSibuk(true)
    // Produk dari daftar Scalev belum membawa varian, jadi rinciannya diambil dulu.
    const rincian = await Promise.allSettled(
      daftar.map((p) => muatRincian(p.slug))
    )
    const h: Hasil = { masuk: hasil?.masuk ?? 0, habis: [], gagal: [] }
    rincian.forEach((r, i) => {
      if (r.status === "rejected") return void h.gagal.push(daftar[i])
      const v = r.value && varianTermurah(r.value)
      if (!r.value || !v) return void h.habis.push(daftar[i])
      tambah(r.value, v)
      h.masuk++
    })
    if (!tampil.current) return
    if (!h.habis.length && !h.gagal.length) return void pergi("/keranjang")
    setHasil(h)
    setSibuk(false)
    jalan.current = false
  }

  // Yang sudah masuk tidak ditambahkan lagi, cukup yang gagal dicoba ulang.
  const sisa = hasil ? hasil.gagal : ada
  return (
    <div className="mt-14 border-y-[1.5px] border-foreground py-6.5">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <div className="max-w-[36ch]">
          <p className="text-[clamp(21px,2.2vw,29px)] leading-[1.3]">
            Ambil {ada.length > 1 ? `${sebutan[ada.length]} sekaligus` : "ini"},{" "}
            <b className="tabular-nums">
              {beragam && "mulai "}
              {rupiah(total)}
            </b>
          </p>
          {beragam && (
            <p className="mt-1 text-[17px] text-muted-foreground">
              Kalau ada beberapa pilihan, yang masuk pilihan termurah.
            </p>
          )}
        </div>
        {sisa.length > 0 && (
          <button
            type="button"
            aria-disabled={sibuk}
            onClick={() => void borong(sisa)}
            className="s-fokus min-h-[50px] cursor-pointer rounded-full bg-primary px-6.5 text-lg font-semibold text-primary-foreground hover:opacity-85 aria-disabled:cursor-wait aria-disabled:opacity-70 max-md:w-full"
          >
            {sibuk
              ? "Memasukkan…"
              : hasil
                ? "Coba lagi yang gagal"
                : ada.length > 1
                  ? "Masukkan semua ke keranjang"
                  : "Masukkan ke keranjang"}
          </button>
        )}
      </div>
      <div role="status" className="text-lg">
        {hasil && !sibuk && (
          <div className="mt-4 grid gap-1">
            <p className="font-semibold">
              {hasil.masuk
                ? `${hasil.masuk} barang sudah masuk keranjang.`
                : "Belum ada barang yang masuk keranjang."}
            </p>
            {hasil.habis.length > 0 && (
              <p>Tidak tersedia: {nama(hasil.habis)}.</p>
            )}
            {hasil.gagal.length > 0 && (
              <p>Gagal dimuat: {nama(hasil.gagal)}. Cek internetmu.</p>
            )}
            {hasil.masuk > 0 && (
              <Link
                to="/keranjang"
                className="s-fokus inline-flex min-h-11 items-center justify-self-start font-semibold underline underline-offset-4"
              >
                Lihat keranjang
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
