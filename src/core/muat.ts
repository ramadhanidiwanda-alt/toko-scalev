import { useEffect, useEffectEvent, useState } from "react"

// Memuat data dari jaringan. Kunci berubah = muat ulang, null = belum perlu.
// Jawaban yang datang terlambat untuk kunci lama diabaikan.
export function useMuat<T>(kunci: string | null, ambil: () => Promise<T>) {
  const [hasil, setHasil] = useState<{
    kunci: string
    data?: T
    galat?: unknown
  }>()
  const [ulang, setUlang] = useState(0)
  const panggil = useEffectEvent(ambil)
  const penuh = kunci === null ? null : `${kunci}#${ulang}`

  useEffect(() => {
    if (penuh === null) return
    let hidup = true
    panggil().then(
      (data) => hidup && setHasil({ kunci: penuh, data }),
      (galat: unknown) => hidup && setHasil({ kunci: penuh, galat })
    )
    return () => {
      hidup = false
    }
  }, [penuh])

  const cocok = penuh !== null && hasil?.kunci === penuh ? hasil : undefined
  return {
    data: cocok?.data,
    galat: cocok?.galat,
    memuat: penuh !== null && !cocok,
    cobaLagi: () => setUlang((n) => n + 1),
  }
}
