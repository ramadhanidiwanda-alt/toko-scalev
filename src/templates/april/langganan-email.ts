// Dipakai form di kaki halaman dan pop-up.
// BELUM mengirim email ke mana pun, karena Scalev tidak menyediakan tempatnya.
// Untuk menyambungkan layanan newsletter: panggil alamat form publik layanan itu
// di sini (jangan taruh kunci rahasia di frontend), lalu kembalikan
// { tersimpan: true } hanya kalau layanan menjawab berhasil.
// Ubah juga emailTersambung ke true, supaya keterangan di pop-up ikut berganti.
// Jangan simpan email di localStorage dan jangan dicetak ke console.
export const emailTersambung: boolean = false

export async function kirimEmail(
  email: string
): Promise<{ tersimpan: boolean }> {
  void email
  return { tersimpan: false }
}
