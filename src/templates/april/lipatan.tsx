import { Minus, Plus } from "lucide-react"
import type { ReactNode } from "react"

// Bagian yang bisa dibuka-tutup. Pakai <details> bawaan browser.
export function Lipatan({
  judul,
  terbuka,
  children,
}: {
  judul: string
  terbuka?: boolean
  children: ReactNode
}) {
  return (
    <details open={terbuka} className="group border-t last:border-b">
      <summary className="a-fokus flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 text-[13px] tracking-[0.12em] uppercase [&::-webkit-details-marker]:hidden">
        {judul}
        <Plus className="size-4 group-open:hidden" aria-hidden="true" />
        <Minus className="size-4 not-group-open:hidden" aria-hidden="true" />
      </summary>
      <div className="pb-5 text-sm leading-relaxed">{children}</div>
    </details>
  )
}
