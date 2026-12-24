"use client";
import Link from "next/link";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap flex flex-col items-center py-28 text-center">
      <p className="font-mono text-xs text-red">Something broke</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">This page hit a snag</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">{error.message || "An unexpected error occurred. Your cart and account are safe."}</p>
      <div className="mt-7 flex gap-3">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Back home</Link>
      </div>
    </div>
  );
}
