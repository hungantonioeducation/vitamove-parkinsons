import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Download, FileText, Activity, Calendar, ScatterChart } from "lucide-react";

export const Route = createFileRoute("/clinician")({
  head: () => ({
    meta: [
      { title: "Clinician Portal — VitaMove Parkinson's" },
      { name: "description", content: "EMR-style clinician view of patient movement, adherence, and dexterity trends." },
    ],
  }),
  component: ClinicianPage,
});

// ---- Chart 1: Tremor magnitude line chart -----------------------------------
function TremorLineChart() {
  const days = 30;
  const data = Array.from({ length: days }, (_, i) => {
    const base = 6.4 - (i / (days - 1)) * 2.1; // steady downward
    const noise = Math.sin(i * 1.3) * 0.15 + (i % 5 === 0 ? -0.1 : 0.05);
    return Math.max(3.9, +(base + noise).toFixed(2));
  });
  const w = 640, h = 220, pad = 36;
  const max = 7, min = 3.5;
  const x = (i: number) => pad + (i * (w - pad * 2)) / (days - 1);
  const y = (v: number) => pad + ((max - v) * (h - pad * 2)) / (max - min);
  const path = data.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${path} L${x(days - 1)},${h - pad} L${x(0)},${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56" role="img" aria-label="Tremor magnitude trend line chart">
      <defs>
        <linearGradient id="tremorArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[3.5, 4.5, 5.5, 6.5].map((v) => (
        <g key={v}>
          <line x1={pad} x2={w - pad} y1={y(v)} y2={y(v)} stroke="#e2e8f0" strokeDasharray="3 4" />
          <text x={8} y={y(v) + 4} fontSize="11" fill="#64748b">{v} Hz</text>
        </g>
      ))}
      {[0, 7, 14, 21, 29].map((i) => (
        <text key={i} x={x(i)} y={h - 10} fontSize="11" fill="#64748b" textAnchor="middle">Day {i + 1}</text>
      ))}
      <path d={area} fill="url(#tremorArea)" />
      <path d={path} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" />
      {data.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="3" fill="#2563EB" />
      ))}
    </svg>
  );
}

// ---- Chart 2: Adherence heatmap ---------------------------------------------
function AdherenceHeatmap() {
  const rng = (seed: number) => {
    let s = seed;
    return () => (s = (s * 9301 + 49297) % 233280) / 233280;
  };
  const rand = rng(42);
  const cells = Array.from({ length: 30 }, () => Math.floor(rand() * 4)); // 0..3
  const colors = ["#e2e8f0", "#a7f3d0", "#4ade80", "#15803d"];
  const labels = ["None", "Partial", "On track", "Full"];
  return (
    <div>
      <div className="grid grid-cols-10 gap-1.5">
        {cells.map((c, i) => (
          <div
            key={i}
            title={`Day ${i + 1}: ${labels[c]}`}
            className="aspect-square rounded-md border border-border/50"
            style={{ background: colors[c] }}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
        <span>Less</span>
        {colors.map((c, i) => (
          <span key={i} className="h-4 w-4 rounded" style={{ background: c }} aria-label={labels[i]} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

// ---- Chart 3: Dual-axis scatter ---------------------------------------------
function DexterityScatter() {
  const w = 640, h = 240, pad = 44;
  const rng = (seed: number) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  const rand = rng(7);
  const points = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    variance: 120 - i * 2 + rand() * 25, // ms flight-time variance improving
    rigidity: 7 - i * 0.12 + rand() * 1.4, // 1-10 self-reported
  }));
  const xScale = (d: number) => pad + ((d - 1) * (w - pad * 2)) / 29;
  const yLeft = (v: number) => pad + ((150 - v) * (h - pad * 2)) / 140; // 10..150 ms
  const yRight = (v: number) => pad + ((10 - v) * (h - pad * 2)) / 10;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-60" role="img" aria-label="Dexterity scatter plot">
      {[30, 60, 90, 120].map((v) => (
        <g key={v}>
          <line x1={pad} x2={w - pad} y1={yLeft(v)} y2={yLeft(v)} stroke="#e2e8f0" strokeDasharray="3 4" />
          <text x={6} y={yLeft(v) + 4} fontSize="11" fill="#2563EB">{v}ms</text>
        </g>
      ))}
      {[2, 4, 6, 8].map((v) => (
        <text key={v} x={w - 6} y={yRight(v) + 4} fontSize="11" fill="#E94E1B" textAnchor="end">{v}/10</text>
      ))}
      {[1, 8, 15, 22, 30].map((d) => (
        <text key={d} x={xScale(d)} y={h - 10} fontSize="11" fill="#64748b" textAnchor="middle">D{d}</text>
      ))}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={xScale(p.day)} cy={yLeft(p.variance)} r="4" fill="#2563EB" opacity="0.85" />
          <circle cx={xScale(p.day)} cy={yRight(p.rigidity)} r="4" fill="#E94E1B" opacity="0.85" />
        </g>
      ))}
      <text x={pad} y={16} fontSize="11" fill="#2563EB">● Flight-time variance (ms)</text>
      <text x={pad + 220} y={16} fontSize="11" fill="#E94E1B">● Self-reported rigidity (1–10)</text>
    </svg>
  );
}

function ClinicianPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Patient summary */}
      <section className="rounded-2xl border-2 border-navy bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-bold text-leaf">Clinician Portal · EMR</div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy mt-1">
              Patient Reference Profile: ID #4402
            </h1>
            <p className="mt-2 text-base text-muted-foreground">
              Current Diagnostic Status: <span className="font-semibold text-navy">Hoehn &amp; Yahr Stage II</span> ·
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-leaf/15 text-leaf px-2.5 py-0.5 text-sm font-semibold">Treatment Window Optimization Active</span>
            </p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl bg-navy text-navy-foreground px-5 py-3 font-bold hover:opacity-90 transition">
            <Download className="h-5 w-5" /> Export Clinical Report to Secure EMR
          </button>
        </div>
      </section>

      {/* Alert */}
      <section className="rounded-2xl border-2 border-flame/60 bg-flame/10 p-5 flex gap-4">
        <AlertTriangle className="h-8 w-8 text-flame shrink-0 mt-0.5" />
        <div>
          <div className="font-bold text-navy">Alert Triggered</div>
          <p className="text-base text-navy/90">
            10-Question Risk Screener flagged high-risk prodromal signs. Automated recommendation sent for local psychiatric consultation.
          </p>
        </div>
      </section>

      {/* Charts */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
          <header className="flex items-center gap-2 mb-3">
            <Activity className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">Resting Tremor Magnitude Trend</h2>
            <span className="ml-auto text-sm text-muted-foreground">30-day window</span>
          </header>
          <TremorLineChart />
          <p className="mt-2 text-sm text-muted-foreground">
            Steady downward slope in dominant tremor frequency correlates with movement therapy compliance.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <header className="flex items-center gap-2 mb-3">
            <Calendar className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">Daily Exercise &amp; Medication Adherence Matrix</h2>
          </header>
          <AdherenceHeatmap />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <header className="flex items-center gap-2 mb-3">
            <ScatterChart className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">Fine Motor Dexterity Analysis</h2>
          </header>
          <DexterityScatter />
          <p className="mt-2 text-sm text-muted-foreground">
            Finger-tapping flight-time variance vs. self-reported rigidity over 30 days.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-secondary/50 p-5 flex items-center gap-3 text-sm text-muted-foreground">
        <FileText className="h-5 w-5" />
        Reference dataset only — no PHI is transmitted from this demo view.
      </section>
    </div>
  );
}
