import { toko } from "@/toko.config"

// Lambang kursi. Ganti berkas ini dengan logo tokomu sendiri.
export function Logo({ terang = false }: { terang?: boolean }) {
  return (
    <span
      className={`flex items-center gap-2.5 ${terang ? "text-white" : "text-primary"}`}
    >
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <rect width="40" height="40" rx="9" className="fill-sorot" />
        <path d="M13 8.5h14v13H13z" fill="#172033" />
        <path
          d="M10 24h20M12.5 24v8M27.5 24v8"
          fill="none"
          stroke="#172033"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[17px] leading-[1.05] font-extrabold tracking-tight max-[359px]:max-w-[5.5rem] min-[360px]:text-[19px] min-[360px]:whitespace-nowrap sm:text-[21px]">
        {toko.nama}
      </span>
    </span>
  )
}
