// Pengaturan sambungan ke Scalev. Jalankan di terminal: npm run atur
// Kunci yang ditempel tidak ditampilkan di layar dan hanya disimpan di komputermu.
import {
  chmodSync,
  existsSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const akar = join(dirname(fileURLToPath(import.meta.url)), "..")
const berkas = join(akar, process.env.ATUR_BERKAS ?? ".env.local")
const ASAL = "http://localhost:5173"
const API = "https://api.scalev.com"

function berhenti(pesan) {
  console.error(`\n${pesan}`)
  process.exit(1)
}

if (!process.stdin.isTTY || !process.stdout.isTTY)
  berhenti("Jalankan langsung di terminal, supaya kunci bisa disembunyikan.")

// Membaca satu baris. Kalau rahasia, tidak ada huruf yang tampil.
function tanya(teks, rahasia) {
  return new Promise((selesai) => {
    const { stdin, stdout } = process
    let isi = ""
    // Sembunyikan dulu, baru bertanya. Tempelan yang cepat pun tidak terlihat.
    stdin.setRawMode(true)
    stdout.write(teks)
    stdin.setEncoding("utf8")
    stdin.resume()
    const terima = (data) => {
      // Buang kode terminal, misalnya penanda tempel dan tombol panah.
      for (const h of data.replace(/\x1b\[[0-9;]*[A-Za-z~]/g, "")) {
        if (h === "\r" || h === "\n") {
          stdin.off("data", terima)
          stdin.setRawMode(false)
          stdin.pause()
          stdout.write("\n")
          return selesai(isi.trim())
        }
        if (h === "\u0003") {
          stdin.setRawMode(false)
          berhenti("Dibatalkan. Tidak ada yang disimpan.")
        }
        if (h === "\u007f" || h === "\b") {
          if (isi && !rahasia) stdout.write("\b \b")
          isi = isi.slice(0, -1)
        } else if (h >= " ") {
          isi += h
          if (!rahasia) stdout.write(h)
        }
      }
    }
    stdin.on("data", terima)
  })
}

function simpan(nilai) {
  const lama = existsSync(berkas) ? readFileSync(berkas, "utf8") : ""
  // Baris lain di berkas dibiarkan apa adanya.
  const sisa = lama
    .split(/\r?\n/)
    .filter(
      (b) =>
        b.trim() &&
        !Object.keys(nilai).some((k) => b.trim().startsWith(`${k}=`))
    )
  const isi = [...sisa, ...Object.entries(nilai).map(([k, v]) => `${k}=${v}`)]
  writeFileSync(`${berkas}.baru`, `${isi.join("\n")}\n`, { mode: 0o600 })
  renameSync(`${berkas}.baru`, berkas)
  chmodSync(berkas, 0o600)
}

async function tes(id, kunci) {
  const jawab = await fetch(`${API}/v3/stores/${id}/public/payment-methods`, {
    headers: { "X-Scalev-Storefront-Api-Key": kunci, Origin: ASAL },
    signal: AbortSignal.timeout(15000),
  })
  const izin = jawab.headers.get("access-control-allow-origin")
  if (jawab.ok) {
    const data = await jawab.json()
    console.log(`Tersambung. Metode bayar aktif: ${data.data?.length ?? 0}.`)
    if (izin !== "*" && izin !== ASAL)
      console.log(
        `Alamat ${ASAL} sepertinya belum ada di Allowed Browser Origins.`
      )
    return
  }
  const isi = await jawab.text()
  if (jawab.status === 404)
    console.log(
      "Belum tersambung: Scalev menjawab toko tidak ditemukan (404).\nPenyebabnya salah satu dari ini: paket belum aktif, kunci salah atau sudah di-revoke, atau Store ID salah."
    )
  else if (isi.includes("CORS"))
    console.log(
      `Belum tersambung: ${ASAL} belum diizinkan, atau Store ID salah.\nTambahkan alamat itu di Allowed Browser Origins.`
    )
  else if (jawab.status === 401 || jawab.status === 403)
    console.log(
      `Belum tersambung: kunci ditolak (${jawab.status}). Buat kunci baru, lalu ulangi.`
    )
  else
    console.log(
      `Belum tersambung: Scalev menjawab ${jawab.status}. Coba lagi nanti.`
    )
}

console.log("Pengaturan Scalev\n")
const id =
  process.argv[2] ?? (await tanya("Public Store ID (boleh terlihat): ", false))
if (!/^store_[A-Za-z0-9]+$/.test(id))
  berhenti("Store ID harus diawali store_. Tidak ada yang disimpan.")
if (process.argv[2]) console.log(`Public Store ID: ${id}`)

const kunci = await tanya(
  "Tempel Public API Key, lalu Enter (tidak akan terlihat): ",
  true
)
if (kunci.split("sfpk_").length > 2)
  berhenti(
    "Kuncinya tertempel lebih dari sekali. Ulangi, lalu tempel satu kali saja. Tidak ada yang disimpan."
  )
if (!/^sfpk_[A-Za-z0-9_-]+$/.test(kunci))
  berhenti(
    "Kunci harus diawali sfpk_. Kunci rahasia jenis lain tidak boleh dipakai di website. Tidak ada yang disimpan."
  )

simpan({ VITE_SCALEV_STORE_ID: id, VITE_SCALEV_API_KEY: kunci })
console.log("Tersimpan di komputer ini. Berkasnya tidak ikut ke Git.\n")
console.log("Mengecek sambungan...")
await tes(id, kunci).catch(() =>
  console.log(
    "Belum bisa menghubungi Scalev. Cek internet, lalu jalankan lagi."
  )
)
