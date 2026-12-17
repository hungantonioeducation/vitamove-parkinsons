import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Download, FileText, HeartPulse, BarChart3, Target } from "lucide-react";
import { useTr } from "@/lib/i18n";
import { dayKey, useWellness, wellnessStore } from "@/lib/wellness-store";

/* Printable report. Hidden on screen; the "Export as PDF" button opens the print dialog, where the browser saves it as a PDF. */
function ClinicalReport() {
  const w = useWellness();
  // Set after load, so the server and browser render the same HTML.
  const [generated, setGenerated] = useState("");
  useEffect(() => setGenerated(new Date().toLocaleString()), []);
  const streak = wellnessStore.streak();
  const days = Array.from({ length: 14 }, (_, i) => dayKey(-(13 - i)));
  const cell = { border: "1px solid #999", padding: "4px 6px", textAlign: "left" as const };
  return (
    <section id="clinical-report" className="print-only">
      <h1>VitaMove clinical report</h1>
      <p>Generated {generated}</p>
      <p>
        Sections marked (browser data) come from this device only. Sections marked (demo) are sample values, not patient records.
      </p>

      <h2>Summary (browser data)</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <tbody>
          <tr><td style={cell}>Current streak (days)</td><td style={cell}>{streak}</td></tr>
          <tr><td style={cell}>Wellness stars</td><td style={cell}>{w.stars}</td></tr>
        </tbody>
      </table>

      <h2>Daily tasks, last 14 days (browser data)</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={cell}>Date</th>
            <th style={cell}>Tasks completed (of 4)</th>
            <th style={cell}>Active day</th>
            <th style={cell}>Tasks</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => {
            const tasks = w.tasksDone[day] ?? [];
            return (
              <tr key={day}>
                <td style={cell}>{day}</td>
                <td style={cell}>{tasks.length}</td>
                <td style={cell}>{w.activeDays.includes(day) ? "yes" : "no"}</td>
                <td style={cell}>{tasks.join(", ") || "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>Daily plan completion, last 7 days (demo)</h2>
      <p>{COMPLETED_PER_DAY.map((n) => `${n}/4`).join(", ")}</p>

      <h2>Exercise targets (demo)</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={cell}>Exercise</th>
            <th style={cell}>Measure</th>
            <th style={cell}>Target (degrees)</th>
            <th style={cell}>Average (degrees)</th>
          </tr>
        </thead>
        <tbody>
          {EXERCISE_TARGETS.map((e) => (
            <tr key={e.name}>
              <td style={cell}>{e.name}</td>
              <td style={cell}>{e.measure}</td>
              <td style={cell}>{e.target}</td>
              <td style={cell}>{e.average}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>What hurts most today, last 14 days (demo)</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={cell}>Focus</th>
            <th style={cell}>Days</th>
            <th style={cell}>Note</th>
          </tr>
        </thead>
        <tbody>
          {SYMPTOM_FOCUS.map((s) => (
            <tr key={s.label}>
              <td style={cell}>{s.label}</td>
              <td style={cell}>{s.count}</td>
              <td style={cell}>{s.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export const Route = createFileRoute("/clinician")({
  head: () => ({
    meta: [
      { title: "Clinician Portal — VitaMove Parkinson's" },
      { name: "description", content: "EMR-style clinician view of patient movement, adherence, and dexterity trends." },
    ],
  }),
  component: ClinicianPage,
});

// ---- Chart 1: Today's Plan completion, last 7 days --------------------------
// Matches the 4 tasks on the patient dashboard checklist. Demo values.
const COMPLETED_PER_DAY = [2, 3, 2, 4, 3, 3, 2]; // out of 4 tasks
function CompletionChart() {
  const tr = useTr();
  const w = 640, h = 220, pad = 36;
  const barW = ((w - pad * 2) / COMPLETED_PER_DAY.length) * 0.55;
  const slot = (w - pad * 2) / COMPLETED_PER_DAY.length;
  const y = (pct: number) => pad + ((100 - pct) * (h - pad * 2)) / 100;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56" role="img" aria-label={tr("Daily task completion bar chart, last 7 days")}>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={pad} x2={w - pad} y1={y(v)} y2={y(v)} stroke="#e2e8f0" strokeDasharray="3 4" />
          <text x={6} y={y(v) + 4} fontSize="11" fill="#64748b">{v}%</text>
        </g>
      ))}
      {COMPLETED_PER_DAY.map((n, i) => {
        const pct = (n / 4) * 100;
        const x0 = pad + i * slot + (slot - barW) / 2;
        return (
          <g key={i}>
            <rect x={x0} y={y(pct)} width={barW} height={h - pad - y(pct)} rx="4" fill="#004AAD" opacity={i === 6 ? 1 : 0.75} />
            <text x={x0 + barW / 2} y={y(pct) - 6} fontSize="11" fill="#0f172a" textAnchor="middle">{n}/4</text>
            <text x={x0 + barW / 2} y={h - 10} fontSize="11" fill="#64748b" textAnchor="middle">
              {i === 6 ? tr("Today") : tr("Day {n}", { n: i + 1 })}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ---- Chart 1b: Exercise targets vs. average reached -------------------------
// Targets come from the Movement Hub thresholds (targetAbove). Averages are demo values.
const EXERCISE_TARGETS = [
  { name: "Seated Hand Mobility", measure: "Elbow extension", target: 160, average: 148 },
  { name: "LSVT BIG Reaching", measure: "Hip → shoulder → elbow", target: 150, average: 136 },
];
function ExerciseTargets() {
  const tr = useTr();
  const max = 180;
  return (
    <ul className="space-y-5">
      {EXERCISE_TARGETS.map((e) => (
        <li key={e.name}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-bold text-navy">{tr(e.name)}</span>
            <span className="text-sm text-muted-foreground">{tr(e.measure)}</span>
          </div>
          <div className="relative mt-2 h-5 rounded-full bg-secondary">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-navy"
              style={{ width: `${(e.average / max) * 100}%` }}
              role="img"
              aria-label={tr("Average {n} degrees", { n: e.average })}
            />
            <div
              className="absolute inset-y-[-4px] w-0.5 bg-amber"
              style={{ left: `${(e.target / max) * 100}%` }}
              aria-hidden
            />
          </div>
          <div className="mt-1 flex justify-between text-sm text-muted-foreground">
            <span>{tr("Average {n}°", { n: e.average })}</span>
            <span>{tr("Target {n}°", { n: e.target })}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

// ---- Chart 2: "What hurts most today?" symptom focus -----------------------
// Counts of the triage options patients pick on the dashboard. Demo values.
const SYMPTOM_FOCUS = [
  { label: "Stiff Joints", count: 9, note: "Suggests movement therapy" },
  { label: "Tremors", count: 6, note: "Suggests the medication checklist" },
  { label: "Low Energy", count: 4, note: "Suggests the daily symptom log" },
];
function SymptomFocus() {
  const tr = useTr();
  const max = Math.max(...SYMPTOM_FOCUS.map((s) => s.count));
  return (
    <ul className="space-y-5">
      {SYMPTOM_FOCUS.map((s) => (
        <li key={s.label}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-bold text-navy">{tr(s.label)}</span>
            <span className="text-sm font-bold text-navy tabular-nums">{tr("{n} days", { n: s.count })}</span>
          </div>
          <div className="mt-2 h-4 rounded-full bg-secondary">
            <div
              className="h-4 rounded-full bg-navy"
              style={{ width: `${(s.count / max) * 100}%` }}
              role="img"
              aria-label={tr("{label}: {n} days", { label: tr(s.label), n: s.count })}
            />
          </div>
          <div className="mt-1 text-sm text-muted-foreground">{tr(s.note)}</div>
        </li>
      ))}
    </ul>
  );
}

function ClinicianPage() {
  const tr = useTr();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <ClinicalReport />
      {/* Patient summary */}
      <section className="rounded-lg border-2 border-navy bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-leaf">{tr("Clinician Portal · EMR")}</div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy mt-1">
              {tr("Patient Reference Profile: ID #4402")}
            </h1>
            <p className="mt-2 text-base text-muted-foreground">
              {tr("Current Diagnostic Status:")} <span className="font-semibold text-navy">{tr("Hoehn & Yahr Stage II")}</span> ·
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-leaf/15 text-leaf px-2.5 py-0.5 text-sm font-semibold">{tr("Treatment Window Optimization Active")}</span>
            </p>
          </div>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-navy text-navy-foreground px-5 py-3 font-bold hover:opacity-90 transition">
            <Download className="h-5 w-5" /> {tr("Export report as PDF")}
          </button>
        </div>
      </section>

      {/* Alert */}
      <section className="rounded-lg border-2 border-flame/60 bg-flame/10 p-5 flex gap-4">
        <AlertTriangle className="h-8 w-8 text-flame shrink-0 mt-0.5" />
        <div>
          <div className="font-bold text-navy">{tr("Alert Triggered")}</div>
          <p className="text-base text-navy/90">
            {tr("10-Question Risk Screener flagged high-risk prodromal signs. Automated recommendation sent for local psychiatric consultation.")}
          </p>
        </div>
      </section>

      {/* Charts */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-6">
          <header className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">{tr("Daily Plan Completion")}</h2>
            <span className="ml-auto text-sm text-muted-foreground">{tr("Last 7 days")}</span>
          </header>
          <CompletionChart />
          <p className="mt-2 text-sm text-muted-foreground">
            {tr("Share of the 4 daily tasks (symptom log, movement therapy, medication checklist, cognitive game) completed each day.")}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <header className="flex items-center gap-2 mb-3">
            <HeartPulse className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">{tr("What Hurts Most Today?")}</h2>
            <span className="ml-auto text-sm text-muted-foreground">{tr("Last 14 days")}</span>
          </header>
          <SymptomFocus />
          <p className="mt-4 text-sm text-muted-foreground">
            {tr("How often patients chose each option on the dashboard triage.")}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <header className="flex items-center gap-2 mb-3">
            <Target className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">{tr("Movement Targets vs. Reached")}</h2>
          </header>
          <ExerciseTargets />
          <p className="mt-4 text-sm text-muted-foreground">
            {tr("Average peak joint angle across recent sessions, against the target set in the Movement Hub.")}
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-secondary/50 p-5 flex items-center gap-3 text-sm text-muted-foreground">
        <FileText className="h-5 w-5" />
        {tr("Demo data only — the charts show sample values, not real patient records. No PHI is transmitted from this view.")}
      </section>
    </div>
  );
}
