import { cn } from "@/lib/utils";

export function AdminSpinner({
  className,
  trackClassName,
}: {
  className?: string;
  trackClassName?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block size-6 rounded-full border-2 border-[#2a2a2a] border-t-primary",
        "animate-spin",
        trackClassName,
        className
      )}
      aria-hidden
    />
  );
}

export function AdminRouteLoading() {
  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label="Loading">
      <section className="rounded-[1.75rem] bg-[#111111] p-5 outline outline-1 outline-[#2e2e2e] sm:p-6">
        <div className="flex items-center gap-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-[1.25rem] bg-primary">
            <AdminSpinner
              className="size-6"
              trackClassName="border-black border-t-[#111111]"
            />
          </span>
          <div className="min-w-0 space-y-2">
            <div className="h-2.5 w-24 rounded bg-[#2a2a2a]" />
            <div className="h-6 w-52 max-w-full rounded bg-[#2a2a2a]" />
          </div>
        </div>
      </section>

      <section className="flex min-h-[22rem] items-center justify-center rounded-[1.75rem] bg-[#141414] outline outline-1 outline-[#2e2e2e]">
        <div className="flex flex-col items-center gap-3">
          <AdminSpinner className="size-7" />
          <p className="text-sm font-medium text-[#c8c8c8]">Loading</p>
        </div>
      </section>
    </div>
  );
}

export function AdminScreenLoading() {
  return (
    <div
      className="flex min-h-svh items-center justify-center bg-black"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="flex size-14 items-center justify-center rounded-[1.25rem] bg-primary">
          <AdminSpinner
            className="size-6"
            trackClassName="border-black border-t-[#111111]"
          />
        </span>
        <p className="text-sm font-medium text-[#c8c8c8]">Loading</p>
      </div>
    </div>
  );
}

export function AdminPreviewLoading() {
  return (
    <div
      className="absolute inset-0 z-10 flex items-center justify-center bg-[#111111]"
      role="status"
      aria-live="polite"
      aria-label="Loading preview"
    >
      <AdminSpinner className="size-7" />
    </div>
  );
}
