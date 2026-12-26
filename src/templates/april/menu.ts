import { demo } from "@/core/scalev"
import { sosial, whatsapp } from "@/toko.april"
import { toko } from "@/toko.config"

// Tautan menu yang dipakai kepala, kaki, dan tombol WhatsApp.
export type Tautan = { nama: string; ke: string }

export const menuBelanja: Tautan[] = [
  { nama: "Semua barang", ke: "/katalog" },
  ...toko.kategori.map((k) => ({
    nama: k.nama,
    ke: `/katalog?kategori=${encodeURIComponent(k.nama)}`,
  })),
]

export const menuTentang: Tautan[] = [
  { nama: "Tentang kami", ke: "/info/tentang" },
  { nama: "Cara pesan", ke: "/info/cara-pesan" },
  { nama: "Penukaran barang", ke: "/info/penukaran" },
]

export const tautanHemat: Tautan = {
  nama: "Harga hemat",
  ke: "/katalog?urut=termurah",
}

export const tautanTanya: Tautan = {
  nama: "Tanya jawab",
  ke: "/info/tanya-jawab",
}

// Hanya halaman ini yang alamatnya boleh ikut di pesan. Alamat halaman pesanan
// bersifat rahasia: siapa pun yang memegangnya bisa membuka data pembeli.
const bolehDisebut = (pathname: string) =>
  pathname === "/" || /^\/(katalog|produk|info)(\/|$)/.test(pathname)

// Alamat WhatsApp. pathname: halaman yang sedang dibuka, tanpa ?query.
// Tanpa nomor, tautannya hanya ada di mode demo karena tidak sampai ke toko.
export function tautanWhatsapp(pathname: string) {
  const nomor = whatsapp.nomor.replace(/\D/g, "")
  if (!nomor && !demo) return null
  const teks = bolehDisebut(pathname)
    ? `${whatsapp.pesan} Ref: ${window.location.origin}${pathname}`
    : whatsapp.pesan
  return `https://wa.me/${nomor}?text=${encodeURIComponent(teks)}`
}

// Alamat contoh (tanpa nama akun) hanya tampil di mode demo.
export function alamatSosial(k: keyof typeof sosial) {
  const alamat = sosial[k]
  return !demo && /^https:\/\/[^/]+\/?$/.test(alamat) ? "" : alamat
}
