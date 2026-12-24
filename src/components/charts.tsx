"use client";
/** Lightweight SVG charts — single teal accent, mono labels. */
export function BarChart({ data, label, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; label: string; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = 640, h = 220, pad = 34, bw = data.length ? (w - pad * 2) / data.length : 0;
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">No data yet</p>;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={pad} x2={w - pad} y1={h - 28 - (h - 60) * f} y2={h - 28 - (h - 60) * f} stroke="#e4ddd0" strokeWidth="1" />)}
      {data.map((d, i) => { const bh = Math.max(2, ((h - 60) * d.value) / max); const last = i === data.length - 1; return (
        <g key={i}>
          <rect x={pad + i * bw + bw * 0.22} y={h - 28 - bh} width={bw * 0.56} height={bh} rx="3" fill={last ? "#0f766e" : "#c9beb0"}><title>{d.label}: {format(d.value)}</title></rect>
          <text x={pad + i * bw + bw / 2} y={h - 28 - bh - 6} textAnchor="middle" fontSize="11" fill="#57534e" fontFamily="monospace">{format(d.value)}</text>
          <text x={pad + i * bw + bw / 2} y={h - 10} textAnchor="middle" fontSize="11" fill="#857e74" fontFamily="monospace">{d.label}</text>
        </g> ); })}
    </svg>
  );
}
export function LineChart({ data, label, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; label: string; format?: (n: number) => string }) {
  const w = 640, h = 220, pad = 40;
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">No data yet</p>;
  const max = Math.max(1, ...data.map((d) => d.value));
  const pts = data.map((d, i) => [pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1), h - 30 - ((h - 65) * d.value) / max] as const);
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={pad} x2={w - pad} y1={h - 30 - (h - 65) * f} y2={h - 30 - (h - 65) * f} stroke="#e4ddd0" />)}
      <path d={`${path} L${pts[pts.length - 1][0]},${h - 30} L${pts[0][0]},${h - 30} Z`} fill="rgba(15,118,110,.08)" />
      <path d={path} fill="none" stroke="#0f766e" strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map((p, i) => <g key={i}><circle cx={p[0]} cy={p[1]} r="3.5" fill="#faf7f2" stroke="#0f766e" strokeWidth="2"><title>{data[i].label}: {format(data[i].value)}</title></circle>
        <text x={p[0]} y={h - 10} textAnchor="middle" fontSize="11" fill="#857e74" fontFamily="monospace">{data[i].label}</text></g>)}
    </svg>
  );
}
export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="py-8 text-center text-sm text-muted">No data yet</p>;
  return <div className="space-y-3">{data.map((d, i) => (
    <div key={d.label} className="grid grid-cols-[130px_1fr_36px] items-center gap-3 text-sm">
      <span className="truncate text-ink2">{d.label}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-raised"><span className="block h-full rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: i === 0 ? "#0f766e" : "#c9beb0" }} /></span>
      <span className="text-right font-mono text-xs">{d.value}</span>
    </div>))}</div>;
}
export const monthLabel = (m: string) => { const d = new Date(m.length <= 7 ? `${m}-02` : m); return isNaN(d.getTime()) ? m : d.toLocaleDateString("en-GB", { month: "short" }); };
