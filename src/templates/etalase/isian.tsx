import type { ComponentProps, ReactNode } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Dasar = { label: string; id: string; lebar?: boolean }

export function Baris({
  label,
  id,
  lebar,
  children,
}: Dasar & { children: ReactNode }) {
  return (
    <div className={`grid gap-2 ${lebar ? "sm:col-span-2" : ""}`}>
      <Label htmlFor={id} className="text-[15px]">
        {label}
      </Label>
      {children}
    </div>
  )
}

export function Isian({
  label,
  id,
  lebar,
  ...sisa
}: ComponentProps<typeof Input> & Dasar) {
  return (
    <Baris label={label} id={id} lebar={lebar}>
      <Input
        id={id}
        name={id}
        className="h-12 px-3.5 text-base md:text-base"
        {...sisa}
      />
    </Baris>
  )
}

export function IsianPanjang({
  label,
  id,
  lebar,
  ...sisa
}: ComponentProps<typeof Textarea> & Dasar) {
  return (
    <Baris label={label} id={id} lebar={lebar}>
      <Textarea
        id={id}
        name={id}
        rows={3}
        className="px-3.5 py-3 text-base md:text-base"
        {...sisa}
      />
    </Baris>
  )
}
