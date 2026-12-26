// Nama template yang diminta: dari alamat (hanya saat npm run dev), lalu
// VITE_TEMPLATE, lalu toko.config.ts.

// Saat npm run dev, tambahkan ?template=muat di alamat untuk mencoba tampilan
// lain. Pilihan itu diingat sampai tab ditutup.
function percobaan(nama: "template" | "contoh") {
  if (!import.meta.env.DEV) return null
  const kunci = `coba-${nama}`
  try {
    const baru = new URLSearchParams(location.search).get(nama)
    if (baru) sessionStorage.setItem(kunci, baru)
    return sessionStorage.getItem(kunci)
  } catch {
    return null
  }
}

export const templateDiminta = (baku: string): string =>
  percobaan("template") || import.meta.env.VITE_TEMPLATE || baku

// ?contoh=1 memakai barang contoh walau kunci Scalev sudah diisi, ?contoh=0
// kembali ke Scalev. Sama seperti di atas, hanya saat npm run dev.
// Supaya menetap di komputermu, isi VITE_BARANG_CONTOH=1 di .env.development.local.
export const paksaContoh =
  import.meta.env.DEV &&
  (percobaan("contoh") ?? import.meta.env.VITE_BARANG_CONTOH) === "1"
