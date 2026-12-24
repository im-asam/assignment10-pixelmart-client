import type { ReactNode } from "react";
export function StaticPage({ index, title, intro, children }: { index: string; title: string; intro: string; children: ReactNode }) {
  return (
    <div className="wrap max-w-3xl py-14">
      <p className="font-mono text-xs text-teal">{index}</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-ink2">{intro}</p>
      <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-ink2 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </div>
  );
}
