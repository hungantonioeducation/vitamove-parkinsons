import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { dayKey, todayKey, useWellness, wellnessStore, type TaskId } from "@/lib/wellness-store";
import { useSettings } from "@/lib/settings-store";

export const Route = createFileRoute("/caregiver")({
  head: () => ({
    meta: [
      { title: "Caregiver summary — VitaMove Parkinson's" },
      { name: "description", content: "A read-only summary of daily activity and streak." },
    ],
  }),
  component: Caregiver,
});

const TASK_NAMES: Record<TaskId, { en: string; zh: string }> = {
  log: { en: "Daily Symptom Log", zh: "每日症狀記錄" },
  movement: { en: "Targeted Movement Therapy", zh: "針對性活動治療" },
  meds: { en: "Medication Checklist", zh: "藥物核對" },
  arcade: { en: "Cognitive Arcade Game", zh: "認知遊戲" },
};

function Caregiver() {
  const { stars, tasksDone, activeDays, restDays } = useWellness();
  const { lang } = useSettings();
  const zh = lang === "zh";
  const streak = wellnessStore.streak();
  const today = todayKey();
  const todays = tasksDone[today] ?? [];
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = dayKey(-(6 - i));
    return { day, active: activeDays.includes(day), rest: restDays.includes(day) };
  });

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-8">
      <header>
        <h1 className="text-3xl sm:text-4xl font-bold text-navy">{zh ? "照顧者摘要" : "Caregiver summary"}</h1>
        <p className="mt-3 text-base text-muted-foreground">
          {zh
            ? "這裡顯示此瀏覽器中儲存的進度，只供查看。要與另一部裝置上的家人分享，需要帳戶功能（未推出）。"
            : "This page shows progress saved in this browser, for viewing only. Sharing with a family member on another device needs accounts, which are not available yet."}
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-sm font-semibold text-muted-foreground">{zh ? "連續天數" : "Streak"}</div>
          <div className="mt-1 text-4xl font-bold text-navy tabular-nums">{streak}</div>
          <div className="text-base text-muted-foreground">{zh ? "天" : "days"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-sm font-semibold text-muted-foreground">{zh ? "健康星星" : "Wellness stars"}</div>
          <div className="mt-1 text-4xl font-bold text-navy tabular-nums">{stars}</div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card">
        <h2 className="border-b border-border px-5 py-4 text-xl font-bold text-navy">
          {zh ? "今日計劃" : "Today's plan"} ({todays.length}/4)
        </h2>
        <ul className="divide-y divide-border">
          {(Object.keys(TASK_NAMES) as TaskId[]).map((id) => {
            const isDone = todays.includes(id);
            return (
              <li key={id} className="flex items-center gap-3 px-5 py-3 text-base text-navy">
                {isDone ? <Check className="h-5 w-5 text-leaf" /> : <X className="h-5 w-5 text-muted-foreground" />}
                <span className={isDone ? "" : "text-muted-foreground"}>{zh ? TASK_NAMES[id].zh : TASK_NAMES[id].en}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-xl font-bold text-navy">{zh ? "過去 7 天" : "Last 7 days"}</h2>
        <div className="mt-4 grid grid-cols-7 gap-2 text-center text-sm">
          {week.map((d) => (
            <div key={d.day}>
              <div
                className={`mx-auto h-10 w-10 rounded-full flex items-center justify-center font-bold ${
                  d.active ? "bg-leaf text-white" : d.rest ? "bg-amber/30 text-navy" : "bg-secondary text-muted-foreground"
                }`}
                title={d.day}
              >
                {d.active ? "✓" : d.rest ? "R" : "–"}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{d.day.slice(5)}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {zh ? "✓ 完成活動　R 休息日　– 無紀錄" : "✓ active day   R rest day   – no record"}
        </p>
      </section>

      <p>
        <Link to="/dashboard" className="font-semibold text-navy underline underline-offset-4">
          {zh ? "返回儀表板" : "Back to dashboard"}
        </Link>
      </p>
    </div>
  );
}
