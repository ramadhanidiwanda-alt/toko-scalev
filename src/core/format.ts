export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID")

export const tanggal = (t: string, jam = false) =>
  new Date(t).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(jam && { hour: "2-digit", minute: "2-digit" }),
    timeZone: "Asia/Jakarta",
  })
