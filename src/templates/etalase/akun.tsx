import { useState } from "react"
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router"

import { Button } from "@/components/ui/button"
import {
  type Alamat,
  ambilDaftarPesanan,
  ambilPesananku,
  gantiSandi,
  hapusAlamat,
  keluar,
  type Lokasi,
  muatAkun,
  pesanGalat,
  simpanAlamat,
  simpanProfil,
  teksLokasi,
  useAkun,
} from "@/core/akun"
import { rupiah, tanggal } from "@/core/format"
import { useMuat } from "@/core/muat"
import { labelMetode } from "@/core/pesanan"
import { demo, GalatScalev } from "@/core/scalev"
import { toko } from "@/toko.config"
import { Gagal, Judul } from "./akun-bagian"
import { Isian, IsianPanjang } from "./isian"
import { DaftarLangganan, RincianLangganan } from "./langganan"
import { FormSandi } from "./masuk"
import { IsiPesanan, StatusPesanan, TautanInvoice } from "./pesanan"
import { PilihLokasi } from "./pilih-lokasi"
import { LangkahPesanan } from "./status-pesanan"

function DaftarPesanan() {
  const { data, galat, cobaLagi } = useMuat("pesanan", ambilDaftarPesanan)
  return (
    <>
      <Judul>Pesanan</Judul>
      {galat ? (
        <Gagal galat={galat} ulang={cobaLagi} />
      ) : !data ? (
        <p role="status">Memuat pesanan…</p>
      ) : !data.length ? (
        <p>
          Belum ada pesanan.{" "}
          <Link
            to="/katalog"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Lihat semua barang
          </Link>
        </p>
      ) : (
        <ul className="divide-y border-y">
          {data.map((p) => (
            <li
              key={p.id}
              className="relative flex items-center gap-4 py-5 hover:bg-muted"
            >
              {p.barang[0]?.gambar && (
                <img
                  src={p.barang[0].gambar}
                  alt=""
                  style={{ objectPosition: p.barang[0].posisi }}
                  className="size-18 shrink-0 rounded-lg object-cover md:size-22"
                />
              )}
              <div className="min-w-0 flex-1">
                <Link
                  to={`/akun/pesanan/${encodeURIComponent(p.id)}`}
                  className="font-semibold after:absolute after:inset-0"
                >
                  {p.barang[0]?.nama ?? p.nomor}
                  {p.barang.length > 1 && ` dan ${p.barang.length - 1} lainnya`}
                </Link>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {[p.nomor, p.dibuat && tanggal(p.dibuat)]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusPesanan p={p} />
                  <span className="font-bold tabular-nums">
                    {rupiah(p.total)}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function RincianPesanan() {
  const { id = "" } = useParams()
  const { data: p, galat, cobaLagi } = useMuat(id, () => ambilPesananku(id))
  const kembali = (
    <Link
      to="/akun/pesanan"
      className="mb-2 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
    >
      Semua pesanan
    </Link>
  )
  if (!p)
    return (
      <>
        {kembali}
        {galat instanceof GalatScalev && galat.status === 404 ? (
          <Judul>Pesanan tidak ditemukan</Judul>
        ) : galat ? (
          <Gagal galat={galat} ulang={cobaLagi} />
        ) : (
          <p role="status">Memuat pesanan…</p>
        )}
      </>
    )
  return (
    <>
      {kembali}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{p.nomor}</h1>
        <StatusPesanan p={p} />
      </div>
      {!p.lunas && !p.batal && p.metode !== "cod" && (
        <div className="mb-8 rounded-xl bg-secondary p-5">
          <p>
            Bayar <strong>{rupiah(p.total)}</strong> dengan{" "}
            {labelMetode(p.metode)} supaya pesanan bisa diproses.
          </p>
          <Link
            to={`/pesanan/${encodeURIComponent(p.slug)}`}
            className="mt-4 inline-grid h-12 place-items-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/85"
          >
            Bayar sekarang
          </Link>
        </div>
      )}
      <LangkahPesanan p={p} />
      <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-xl font-bold">Isi pesanan</h2>
        <TautanInvoice slug={p.slug} />
      </div>
      <IsiPesanan p={p} />
    </>
  )
}

function FormAlamat({ a, tutup }: { a?: Alamat; tutup: () => void }) {
  const [lokasi, setLokasi] = useState<Lokasi | null>(a?.location ?? null)
  const [kodePos, setKodePos] = useState(a?.postal_code ?? "")
  const [salah, setSalah] = useState("")
  const [sibuk, setSibuk] = useState(false)
  return (
    <form
      className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2 md:p-6"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const t = (k: string) => String(f.get(k) ?? "").trim()
        if (!lokasi) return setSalah("Pilih kecamatan dari daftar.")
        if (sibuk) return
        setSibuk(true)
        setSalah("")
        simpanAlamat(
          {
            name: t("penerima"),
            phone: t("telepon"),
            address: t("jalan"),
            postal_code: kodePos,
            location: lokasi,
          },
          a?.id
        ).then(tutup, (g: unknown) => {
          setSalah(pesanGalat(g))
          setSibuk(false)
        })
      }}
    >
      <Isian
        label="Nama penerima"
        id="penerima"
        required
        autoFocus
        defaultValue={a?.name}
        autoComplete="off"
      />
      <Isian
        label="Nomor WhatsApp"
        id="telepon"
        type="tel"
        required
        defaultValue={a?.phone}
        autoComplete="off"
      />
      <PilihLokasi
        lokasi={lokasi}
        kodePos={kodePos}
        pilih={(l, k) => {
          setLokasi(l)
          setKodePos(k)
        }}
      />
      <IsianPanjang
        label="Alamat lengkap"
        id="jalan"
        lebar
        required
        defaultValue={a?.address}
      />
      <p
        role="alert"
        className="text-[15px] font-medium text-destructive empty:hidden sm:col-span-2"
      >
        {salah}
      </p>
      <div className="flex gap-3 sm:col-span-2">
        <Button
          type="submit"
          disabled={sibuk}
          className="h-12 px-6 text-base font-semibold"
        >
          {sibuk ? "Menyimpan…" : "Simpan alamat"}
        </Button>
        <Button variant="ghost" className="h-12 px-4" onClick={tutup}>
          Batal
        </Button>
      </div>
    </form>
  )
}

function DaftarAlamat() {
  const { alamat } = useAkun()
  const [ubah, setUbah] = useState<string | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [salah, setSalah] = useState("")
  const tutup = () => setUbah(null)
  return (
    <>
      <Judul>Alamat</Judul>
      {!alamat.length && ubah !== "baru" && (
        <p className="mb-5">
          Belum ada alamat. Simpan satu supaya checkout lebih cepat.
        </p>
      )}
      <p
        role="alert"
        className="mb-4 font-medium text-destructive empty:hidden"
      >
        {salah}
      </p>
      <ul className="grid gap-4">
        {alamat.map((a) =>
          ubah === a.id ? (
            <li key={a.id}>
              <FormAlamat a={a} tutup={tutup} />
            </li>
          ) : (
            <li key={a.id} className="rounded-xl border p-4 md:p-6">
              <p className="font-semibold">{a.name}</p>
              <p className="text-muted-foreground">{a.phone}</p>
              <p className="mt-2">
                {[a.address, teksLokasi(a.location), a.postal_code]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {hapus === a.id ? (
                  <>
                    <Button
                      variant="destructive"
                      className="h-11 px-4"
                      onClick={() => {
                        setSalah("")
                        hapusAlamat(a.id).catch((g: unknown) =>
                          setSalah(pesanGalat(g))
                        )
                      }}
                    >
                      Ya, hapus alamat
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-11 px-4"
                      onClick={() => setHapus(null)}
                    >
                      Batal
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      className="h-11 px-4"
                      onClick={() => setUbah(a.id)}
                    >
                      Ubah
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-11 px-4"
                      onClick={() => setHapus(a.id)}
                    >
                      Hapus
                    </Button>
                  </>
                )}
              </div>
            </li>
          )
        )}
      </ul>
      <div className="mt-5">
        {ubah === "baru" ? (
          <FormAlamat tutup={tutup} />
        ) : (
          <Button
            className="h-12 px-6 text-base font-semibold"
            onClick={() => setUbah("baru")}
          >
            Tambah alamat
          </Button>
        )}
      </div>
    </>
  )
}

function Profil() {
  const { profil } = useAkun()
  const [pesan, setPesan] = useState("")
  const [pesanSandi, setPesanSandi] = useState("")
  return (
    <div className="max-w-[560px]">
      <Judul>Profil</Judul>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          setPesan("Menyimpan…")
          simpanProfil({
            name: String(f.get("nama")).trim(),
            phone: String(f.get("wa")).trim(),
          }).then(
            () => setPesan("Profil tersimpan."),
            (g: unknown) => setPesan(pesanGalat(g))
          )
        }}
      >
        <Isian
          label="Nama"
          id="nama"
          required
          defaultValue={profil.name}
          autoComplete="off"
        />
        <Isian
          label="Nomor WhatsApp"
          id="wa"
          type="tel"
          defaultValue={profil.phone}
          autoComplete="off"
        />
        <Isian
          label="Email (tidak bisa diubah)"
          id="email"
          type="email"
          readOnly
          value={profil.email}
        />
        <Button
          type="submit"
          className="h-12 justify-self-start px-6 text-base font-semibold"
        >
          Simpan profil
        </Button>
        <p role="status" className="empty:hidden">
          {pesan}
        </p>
      </form>
      <h2 className="mt-12 mb-5 border-t pt-8 text-xl font-bold">
        Ganti kata sandi
      </h2>
      <FormSandi
        simpan={async (sandi) => {
          await gantiSandi(sandi)
          setPesanSandi(
            demo
              ? "Mode demo: kata sandi akun contoh tidak ikut berubah."
              : "Kata sandi baru tersimpan."
          )
        }}
      />
      <p role="status" className="mt-4 empty:hidden">
        {pesanSandi}
      </p>
    </div>
  )
}

const menu = [
  ["Pesanan", "/akun/pesanan"],
  ...(toko.langganan ? [["Langganan", "/akun/langganan"]] : []),
  ["Alamat", "/akun/alamat"],
  ["Profil", "/akun/profil"],
]

export function Akun() {
  const { masuk, siap, gagal, profil } = useAkun()
  const { pathname } = useLocation()
  if (!masuk) return <Navigate to="/masuk" replace state={{ ke: pathname }} />
  return (
    <div className="mx-auto grid max-w-[1160px] items-start gap-6 px-4 pt-6 pb-20 md:grid-cols-[220px_1fr] md:gap-14 md:px-8 md:pt-12">
      <aside>
        <p className="mb-3 font-semibold md:mb-5 md:text-lg">
          {profil.name ? `Halo, ${profil.name}` : "Akunmu"}
        </p>
        <nav
          aria-label="Akun"
          className="flex flex-wrap gap-1 border-b pb-2 md:flex-col md:border-0"
        >
          {menu.map(([nama, ke]) => (
            <NavLink
              key={ke}
              to={ke}
              className="flex min-h-11 items-center rounded-lg px-2.5 font-medium hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:font-semibold md:px-3"
            >
              {nama}
            </NavLink>
          ))}
          <Button
            variant="ghost"
            className="h-11 justify-start px-2.5 text-base font-medium max-md:ml-auto md:px-3"
            onClick={keluar}
          >
            Keluar
          </Button>
        </nav>
      </aside>
      <div className="min-w-0">
        {!siap ? (
          gagal ? (
            <Gagal galat={new GalatScalev(500)} ulang={() => void muatAkun()} />
          ) : (
            <p role="status">Memuat akun…</p>
          )
        ) : (
          <Routes>
            <Route path="pesanan" element={<DaftarPesanan />} />
            <Route path="pesanan/:id" element={<RincianPesanan />} />
            {toko.langganan && (
              <>
                <Route path="langganan" element={<DaftarLangganan />} />
                <Route path="langganan/:id" element={<RincianLangganan />} />
              </>
            )}
            <Route path="alamat" element={<DaftarAlamat />} />
            <Route path="profil" element={<Profil />} />
            <Route path="*" element={<Navigate to="/akun/pesanan" replace />} />
          </Routes>
        )}
      </div>
    </div>
  )
}
