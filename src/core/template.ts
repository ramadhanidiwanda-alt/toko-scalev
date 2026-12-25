// Nama template yang diminta: dari alamat (hanya saat npm run dev), lalu
// VITE_TEMPLATE, lalu toko.config.ts.

// Saat npm run dev, tambahkan ?template=muat di alamat untuk mencoba tampilan
// lain. Pilihan itu diingat sampai tab ditutup.
function percobaan() {
  if (!import.meta.env.DEV) return null
  const kunci = "coba-template"
  try {
    const baru = new URLSearchParams(location.search).get("template")
    if (baru) sessionStorage.setItem(kunci, baru)
    return sessionStorage.getItem(kunci)
  } catch {
    return null
  }
}

export const templateDiminta = (baku: string): string =>
  percobaan() || import.meta.env.VITE_TEMPLATE || baku
