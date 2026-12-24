import { Kaki as KakiEtalase } from "@/templates/etalase/kaki"
import { toko } from "@/toko.config"

// Jaminan di atas kaki Etalase. Warna hitamnya dari --primary di tema.css.
export function Kaki() {
  return (
    <>
      {toko.jaminan.length > 0 && (
        <section
          aria-label="Jaminan toko"
          className="border-b border-white/20 bg-primary text-white"
        >
          <ul className="mx-auto grid max-w-[1360px] grid-cols-2 gap-6 px-4 py-10 md:px-8 lg:grid-cols-4">
            {toko.jaminan.map((j) => (
              <li key={j.judul}>
                <h2 className="mb-1 text-[22px] leading-tight font-bold text-sorot">
                  {j.judul}
                </h2>
                <p>{j.teks}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <KakiEtalase />
    </>
  )
}
