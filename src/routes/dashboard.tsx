import { createFileRoute, Link } from "@tanstack/react-router";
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
import { todayKey, useWellness, wellnessStore } from "@/lib/wellness-store";
import { useT, useTr, type Key } from "@/lib/i18n";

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
  { id: "log", title: "dash.log", desc: "dash.logDesc", icon: ClipboardList, tag: "Low energy" },
  { id: "movement", title: "dash.movement", desc: "dash.movementDesc", icon: Activity, tag: "Stiff joints" },
  { id: "meds", title: "dash.meds", desc: "dash.medsDesc", icon: Pill, tag: "Tremors" },
  { id: "arcade", title: "dash.arcade", desc: "dash.arcadeDesc", icon: Brain, tag: "Low energy" },
];

const TRIAGE: { id: string; label: Key; icon: typeof HeartPulse; recommends: TaskId }[] = [
  { id: "Stiff joints", label: "dash.stiff", icon: HeartPulse, recommends: "movement" },
  { id: "Tremors", label: "dash.tremors", icon: Sparkles, recommends: "meds" },
  { id: "Low energy", label: "dash.lowEnergy", icon: Zap, recommends: "log" },
];

function Dashboard() {
  const tr = useTr();
  const { equippedSkin, focus, tasksDone } = useWellness();
  const t = useT();
  const today = todayKey();
  const todays = tasksDone[today] ?? [];
  const done = (id: TaskId) => todays.includes(id);

  const toggleTask = (id: TaskId) => {
    wellnessStore.setTaskDone(today, id, !done(id));
  };

  const doneCount = TASKS.filter((task) => done(task.id)).length;
  const streak = wellnessStore.streak();
  const activeToday = wellnessStore.get().activeDays.includes(today);
  const restCovered = wellnessStore.get().restDays.includes(today);
  const showStreakCard = !activeToday && !restCovered && streak > 0;

  const recommendedId = focus ? TRIAGE.find((x) => x.id === focus)?.recommends ?? null : null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Avatar greeting */}
      <section className="rounded-2xl bg-secondary text-navy border border-border p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="rounded-lg bg-card p-3 shrink-0">
          <AvatarFigure skin={equippedSkin} size={230} />
        </div>
        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold text-navy/60">{t("dash.morning")}</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">{t("dash.welcome")}</h1>
          <p className="mt-2 text-base sm:text-lg text-muted-foreground">{t("dash.welcomeBody")}</p>
        </div>
      </section>

      {/* Streak protection */}
      {showStreakCard && (
        <section className="mt-6 rounded-lg bg-card border-2 border-amber/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div>
            <h2 className="text-xl font-bold text-navy">{t("dash.restTitle")}</h2>
            <p className="mt-1 text-base text-muted-foreground">{t("dash.restBody", { n: streak })}</p>
          </div>
          {wellnessStore.restAvailable() ? (
            <button
              type="button"
              onClick={() => wellnessStore.useRestDay(today)}
              className="shrink-0 rounded-full bg-amber px-6 py-3 text-base font-semibold text-amber-foreground hover:bg-amber/90 transition"
            >
              {t("dash.restButton")}
            </button>
          ) : (
            <p className="text-sm text-muted-foreground">{t("dash.restUsed")}</p>
          )}
        </section>
      )}

      {/* Triage hub */}
      <section className="mt-8 rounded-lg bg-card border border-border p-6">
        <h2 className="text-2xl font-bold text-navy">{t("dash.hurts")}</h2>
        <p className="mt-1 text-base text-muted-foreground">{t("dash.hurtsBody")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {TRIAGE.map((x) => {
            const active = focus === x.id;
            return (
              <button
                key={x.id}
                onClick={() => wellnessStore.setFocus(active ? null : x.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-base font-semibold border-2 transition ${
                  active ? "bg-navy text-navy-foreground border-navy" : "bg-card text-navy border-border hover:border-navy"
                }`}
              >
                <x.icon className="h-5 w-5" /> {t(x.label)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Today's plan — checklist */}
      <section className="mt-8 rounded-lg bg-card border border-border">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <h2 className="text-2xl font-bold text-navy">{t("dash.plan")}</h2>
          <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-navy" aria-live="polite">
            {t("dash.done", { n: doneCount })}
          </span>
        </div>
        <div className="px-2 py-1 sm:px-4" role="list">
          {TASKS.map((task) => {
            const isDone = done(task.id);
            const highlighted = recommendedId === task.id;
            const isMovement = task.id === "movement";
            const rowClass = `flex items-center gap-4 rounded-full px-3 py-4 sm:px-4 transition ${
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
                    {t(task.title as Key)}
                  </span>
                  {highlighted && (
                    <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-amber-foreground">
                      {tr("Recommended")}
                    </span>
                  )}
                  {isMovement && (
                    <span className="rounded-full bg-leaf px-2 py-0.5 text-xs font-bold text-white">{tr("Live AI hub →")}</span>
                  )}
                </span>
                <span className="mt-0.5 block text-base text-muted-foreground">{t(task.desc as Key)}</span>
              </span>
            );
            const icon = <task.icon className={`h-6 w-6 shrink-0 ${isDone ? "text-leaf" : "text-navy/70"}`} aria-hidden />;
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

      <p className="mt-8 text-center">
        <Link to="/caregiver" className="text-base font-semibold text-navy underline underline-offset-4">
          {t("dash.caregiver")}
        </Link>
      </p>
    </div>
  );
}
