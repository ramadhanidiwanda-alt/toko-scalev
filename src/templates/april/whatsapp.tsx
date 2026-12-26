import { useLocation } from "react-router"

import { tautanWhatsapp } from "./menu"

// Tombol WhatsApp melayang di kanan bawah.
export function TombolWhatsapp() {
  const { pathname } = useLocation()
  const alamat = tautanWhatsapp(pathname)
  if (!alamat || pathname.startsWith("/checkout")) return null
  // Di halaman barang, HP punya bilah beli di bawah, jadi tombolnya dinaikkan.
  const naik = pathname.startsWith("/produk/") ? "max-md:bottom-[88px]" : ""
  return (
    <a
      href={alamat}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tanya lewat WhatsApp (tab baru)"
      className={`fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-[8px] bg-[#128c4a] text-white shadow-md hover:bg-[#0f7a40] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground print:hidden ${naik}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      >
        <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M9 7.5c.3 0 .5 0 .7.5l.8 2c.1.2 0 .4-.1.6l-.6.7c.8 1.6 2 2.7 3.6 3.5l.7-.8c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.3.3.6-.2 1.1-1.3 1.8-2.3 1.8-3.3-.1-7.1-3.8-7.1-6.9 0-1 .6-2.3 1.5-2.8Z"
        />
      </svg>
    </a>
  )
}
