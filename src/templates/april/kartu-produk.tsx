import { Link } from "react-router"

import { rupiah } from "@/core/format"
import { banyakPilihan, hargaTerendah } from "@/core/katalog"
import type { Produk } from "@/core/tipe"
import type { Beli } from "@/templates/etalase/kartu-produk"
import { TambahCepat } from "./tambah-cepat"
import { TombolFavorit } from "./tombol-favorit"

// Foto tinggi, nama dan harga di tengah. Saat disorot fotonya berganti ke foto
// kedua. Barang yang fotonya satu menampilkan foto yang sama dari dekat.
export function KartuProduk({
  produk: p,
  beli,
}: {
  produk: Produk
  beli: Beli
}) {
  // Semua ukuran bisa saja harganya sama, jadi "Mulai" hanya kalau berbeda.
  const beda = p.varian.length
    ? new Set(p.varian.map((v) => v.harga)).size > 1
    : banyakPilihan(p)
  return (
    <article className="group relative">
      <div className="relative aspect-[682/1080] overflow-hidden bg-muted">
        <img
          src={p.gambar[0]}
          alt=""
          loading="lazy"
          style={{ objectPosition: p.posisiGambar }}
          className="size-full object-cover"
        />
        <img
          src={p.gambar[1] ?? p.gambar[0]}
          alt=""
          loading="lazy"
          style={{ objectPosition: p.gambar[1] ? undefined : p.posisiGambar }}
          className={`absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-150 group-hover:opacity-100 motion-reduce:transition-none ${p.gambar[1] ? "" : "scale-160"}`}
        />
        <TombolFavorit slug={p.slug} nama={p.nama} />
        {p.tersedia && <TambahCepat produk={p} beli={beli} />}
        {!p.tersedia && (
          <span className="absolute top-2 left-2 bg-background px-1.5 py-0.5 text-[11px] tracking-[0.08em] uppercase">
            Stok habis
          </span>
        )}
      </div>
      <div className="px-1 pt-5 text-center">
        <h3 className="line-clamp-2 text-[13px] leading-snug tracking-[0.04em]">
          <Link
            to={`/produk/${p.slug}`}
            className="a-fokus after:absolute after:inset-0"
          >
            {p.nama}
          </Link>
        </h3>
        <p className="mt-1.5 text-[13px] text-muted-foreground tabular-nums">
          {beda && "Mulai "}
          {rupiah(hargaTerendah(p))}
        </p>
      </div>
    </article>
  )
}
