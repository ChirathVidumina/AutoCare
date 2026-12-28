const bar = "animate-pulse rounded-full bg-[#e5e7eb]";
const columnWidths = ["w-16", "w-20", "w-20", "w-8", "w-10", "w-16", "w-24"];

/** Placeholder shown while stock movements load (A07.12). */
export default function StockMovementsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading stock movements…</span>
      <div aria-hidden="true">
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="flex items-start justify-between rounded-xl border border-[#e5e7eb] bg-white p-5"
            >
              <div className="space-y-4">
                <div className={`h-3 w-32 ${bar}`} />
                <div className="h-7 w-20 animate-pulse rounded-md bg-[#e5e7eb]" />
              </div>
              <div className="h-12 w-12 animate-pulse rounded-xl bg-[#eef0f3]" />
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          {["w-full max-w-md", "w-48", "w-64"].map((width) => (
            <div
              key={width}
              className={`flex h-[46px] items-center rounded-lg border border-[#e5e7eb] bg-white px-4 ${width}`}
            >
              <div className={`h-3 w-1/2 ${bar}`} />
            </div>
          ))}
        </div>

        <div className="mt-7 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white">
          {Array.from({ length: 9 }, (_, row) => (
            <div
              key={row}
              className={`grid grid-cols-7 items-center gap-4 px-6 ${
                row === 0 ? "h-12 bg-[#f5f7fb]" : "h-[62px] border-t border-[#e5e7eb]"
              }`}
            >
              {columnWidths.map((width, column) => (
                <div key={column} className={`h-3 max-w-full ${width} ${bar}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
