import { useEffect } from "react";
import { settingsStore, useSettings } from "@/lib/settings-store";
import { translate } from "@/lib/i18n";
import { todayKey, wellnessStore } from "@/lib/wellness-store";

/**
 * Shows the daily reminder once, at the chosen time, while the app is open in a tab.
 * Browsers don't allow reminders to fire from a closed tab without a server, so this is a best-effort reminder.
 */
export function ReminderWatcher() {
  const { reminderTime, lastReminderDay, lang } = useSettings();

  useEffect(() => {
    if (!reminderTime || typeof window === "undefined" || !("Notification" in window)) return;
    const check = () => {
      if (Notification.permission !== "granted") return;
      const day = todayKey();
      if (lastReminderDay === day) return;
      const now = new Date();
      const [h, m] = reminderTime.split(":").map(Number);
      const due = now.getHours() > h || (now.getHours() === h && now.getMinutes() >= m);
      if (!due) return;
      if (wellnessStore.get().activeDays.includes(day)) {
        settingsStore.set({ lastReminderDay: day }); // already did something today
        return;
      }
      new Notification("VitaMove", { body: translate(lang, "settings.reminderBody"), tag: "vitamove-daily" });
      settingsStore.set({ lastReminderDay: day });
    };
    check();
    const id = window.setInterval(check, 30000);
    return () => window.clearInterval(id);
  }, [reminderTime, lastReminderDay, lang]);

  return null;
}
