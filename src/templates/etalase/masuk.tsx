import { type FormEvent, type ReactNode, useState } from "react"
import { Link, Navigate, useLocation, useSearchParams } from "react-router"

import { Button } from "@/components/ui/button"
import {
  cekOtp,
  masukAkun,
  mintaSandiBaru,
  pesanGalat,
  simpanSandiBaru,
  useAkun,
} from "@/core/akun"
import { demo } from "@/core/scalev"
import { akunDemo } from "@/demo/akun"
import { toko } from "@/toko.config"
import { Isian } from "./isian"

const tautan =
  "inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
const tombol = "h-13 w-full text-base font-semibold"

function Kotak({
  judul,
  teks,
  children,
}: {
  judul: string
  teks: string
  children: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-[440px] px-4 pt-10 pb-20 md:pt-16">
      <h1 className="text-3xl font-bold tracking-tight md:text-[40px]">
        {judul}
      </h1>
      <p className="mt-2 mb-7 text-muted-foreground">{teks}</p>
      {children}
    </div>
  )
}

function Demo({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg bg-secondary px-4 py-3 text-[15px]">{children}</p>
  )
}

const Salah = ({ children }: { children: string }) => (
  <p role="alert" className="text-[15px] font-medium text-destructive">
    {children}
  </p>
)

const isi = (e: FormEvent<HTMLFormElement>, nama: string) =>
  String(new FormData(e.currentTarget).get(nama) ?? "")

// Menjalankan permintaan formulir: tombol terkunci dan galat tampil.
function useKirim() {
  const [salah, setSalah] = useState("")
  const [sibuk, setSibuk] = useState(false)
  const kirim = async (
    kerja: () => Promise<unknown>,
    khusus?: Record<number, string>
  ) => {
    if (sibuk) return
    setSibuk(true)
    setSalah("")
    try {
      await kerja()
    } catch (e) {
      setSalah(pesanGalat(e, khusus))
    } finally {
      setSibuk(false)
    }
  }
  return { salah, setSalah, sibuk, kirim }
}

export function Masuk() {
  const { masuk } = useAkun()
  const { state } = useLocation()
  const [emailOtp, setEmailOtp] = useState("")
  const { salah, setSalah, sibuk, kirim } = useKirim()

  if (masuk) return <Navigate to={state?.ke ?? "/akun"} replace />

  if (emailOtp)
    return (
      <Kotak judul="Masukkan kode" teks={`Kode masuk dikirim ke ${emailOtp}.`}>
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            const otp = isi(e, "otp")
            const keliru = "Kode salah atau sudah kedaluwarsa."
            void kirim(() => cekOtp(emailOtp, otp), {
              400: keliru,
              401: keliru,
            })
          }}
        >
          {demo && (
            <Demo>
              Mode demo, tidak ada email yang dikirim. Kodenya {akunDemo.otp}.
            </Demo>
          )}
          <Isian
            key="otp"
            label="Kode dari email"
            id="otp"
            required
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
          />
          {salah && <Salah>{salah}</Salah>}
          <Button type="submit" disabled={sibuk} className={tombol}>
            {sibuk ? "Memeriksa…" : "Masuk"}
          </Button>
          <Button
            variant="ghost"
            className="h-11"
            onClick={() => {
              setSalah("")
              setEmailOtp("")
            }}
          >
            Kembali
          </Button>
        </form>
      </Kotak>
    )

  return (
    <Kotak
      judul="Masuk"
      teks="Lihat pesanan dan pakai alamat yang sudah tersimpan."
    >
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          const email = isi(e, "email")
          const sandi = isi(e, "sandi")
          const keliru = "Email atau kata sandi salah."
          void kirim(
            async () => {
              if ((await masukAkun(email, sandi)) === "otp")
                setEmailOtp(email.trim())
            },
            { 400: keliru, 401: keliru }
          )
        }}
      >
        {demo && (
          <Demo>Mode demo. Akun contoh sudah terisi, tinggal klik Masuk.</Demo>
        )}
        <Isian
          label="Email"
          id="email"
          type="email"
          required
          defaultValue={demo ? akunDemo.email : undefined}
          autoComplete="username"
        />
        <Isian
          label="Kata sandi"
          id="sandi"
          type="password"
          required
          defaultValue={demo ? akunDemo.sandi : undefined}
          autoComplete="current-password"
        />
        {salah && <Salah>{salah}</Salah>}
        <Button type="submit" disabled={sibuk} className={tombol}>
          {sibuk ? "Memeriksa…" : "Masuk"}
        </Button>
        <Link to="/lupa-sandi" className={`${tautan} justify-self-start`}>
          Lupa kata sandi?
        </Link>
      </form>
      <p className="mt-6 border-t pt-6 text-muted-foreground">
        Belum punya akun?{" "}
        {toko.buatAkun && (
          <>
            <Link
              to="/daftar"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Buat akun
            </Link>
            .{" "}
          </>
        )}
        Kamu tetap bisa belanja dan checkout tanpa masuk.
      </p>
    </Kotak>
  )
}

// Scalev tidak punya pendaftaran lewat website. Pembeli tercatat saat memesan,
// lalu membuat kata sandinya lewat link email yang sama dengan lupa sandi.
export const Daftar = () => <MintaLink daftar />
export const LupaSandi = () => <MintaLink />

function MintaLink({ daftar = false }: { daftar?: boolean }) {
  const [terkirim, setTerkirim] = useState(false)
  const { salah, sibuk, kirim } = useKirim()
  if (terkirim)
    return (
      <Kotak
        judul={daftar ? "Permintaan terkirim" : "Cek emailmu"}
        teks={
          daftar
            ? "Kalau email itu pernah dipakai memesan di sini, link untuk membuat kata sandi akan masuk ke sana. Cek juga folder spam. Kalau tidak ada, akunmu belum bisa dibuat, tapi kamu tetap bisa checkout tanpa akun."
            : "Kalau email itu terdaftar, link untuk membuat kata sandi baru akan masuk ke sana."
        }
      >
        {demo && (
          <Demo>
            Mode demo, tidak ada email yang dikirim.{" "}
            <Link
              to="/reset-password?token=contoh"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Buka link contohnya
            </Link>
          </Demo>
        )}
      </Kotak>
    )
  return (
    <Kotak
      judul={daftar ? "Buat akun" : "Lupa kata sandi"}
      teks={
        daftar
          ? "Akun dibuat dari pesananmu. Tulis email yang kamu pakai saat memesan, nanti kami kirim link untuk membuat kata sandi."
          : "Tulis emailmu, nanti kami kirim link untuk membuat yang baru."
      }
    >
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          const email = isi(e, "email")
          void kirim(async () => {
            await mintaSandiBaru(email)
            setTerkirim(true)
          })
        }}
      >
        <Isian
          label="Email"
          id="email"
          type="email"
          required
          autoComplete="username"
        />
        {salah && <Salah>{salah}</Salah>}
        <Button type="submit" disabled={sibuk} className={tombol}>
          {sibuk ? "Mengirim…" : "Kirim link"}
        </Button>
        <Link to="/masuk" className={`${tautan} justify-self-start`}>
          Kembali ke halaman masuk
        </Link>
      </form>
      {daftar && (
        <p className="mt-6 border-t pt-6 text-muted-foreground">
          Belum pernah memesan?{" "}
          <Link
            to="/katalog"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Pilih barang dulu
          </Link>
          , checkout tidak perlu akun.
        </p>
      )}
    </Kotak>
  )
}

export function FormSandi({
  simpan,
}: {
  simpan: (sandi: string) => Promise<unknown>
}) {
  const { salah, setSalah, sibuk, kirim } = useKirim()
  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (isi(e, "sandi-baru") !== isi(e, "sandi-ulang"))
          return setSalah("Kedua kata sandi belum sama.")
        const form = e.currentTarget
        const sandi = isi(e, "sandi-baru")
        void kirim(
          async () => {
            await simpan(sandi)
            form.reset()
          },
          { 404: "Link ini sudah tidak berlaku. Minta link baru." }
        )
      }}
    >
      <Isian
        label="Kata sandi baru"
        id="sandi-baru"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
      />
      <Isian
        label="Ulangi kata sandi baru"
        id="sandi-ulang"
        type="password"
        required
        autoComplete="new-password"
      />
      {salah && <Salah>{salah}</Salah>}
      <Button type="submit" disabled={sibuk} className={tombol}>
        {sibuk ? "Menyimpan…" : "Simpan kata sandi"}
      </Button>
    </form>
  )
}

// Alamat halaman ini dipakai Scalev di link email, jangan diganti.
export function SandiBaru() {
  const [param] = useSearchParams()
  const [selesai, setSelesai] = useState(false)
  const token = param.get("token")
  if (!token)
    return (
      <Kotak
        judul="Link tidak lengkap"
        teks="Buka lagi link dari emailmu, atau minta link baru."
      >
        <Link to="/lupa-sandi" className={tautan}>
          Minta link baru
        </Link>
      </Kotak>
    )
  if (selesai)
    return (
      <Kotak
        judul="Kata sandi baru siap"
        teks={
          demo
            ? "Mode demo: kata sandi akun contoh tidak ikut berubah."
            : "Silakan masuk dengan kata sandi yang baru."
        }
      >
        <Link to="/masuk" className={tautan}>
          Masuk sekarang
        </Link>
      </Kotak>
    )
  return (
    <Kotak
      judul="Buat kata sandi baru"
      teks="Pakai kata sandi yang belum dipakai di tempat lain."
    >
      <FormSandi
        simpan={async (sandi) => {
          await simpanSandiBaru(token, sandi)
          setSelesai(true)
        }}
      />
    </Kotak>
  )
}
