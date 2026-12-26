import { useId, useState } from "react"
import { Link, useLocation } from "react-router"

import { info } from "@/toko.april"
import { toko } from "@/toko.config"
import { kirimEmail } from "./langganan-email"
import { tautanWhatsapp } from "./menu"
import { Sosial } from "./sosial"

const tautanInfo = [
  "pembayaran",
  "pengiriman",
  "penukaran",
  "tanya-jawab",
  "cara-pesan",
].flatMap((slug) => info.filter((i) => i.slug === slug))

const gaya = "a-fokus inline-flex min-h-11 items-center hover:underline"

function Langganan() {
  const id = useId()
  const [email, setEmail] = useState("")
  const [pesan, setPesan] = useState("")

  async function daftar(e: React.FormEvent) {
    e.preventDefault()
    try {
      const { tersimpan } = await kirimEmail(email)
      setEmail("")
      setPesan(
        tersimpan
          ? "Terima kasih, emailmu sudah terdaftar."
          : "Ini masih demo: emailmu belum disimpan ke mana pun."
      )
    } catch {
      setPesan("Gagal mendaftar. Coba lagi sebentar lagi.")
    }
  }

  return (
    <form onSubmit={daftar} className="w-full md:max-w-80">
      <h2 className="mb-3 text-sm font-semibold">
        <label htmlFor={id}>Dapatkan kabar terbaru</label>
      </h2>
      <div className="flex flex-col gap-2">
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder="Alamat emailmu"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setPesan("")
          }}
          className="a-fokus min-h-[46px] w-full border border-input bg-background px-3 text-base"
        />
        <button type="submit" className="a-tombol">
          Daftar
        </button>
      </div>
      <p role="status" className="mt-2 text-[13px] text-muted-foreground">
        {pesan}
      </p>
    </form>
  )
}

export function Kaki() {
  const { pathname } = useLocation()
  const whatsapp = tautanWhatsapp(pathname)
  return (
    <footer className="mt-16 text-[13px]">
      <div className="a-wadah flex flex-col gap-8 border-t bg-background py-10 md:flex-row md:justify-between md:py-14">
        <nav aria-labelledby="a-kaki-info">
          <h2 id="a-kaki-info" className="mb-1 text-sm font-semibold">
            Informasi
          </h2>
          <ul>
            {tautanInfo.map((i) => (
              <li key={i.slug}>
                <Link to={`/info/${i.slug}`} className={gaya}>
                  {i.judul}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="tracking-[0.08em] uppercase">
          <li>
            <Link to="/akun" className={gaya}>
              Akun saya
            </Link>
          </li>
          {whatsapp && (
            <li>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={gaya}
              >
                Hubungi kami
              </a>
            </li>
          )}
          <li>
            <Link to="/info/tentang" className={gaya}>
              Tentang kami
            </Link>
          </li>
        </ul>
        <Langganan />
      </div>
      {/* pb besar di HP supaya tombol WhatsApp tidak menutupi tautan. */}
      <div className="a-wadah grid justify-items-center gap-3 bg-[#1c1c1c] pt-5 pb-24 text-center text-white min-[1000px]:pr-24 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:pr-24 md:pb-5">
        <Sosial />
        <p>
          © {new Date().getFullYear()} {toko.nama}. Template open source dengan
          backend Scalev.
        </p>
        <p className="flex items-center gap-2">
          <Link to="/info/syarat" className={gaya}>
            Syarat dan ketentuan
          </Link>
          <span aria-hidden="true">|</span>
          <Link to="/info/privasi" className={gaya}>
            Kebijakan privasi
          </Link>
        </p>
      </div>
    </footer>
  )
}
