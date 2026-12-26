import { Link } from "react-router"

import { toko } from "@/toko.config"

// Nama toko sebagai tulisan. Nama yang panjang dipotong di layar sempit.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label={`${toko.nama}, beranda`}
      className={`a-fokus flex min-h-11 min-w-0 items-center ${className}`}
    >
      <span className="truncate text-xs font-medium tracking-[0.04em] uppercase min-[480px]:text-base min-[480px]:tracking-[0.08em] min-[1000px]:text-lg min-[1200px]:text-xl">
        {toko.nama}
      </span>
    </Link>
  )
}
