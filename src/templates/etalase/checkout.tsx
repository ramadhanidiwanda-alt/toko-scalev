import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react"
import { Link, useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  type Lokasi,
  muatAkun,
  pesanGalat,
  simpanAlamat,
  teksLokasi,
  useAkun,
} from "@/core/akun"
import {
  ambilKurir,
  ambilMetode,
  cekVoucher,
  hitung,
  jadiBarang,
  kunciKurir,
  pesanAkun,
  pesanTamu,
  potonganVoucher,
} from "@/core/checkout"
import { rupiah } from "@/core/format"
import { lacak } from "@/core/iklan"
import { kosongkan, ubahJumlah, useKeranjang } from "@/core/keranjang"
import { useMuat } from "@/core/muat"
import { angka, labelMetode } from "@/core/pesanan"
import { demo, GalatScalev } from "@/core/scalev"
import { toko } from "@/toko.config"
import { Isian, IsianPanjang } from "./isian"
import { IkonMetode, Jaminan } from "./jaminan"
import { KeranjangKosong } from "./keranjang"
import { PilihLokasi } from "./pilih-lokasi"
import { SaranCheckout } from "./saran-checkout"
import { Voucher } from "./voucher"

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="mb-4 text-xl font-bold">{judul}</h2>
      {children}
    </section>
  )
}

function Gagal({ galat, ulang }: { galat: unknown; ulang: () => void }) {
  return (
    <div role="alert" className="rounded-lg border px-4 py-3">
      <p className="mb-2">{pesanGalat(galat)}</p>
      <Button
        variant="outline"
        className="h-11 px-4 font-semibold"
        onClick={ulang}
      >
        Coba lagi
      </Button>
    </div>
  )
}

const pilihan =
  "flex min-h-14 cursor-pointer items-center gap-3.5 rounded-lg border px-4 py-2.5 text-base font-normal has-data-checked:border-primary has-data-checked:bg-accent"

const lamaKirim = (etd: string | null) =>
  !etd ? "" : /[a-z]/i.test(etd) ? etd : `${etd.replace("-", "–")} hari`

export function Checkout() {
  const { baris } = useKeranjang()
  const { masuk, siap, gagal } = useAkun()
  const ada = baris.length > 0
  const lacakMulai = useEffectEvent(() => lacak("InitiateCheckout", baris))
  useEffect(() => {
    if (ada) lacakMulai()
  }, [ada])
  if (!ada) return <KeranjangKosong />
  if (masuk && !siap)
    return (
      <div className="mx-auto max-w-[1160px] px-4 py-20 md:px-8">
        {gagal ? (
          <Gagal galat={new GalatScalev(500)} ulang={() => void muatAkun()} />
        ) : (
          <p role="status">Memuat alamatmu…</p>
        )}
      </div>
    )
  return <FormCheckout key={String(masuk)} />
}

function FormCheckout() {
  const pergi = useNavigate()
  const { baris, subtotal } = useKeranjang()
  const { masuk, profil, alamat } = useAkun()
  const digital = baris.every((b) => b.produk.digital)

  // "baru" = isi alamat lain sendiri. Alamat tanpa kecamatan tidak bisa dikirimi.
  const alamatSiap = alamat.filter((a) => a.location && a.postal_code)
  const [idAlamat, setIdAlamat] = useState(alamatSiap[0]?.id ?? "baru")
  const dipilih = masuk ? alamatSiap.find((a) => a.id === idAlamat) : undefined
  const [lokasiBaru, setLokasiBaru] = useState<Lokasi | null>(null)
  const [kodePosBaru, setKodePosBaru] = useState("")
  const lokasi = dipilih?.location ?? lokasiBaru
  const kodePos = dipilih?.postal_code ?? kodePosBaru

  const metode = useMuat("metode", ambilMetode)
  const [bayarDipilih, setBayar] = useState("")
  const bayar =
    metode.data?.find((m) => m.code === bayarDipilih)?.code ??
    // COD butuh kurir khusus, jadi bukan pilihan awal kalau ada cara lain.
    metode.data?.find((m) => m.code !== "cod")?.code ??
    metode.data?.[0]?.code ??
    ""

  const items = jadiBarang(baris)
  const tujuan =
    !digital && lokasi && kodePos
      ? { location_id: lokasi.id, postal_code: kodePos }
      : undefined
  const isi = { items, destination: tujuan, payment_method: bayar }
  const kunci = JSON.stringify(isi)

  const kurir = useMuat(tujuan && bayar ? kunci : null, () => ambilKurir(isi))
  const [kirimDipilih, setKirim] = useState("")
  const kirim =
    kurir.data?.find((k) => kunciKurir(k) === kirimDipilih) ?? kurir.data?.[0]

  // Voucher dicek ulang tiap kali barang, alamat, kurir, atau cara bayar berubah.
  // Voucher ongkir toko langsung terpasang, pembeli tidak perlu tahu kodenya.
  const [kode, setKode] = useState(
    digital ? "" : (toko.voucherOngkir?.kode ?? "")
  )
  const kunciHitung =
    bayar && (digital || kirim)
      ? `${kunci}|${kirim ? kunciKurir(kirim) : ""}|${kode}`
      : null
  const voucher = useMuat(kode ? kunciHitung : null, () =>
    cekVoucher(kode, isi, kirim)
  )
  const ringkasan = useMuat(kunciHitung, () => hitung(isi, kirim, kode))
  const r = ringkasan.data
  const potongan = r && voucher.data?.is_eligible ? potonganVoucher(r) : 0

  // Ref terkunci seketika, jadi klik ganda tidak membuat dua pesanan.
  const terkunci = useRef(false)
  const [mengirim, setMengirim] = useState(false)
  const [pesan, setPesan] = useState("")

  async function buat(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (terkunci.current) return
    const f = new FormData(e.currentTarget)
    const t = (k: string) => String(f.get(k) ?? "").trim()
    if (!digital && !tujuan)
      return setPesan("Pilih kecamatan dan kode posnya dulu.")
    if (!r) return setPesan("Tunggu sampai total selesai dihitung.")
    if (kode && !voucher.data)
      return setPesan(
        voucher.memuat
          ? "Tunggu sampai voucher selesai dicek."
          : "Voucher belum bisa dicek. Coba lagi, atau lepas vouchernya."
      )
    terkunci.current = true
    setMengirim(true)
    setPesan("")
    const umum = {
      items,
      payment_method: bayar,
      notes: t("catatan") || undefined,
      ...(kode && voucher.data?.is_eligible && { discount_code_code: kode }),
    }
    let sampaiKirim = false
    try {
      let idKirim = dipilih?.id
      if (masuk && !digital && !idKirim) {
        idKirim = (
          await simpanAlamat({
            name: t("nama"),
            phone: t("wa"),
            address: t("alamat"),
            postal_code: kodePos,
            location: lokasi!,
          })
        ).id
        // Kalau pesanan gagal, alamat ini tidak tersimpan dua kali.
        setIdAlamat(idKirim)
      }
      sampaiKirim = true
      const p = masuk
        ? await pesanAkun(umum, idKirim, kirim)
        : await pesanTamu(
            umum,
            {
              customer_name: t("nama"),
              customer_email: t("email"),
              customer_phone: t("wa") || undefined,
              ...(!digital && {
                shipping_address: t("alamat"),
                lokasi: lokasi!,
                postal_code: kodePos,
              }),
            },
            kirim
          )
      lacak("Purchase", baris, p)
      // Halaman bayar Scalev dipakai kalau pembeli memilih metodenya di sana.
      if (p.metode === "payment_link" && p.tujuan) {
        kosongkan()
        location.assign(p.tujuan)
        return
      }
      await pergi(`/pesanan/${encodeURIComponent(p.slug)}`, { state: "baru" })
      kosongkan()
    } catch (g) {
      terkunci.current = false
      setMengirim(false)
      setPesan(
        sampaiKirim && !(g instanceof GalatScalev)
          ? "Sambungan terputus saat pesanan dikirim. Pesanan mungkin sudah masuk, jadi cek emailmu dulu sebelum mencoba lagi."
          : pesanGalat(g)
      )
    }
  }

  const rincian: [string, number][] = r
    ? [
        ["Subtotal", angka(r.product_price)],
        ...(digital
          ? []
          : ([["Ongkir", angka(r.shipping_cost)]] as [string, number][])),
        ...(
          [
            [r.other_income_name || "Biaya lain", angka(r.other_income)],
            ["Biaya layanan", angka(r.service_fee)],
            ["Potongan voucher", -potongan],
          ] as [string, number][]
        ).filter(([, n]) => n !== 0),
      ]
    : [["Subtotal", subtotal]]

  return (
    <form
      className="mx-auto grid max-w-[1160px] items-start gap-10 px-4 pt-8 pb-20 md:grid-cols-[7fr_5fr] md:gap-16 md:px-8 md:pt-12"
      onSubmit={(e) => void buat(e)}
    >
      <title>{`Checkout · ${toko.nama}`}</title>
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight md:text-[40px]">
          Checkout
        </h1>
        {demo && (
          <p className="mt-3 rounded-lg bg-secondary px-4 py-3 text-[15px]">
            Mode demo. Pesanan tidak dikirim ke mana pun.
          </p>
        )}
        {masuk ? (
          <p className="mt-3 text-muted-foreground">
            Masuk sebagai {profil.email}
          </p>
        ) : (
          <p className="mt-3 text-muted-foreground">
            Sudah punya akun?{" "}
            <Link
              to="/masuk"
              state={{ ke: "/checkout" }}
              className="font-semibold text-primary underline underline-offset-4"
            >
              Masuk
            </Link>{" "}
            untuk memakai alamat tersimpan.
          </p>
        )}
        {masuk && !digital && alamatSiap.length > 0 && (
          <Bagian judul="Kirim ke">
            <RadioGroup
              value={idAlamat}
              onValueChange={(v) => setIdAlamat(String(v))}
              aria-label="Alamat tersimpan"
            >
              {alamatSiap.map((a) => (
                <Label key={a.id} className={pilihan}>
                  <RadioGroupItem value={a.id} />
                  <span className="min-w-0 flex-1 leading-snug">
                    {a.name}
                    <span className="block text-sm text-muted-foreground">
                      {a.address}, {teksLokasi(a.location)} {a.postal_code}
                    </span>
                  </span>
                </Label>
              ))}
              <Label className={pilihan}>
                <RadioGroupItem value="baru" />
                Kirim ke alamat lain
              </Label>
            </RadioGroup>
          </Bagian>
        )}
        {!dipilih && !(masuk && digital) && (
          <Bagian judul="Penerima">
            <div className="grid gap-4 sm:grid-cols-2">
              <Isian
                label="Nama"
                id="nama"
                required
                maxLength={200}
                defaultValue={profil.name}
                autoComplete="name"
              />
              <Isian
                label={digital ? "Nomor WhatsApp (opsional)" : "Nomor WhatsApp"}
                id="wa"
                type="tel"
                required={!digital}
                minLength={8}
                maxLength={20}
                defaultValue={profil.phone}
                autoComplete="tel"
              />
              {!masuk && (
                <Isian
                  label="Email"
                  id="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  lebar
                />
              )}
              {!digital && (
                <>
                  <PilihLokasi
                    lokasi={lokasiBaru}
                    kodePos={kodePosBaru}
                    pilih={(l, k) => {
                      setLokasiBaru(l)
                      setKodePosBaru(k)
                    }}
                  />
                  <IsianPanjang
                    label="Alamat lengkap"
                    id="alamat"
                    lebar
                    required
                    minLength={7}
                    placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                    autoComplete="street-address"
                  />
                </>
              )}
            </div>
            {masuk && !digital && (
              <p className="mt-3 text-[15px] text-muted-foreground">
                Alamat ini ikut tersimpan di akunmu.
              </p>
            )}
          </Bagian>
        )}
        <Bagian judul="Pembayaran">
          {metode.galat ? (
            <Gagal galat={metode.galat} ulang={metode.cobaLagi} />
          ) : metode.memuat ? (
            <p role="status">Memuat metode pembayaran…</p>
          ) : !metode.data?.length ? (
            <p role="alert">Toko ini belum mengaktifkan metode pembayaran.</p>
          ) : (
            <RadioGroup
              value={bayar}
              onValueChange={(v) => setBayar(String(v))}
              aria-label="Pembayaran"
            >
              {metode.data.map((m) => (
                <Label key={m.code} className={pilihan}>
                  <RadioGroupItem value={m.code} />
                  <span className="flex-1">
                    {m.code === "cod"
                      ? "COD, bayar saat barang sampai"
                      : labelMetode(m.code)}
                  </span>
                  <IkonMetode kode={m.code} />
                </Label>
              ))}
            </RadioGroup>
          )}
        </Bagian>
        {!digital && (
          <Bagian judul="Pengiriman">
            {!tujuan ? (
              <p className="text-muted-foreground">
                Pilih kecamatan dan kode pos dulu, nanti pilihan kurir muncul di
                sini.
              </p>
            ) : kurir.galat ? (
              <Gagal galat={kurir.galat} ulang={kurir.cobaLagi} />
            ) : kurir.memuat || !kurir.data ? (
              <p role="status">Menghitung ongkir…</p>
            ) : !kurir.data.length ? (
              <p role="alert">
                Belum ada kurir untuk alamat dan cara bayar ini. Coba cara bayar
                lain.
              </p>
            ) : (
              <RadioGroup
                value={kirim ? kunciKurir(kirim) : ""}
                onValueChange={(v) => setKirim(String(v))}
                aria-label="Pengiriman"
              >
                {kurir.data.map((k) => (
                  <Label key={kunciKurir(k)} className={pilihan}>
                    <RadioGroupItem value={kunciKurir(k)} />
                    <span className="flex-1">
                      {[k.courier_name, k.name].filter(Boolean).join(" ")}
                      <span className="block text-sm text-muted-foreground">
                        {lamaKirim(k.etd)}
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">
                      {angka(k.cost) ? rupiah(angka(k.cost)) : "Gratis"}
                    </span>
                  </Label>
                ))}
              </RadioGroup>
            )}
          </Bagian>
        )}
        <div className="mt-9">
          <IsianPanjang
            label="Catatan untuk toko (opsional)"
            id="catatan"
            maxLength={500}
          />
        </div>
        <SaranCheckout keranjang={baris.map((b) => b.produk)} />
      </div>
      <aside className="rounded-2xl bg-muted p-5 md:sticky md:top-36 md:p-7">
        <h2 className="text-xl font-bold">Pesanan</h2>
        <ul className="my-5 space-y-4">
          {baris.map((b) => (
            <li key={b.kunci} className="flex items-center gap-3.5">
              <img
                src={b.produk.gambar[0]}
                alt=""
                style={{ objectPosition: b.produk.posisiGambar }}
                className="size-15 rounded-lg object-cover"
              />
              <span className="min-w-0 flex-1 leading-snug">
                {b.produk.nama}
                <span className="block text-sm text-muted-foreground">
                  {b.jumlah} × {b.varian.nama}
                </span>
                <button
                  type="button"
                  aria-label={`Hapus ${b.produk.nama}`}
                  onClick={() => ubahJumlah(b.kunci, -b.jumlah)}
                  className="-ml-2 min-h-11 cursor-pointer px-2 text-sm font-medium text-primary underline underline-offset-4"
                >
                  Hapus
                </button>
              </span>
              <span className="font-semibold tabular-nums">
                {rupiah(b.jumlah * b.varian.harga)}
              </span>
            </li>
          ))}
        </ul>
        {voucher.galat ? (
          <div className="border-t py-4">
            <Gagal galat={voucher.galat} ulang={voucher.cobaLagi} />
            <button
              type="button"
              onClick={() => setKode("")}
              className="min-h-11 cursor-pointer text-sm font-medium text-primary underline underline-offset-4"
            >
              Lepas voucher {kode}
            </button>
          </div>
        ) : (
          <Voucher
            kode={kode}
            pasang={setKode}
            hasil={voucher.data}
            potongan={potongan}
            memuat={voucher.memuat || ringkasan.memuat}
            siap={kunciHitung !== null}
          />
        )}
        <dl
          className="space-y-2 border-t pt-4 tabular-nums"
          aria-busy={ringkasan.memuat}
        >
          {rincian.map(([nama, n]) => (
            <div key={nama} className="flex justify-between gap-4">
              <dt>{nama}</dt>
              <dd>{nama === "Ongkir" && !n ? "Gratis" : rupiah(n)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 pt-1 text-xl font-bold">
            <dt>Total</dt>
            <dd>
              {r
                ? rupiah(angka(r.gross_revenue))
                : ringkasan.memuat || kurir.memuat
                  ? "Menghitung…"
                  : "–"}
            </dd>
          </div>
        </dl>
        {ringkasan.galat ? (
          <div className="mt-4">
            <Gagal galat={ringkasan.galat} ulang={ringkasan.cobaLagi} />
          </div>
        ) : (
          !r &&
          !ringkasan.memuat && (
            <p className="mt-2 text-[15px] text-muted-foreground">
              Total muncul setelah alamat dan kurir dipilih.
            </p>
          )
        )}
        <Button
          type="submit"
          disabled={mengirim}
          className="mt-6 h-13 w-full text-base font-semibold"
        >
          {mengirim ? "Membuat pesanan…" : "Buat pesanan"}
        </Button>
        <p
          role="alert"
          className="mt-3 text-[15px] font-medium text-destructive empty:hidden"
        >
          {pesan}
        </p>
        <div className="mt-6 border-t pt-6">
          <Jaminan ringkas />
        </div>
      </aside>
    </form>
  )
}
