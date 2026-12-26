import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useLocation } from "react-router"

import { demo } from "@/core/scalev"
import { popup } from "@/toko.april"
import { emailTersambung, kirimEmail } from "./langganan-email"

const kunci = "toko-april-popup"
const halamanTenang = [
  "/checkout",
  "/pesanan",
  "/masuk",
  "/daftar",
  "/akun",
  "/lupa-sandi",
  "/reset-password",
]

function sudahDitutup() {
  try {
    return localStorage.getItem(kunci) === "tutup"
  } catch {
    return false
  }
}

function ingatTutup() {
  try {
    localStorage.setItem(kunci, "tutup")
  } catch {
    // Penyimpanan diblokir browser: pop-up muncul lagi di kunjungan berikutnya.
  }
}

// Dibaca sekali saat toko dibuka. Di komputer pembuat toko: ?popup=1 memaksa
// muncul, ?popup=0 menahannya.
function perluTampil() {
  if (import.meta.env.DEV) {
    const paksa = new URLSearchParams(window.location.search).get("popup")
    if (paksa === "1") return true
    if (paksa === "0") return false
  }
  // Voucher contoh ditolak Scalev, jadi jangan dijanjikan di toko asli.
  if (!demo && popup.kode === "CONTOH10") return false
  return popup.tampil && !sudahDitutup()
}

const garis =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
const tombolPutih = `min-h-12 w-full cursor-pointer rounded-[16px] bg-white px-4 font-semibold text-[#121212] hover:bg-white/85 ${garis}`

export function PopupEmail() {
  const { pathname } = useLocation()
  const tenang = halamanTenang.some(
    (h) => pathname === h || pathname.startsWith(`${h}/`)
  )
  const [perlu, setPerlu] = useState(perluTampil)
  const [buka, setBuka] = useState(false)
  const [email, setEmail] = useState("")
  const [hasil, setHasil] = useState<{ tersimpan: boolean } | null>(null)
  const [salin, setSalin] = useState("")
  const [gagal, setGagal] = useState(false)

  // Setelah mendaftar, fokus pindah ke kodenya supaya terbaca pembaca layar.
  const kotakKode = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (hasil) kotakKode.current?.focus()
  }, [hasil])

  useEffect(() => {
    if (!perlu || tenang || buka) return
    // Kalau keranjang, menu, atau pencarian sedang terbuka, tunggu dulu.
    const t = setInterval(
      () => {
        if (!document.querySelector('[role="dialog"]')) setBuka(true)
      },
      Math.max(popup.jedaDetik, 0.5) * 1000
    )
    return () => clearInterval(t)
  }, [perlu, tenang, buka])

  function tutup() {
    ingatTutup()
    setPerlu(false)
    setBuka(false)
  }

  async function daftar(e: React.FormEvent) {
    e.preventDefault()
    setGagal(false)
    try {
      setHasil(await kirimEmail(email))
      setEmail("")
    } catch {
      setGagal(true)
    }
  }

  async function salinKode() {
    try {
      await navigator.clipboard.writeText(popup.kode)
      setSalin("Kode tersalin.")
    } catch {
      setSalin("Tidak bisa menyalin otomatis, salin kodenya secara manual.")
    }
  }

  return (
    <Dialog.Root
      open={buka && !tenang}
      onOpenChange={(b) => {
        if (!b) tutup()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[min(600px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[16px] bg-[#121212] text-white transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none min-[700px]:h-[523px]">
          <div className="relative hidden w-2/5 shrink-0 min-[700px]:block">
            <img
              src={popup.gambar}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col overflow-y-auto px-6 pt-2 pb-5 min-[700px]:px-10">
            <Dialog.Close
              aria-label="Tutup"
              className={`-mr-3 grid size-11 shrink-0 cursor-pointer place-items-center self-end rounded-full min-[700px]:-mr-7 ${garis}`}
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
            <div className="my-auto flex flex-col gap-3">
              <Dialog.Title className="text-[26px] leading-tight font-bold min-[700px]:text-[33px]">
                {popup.judul}
              </Dialog.Title>
              {hasil ? (
                <>
                  <p className="text-lg">Ini kode vouchermu:</p>
                  <p
                    ref={kotakKode}
                    tabIndex={-1}
                    aria-label={`Kode voucher ${popup.kode}`}
                    className="border border-dashed border-white/60 py-3 text-center text-2xl font-bold tracking-[0.12em] break-all"
                  >
                    {popup.kode}
                  </p>
                  <button
                    type="button"
                    onClick={() => void salinKode()}
                    className={tombolPutih}
                  >
                    Salin kode
                  </button>
                  <p role="status" className="text-sm">
                    {salin}
                  </p>
                  <p className="text-sm text-white/80">
                    {hasil.tersimpan
                      ? "Emailmu sudah terdaftar."
                      : "Ini masih demo: emailmu tidak disimpan ke mana pun."}
                  </p>
                </>
              ) : (
                <>
                  <Dialog.Description className="text-lg leading-snug">
                    {popup.teks}
                  </Dialog.Description>
                  <form onSubmit={daftar} className="flex flex-col gap-4 pt-1">
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      aria-label="Alamat email"
                      placeholder="Alamat emailmu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`min-h-12 w-full rounded-[16px] bg-white px-4 text-base text-[#121212] placeholder:text-[#5f5f5f] ${garis}`}
                    />
                    <button type="submit" className={tombolPutih}>
                      {popup.tombol}
                    </button>
                  </form>
                  {gagal && (
                    <p role="alert" className="text-sm">
                      Gagal mendaftar. Coba lagi sebentar lagi.
                    </p>
                  )}
                  <Dialog.Close
                    className={`min-h-11 cursor-pointer self-start text-base hover:underline hover:underline-offset-4 ${garis}`}
                  >
                    {popup.tolak}
                  </Dialog.Close>
                  <p className="text-xs text-white/70">
                    {emailTersambung
                      ? popup.catatan
                      : "Ini toko contoh, emailmu tidak disimpan."}
                  </p>
                </>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
