import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  Brain,
  Check,
  ClipboardList,
  HeartPulse,
  Pill,
  Sparkles,
  Zap,
} from "lucide-react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { useWellness, wellnessStore } from "@/lib/wellness-store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — VitaMove Parkinson's" },
      { name: "description", content: "Your personalized daily wellness dashboard." },
    ],
  }),
  component: Dashboard,
});

type TaskId = "log" | "movement" | "meds" | "arcade";
type Task = {
  id: TaskId;
  title: string;
  desc: string;
  icon: typeof Activity;
  tag: string; // matches triage focus
};

const TASKS: Task[] = [
  { id: "log", title: "Daily Symptom Log", desc: "2-minute mood + body check-in.", icon: ClipboardList, tag: "Low Energy" },
  { id: "movement", title: "Targeted Movement Therapy", desc: "12-min seated mobility focused on hands & posture.", icon: Activity, tag: "Stiff Joints" },
  { id: "meds", title: "Medication Checklist", desc: "Confirm today's doses & timing.", icon: Pill, tag: "Tremors" },
  { id: "arcade", title: "Cognitive Arcade Game", desc: "5-min focus & reaction training.", icon: Brain, tag: "Low Energy" },
];

const TRIAGE: { id: string; label: string; icon: typeof HeartPulse; recommends: TaskId }[] = [
  { id: "Stiff Joints", label: "Stiff Joints", icon: HeartPulse, recommends: "movement" },
  { id: "Tremors", label: "Tremors", icon: Sparkles, recommends: "meds" },
  { id: "Low Energy", label: "Low Energy", icon: Zap, recommends: "log" },
];

function Dashboard() {
  const { equippedSkin, focus } = useWellness();
  const [done, setDone] = useState<Record<TaskId, boolean>>({
    log: false, movement: false, meds: false, arcade: false,
  });

  const toggleTask = (id: TaskId) => {
    setDone((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const doneCount = TASKS.filter((t) => done[t.id]).length;

  const recommendedId =
    focus ? TRIAGE.find((t) => t.id === focus)?.recommends ?? null : null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Avatar greeting */}
      <section className="rounded-3xl bg-gradient-to-br from-navy to-[oklch(0.32_0.1_260)] text-navy-foreground p-6 sm:p-8 shadow-lg flex flex-col sm:flex-row items-center gap-6">
        <div className="rounded-2xl bg-card p-3 shrink-0">
          <AvatarFigure skin={equippedSkin} size={230} />
        </div>
        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold uppercase tracking-wider text-amber">Good morning</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">Welcome back to your plan</h1>
          <p className="mt-2 text-base sm:text-lg text-navy-foreground/85">
            Parker is right here with you. Let's take today gently — one step at a time.
          </p>
        </div>
      </section>

      {/* Triage hub */}
      <section className="mt-8 rounded-2xl bg-card border border-border p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-navy">What hurts most today?</h2>
        <p className="mt-1 text-base text-muted-foreground">
          Tap to highlight the most helpful task in your plan.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {TRIAGE.map((t) => {
            const active = focus === t.id;
            return (
              <button
                key={t.id}
                onClick={() => wellnessStore.setFocus(active ? null : t.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-base font-semibold border-2 transition ${
                  active
                    ? "bg-navy text-navy-foreground border-navy shadow-md"
                    : "bg-card text-navy border-border hover:border-navy"
                }`}
              >
                <t.icon className="h-5 w-5" /> {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Today's Plan — checklist */}
      <section className="mt-8 rounded-2xl bg-card border border-border shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <h2 className="text-2xl font-bold text-navy">Today's Plan</h2>
          <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-navy" aria-live="polite">
            {doneCount} of {TASKS.length} done
          </span>
        </div>
        <div className="px-2 py-1 sm:px-4" role="list">
          {TASKS.map((task) => {
            const isDone = done[task.id];
            const highlighted = recommendedId === task.id;
            const isMovement = task.id === "movement";
            const rowClass = `flex items-center gap-4 rounded-xl px-3 py-4 sm:px-4 transition ${
              highlighted ? "bg-amber/10" : "hover:bg-secondary/60"
            }`;
            const box = (
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 ${
                  isDone ? "border-leaf bg-leaf text-white" : "border-navy bg-card text-transparent"
                }`}
                aria-hidden
              >
                <Check className="h-5 w-5" strokeWidth={3} />
              </span>
            );
            const text = (
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`text-lg font-bold ${isDone ? "text-navy/60 line-through" : "text-navy"}`}>
                    {task.title}
                  </span>
                  {highlighted && (
                    <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-amber-foreground">
                      Recommended
                    </span>
                  )}
                  {isMovement && (
                    <span className="rounded-full bg-leaf px-2 py-0.5 text-xs font-bold text-white">
                      Live AI Hub →
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-base text-muted-foreground">{task.desc}</span>
              </span>
            );
            const icon = (
              <task.icon
                className={`h-6 w-6 shrink-0 ${isDone ? "text-leaf" : "text-navy/70"}`}
                aria-hidden
              />
            );
            return (
              <div key={task.id} role="listitem" className="border-b border-border last:border-b-0">
                {isMovement ? (
                  <Link to="/therapy" className={rowClass}>
                    {box}
                    {text}
                    {icon}
                  </Link>
                ) : (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    onClick={() => toggleTask(task.id)}
                    className={`${rowClass} w-full text-left`}
                  >
                    {box}
                    {text}
                    {icon}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
