// Tempat sementara selagi data dimuat dari jaringan.
const Blok = ({ className }: { className: string }) => (
  <div
    className={`rounded-md bg-muted motion-safe:animate-pulse ${className}`}
  />
)

const Status = () => (
  <span role="status" className="sr-only">
    Memuat barang
  </span>
)

export function KerangkaKartu() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col">
      <Blok className="aspect-[4/5] rounded-xl" />
      <div className="pt-3">
        <Blok className="h-4 w-4/5" />
        <Blok className="mt-2 h-5 w-1/2" />
        <Blok className="mt-2 h-3 w-1/4" />
      </div>
    </div>
  )
}

// Susunan kolom sama dengan grid di halaman katalog.
export function KerangkaGrid({ jumlah }: { jumlah: number }) {
  return (
    <div>
      <Status />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-10 xl:grid-cols-4">
        {Array.from({ length: jumlah }, (_, i) => (
          <KerangkaKartu key={i} />
        ))}
      </div>
    </div>
  )
}

export function KerangkaDetail() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-4 pb-28 md:px-8 md:pt-6 md:pb-20">
      <Status />
      <div aria-hidden="true">
        <Blok className="mb-4 h-5 w-56 max-w-full" />
        <div className="grid items-start gap-7 md:grid-cols-[7fr_5fr] md:gap-14">
          <div>
            <Blok className="aspect-square max-h-[640px] w-full rounded-2xl" />
            <div className="mt-3 flex gap-3">
              <Blok className="size-20 rounded-lg" />
              <Blok className="size-20 rounded-lg" />
              <Blok className="size-20 rounded-lg" />
            </div>
          </div>
          <div>
            <Blok className="h-9 w-4/5 md:h-12" />
            <Blok className="mt-3 h-5 w-full" />
            <Blok className="mt-2 h-5 w-2/3" />
            <Blok className="mt-5 h-10 w-40" />
            <Blok className="mt-6 h-5 w-24" />
            <div className="mt-2.5 flex gap-2.5">
              <Blok className="h-12 w-24 rounded-lg" />
              <Blok className="h-12 w-24 rounded-lg" />
            </div>
            <div className="mt-7 flex gap-3">
              <Blok className="h-13 w-32 shrink-0 rounded-lg" />
              <Blok className="h-13 flex-1 rounded-lg max-md:hidden" />
            </div>
            <Blok className="mt-3 h-13 w-full rounded-lg max-md:hidden" />
            <div className="mt-7 space-y-3 border-t pt-5">
              <Blok className="h-4 w-full" />
              <Blok className="h-4 w-5/6" />
              <Blok className="h-4 w-3/4" />
            </div>
          </div>
        </div>
        <div className="mt-14 grid gap-12 border-t pt-10 md:mt-20 md:grid-cols-[7fr_5fr] md:gap-14 md:pt-14">
          <div className="space-y-3">
            <Blok className="h-8 w-40" />
            <Blok className="h-5 w-full" />
            <Blok className="h-5 w-11/12" />
            <Blok className="h-5 w-2/3" />
          </div>
          <div className="space-y-3">
            <Blok className="h-8 w-52 max-w-full" />
            <Blok className="h-12 w-full" />
            <Blok className="h-12 w-full" />
            <Blok className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
