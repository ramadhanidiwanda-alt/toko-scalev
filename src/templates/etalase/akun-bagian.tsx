import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { pesanGalat } from "@/core/akun"

export const Judul = ({ children }: { children: ReactNode }) => (
  <h1 className="mb-6 text-3xl font-bold tracking-tight">{children}</h1>
)

export function Gagal({ galat, ulang }: { galat: unknown; ulang: () => void }) {
  return (
    <div role="alert">
      <p className="mb-4">{pesanGalat(galat)}</p>
      <Button className="h-12 px-6 text-base font-semibold" onClick={ulang}>
        Coba lagi
      </Button>
    </div>
  )
}
