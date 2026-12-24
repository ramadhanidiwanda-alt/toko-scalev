// Bentuk data untuk tampilan. Nama di komentar = kolom di Storefront API v3 yang akan mengisinya.
export type StatusStok = "in_stock" | "low_stock" | "out_of_stock"

export type Varian = {
  id: string // variants[].id
  idUnik?: string // variants[].unique_id, dipakai pelacakan iklan
  nama: string // variants[].name
  opsi: string[] // option1_value sampai option3_value
  harga: number // variants[].price
  sku?: string // variants[].sku
  berat?: number // variants[].weight, dianggap gram. Satuannya belum tertulis di dokumentasi.
  gambar?: string[] // variants[].images
  stok: StatusStok // availability.stock_status
  sisa: number | null // availability.available_qty, null = tidak dibatasi
}

export type Produk = {
  slug: string
  nama: string
  kategori: string // taxonomy.name
  jalurKategori: string // taxonomy.full_path
  ringkas: string // description
  deskripsi: string // rich_description
  gambar: string[] // images
  posisiGambar?: string // titik fokus foto (CSS object-position). Hanya untuk data contoh.
  namaOpsi: string[] // option1_name sampai option3_name
  varian: Varian[]
  tersedia: boolean // in_stock
  digital?: boolean // item_type selain physical, tidak perlu dikirim
  // Tiga kolom ini hanya terisi untuk produk dari daftar Scalev, sebelum rinciannya dimuat.
  hargaMulai?: number // price_range.min
  beragam?: boolean // is_multiple
  belumLengkap?: boolean
  isiPaket?: { nama: string; jumlah: number; slug?: string }[] // bundlelines[]
}
