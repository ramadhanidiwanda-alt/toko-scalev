import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { instagram } from "@/toko.april"
import { alamatSosial } from "./menu"

const panah = "size-8 border-0 bg-white shadow-md hover:bg-white"

// Foto diisi manual di toko.april.ts, tidak diambil dari Instagram.
export function DeretanInstagram() {
  if (!instagram.foto.length) return null
  return (
    <section aria-labelledby="judul-instagram" className="bg-muted py-16">
      <div className="a-wadah">
        <h2
          id="judul-instagram"
          className="mb-8 text-center text-lg font-medium"
        >
          {alamatSosial("instagram") ? (
            <a
              href={alamatSosial("instagram")}
              target="_blank"
              rel="noreferrer"
              className="a-fokus inline-block py-1 hover:underline"
            >
              {instagram.judul}
            </a>
          ) : (
            instagram.judul
          )}
        </h2>
        <Carousel opts={{ align: "start" }} aria-label="Foto toko">
          <CarouselContent className="-ml-3">
            {instagram.foto.map((src) => (
              <CarouselItem
                key={src}
                className="basis-[40%] pl-3 min-[700px]:basis-1/3"
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            aria-label="Foto sebelumnya"
            className={`${panah} left-2`}
          />
          <CarouselNext
            aria-label="Foto berikutnya"
            className={`${panah} right-2`}
          />
        </Carousel>
      </div>
    </section>
  )
}
