export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <span className="grid h-11 w-11 animate-pulse grid-cols-2 gap-[3px] rounded-lg bg-ink p-[8px]" aria-hidden>
        <span className="rounded-[2px] bg-paper" /><span className="rounded-[2px] bg-teal" /><span className="rounded-[2px] bg-teal" /><span className="rounded-[2px] bg-paper" />
      </span>
      <p className="font-mono text-sm text-ink2">Loading PixelMart…</p>
    </div>
  );
}
