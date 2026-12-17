import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { settingsStore, useSettings, type Lang, type TextSize } from "@/lib/settings-store";
import { useT } from "@/lib/i18n";

const SIZES: TextSize[] = ["normal", "large", "xlarge"];
const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "zh", label: "繁體中文" },
];

export function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const s = useSettings();
  const t = useT();

  const enableReminder = async (time: string) => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    settingsStore.set({ reminderTime: time, lastReminderDay: null });
  };

  const blocked = typeof window !== "undefined" && "Notification" in window && Notification.permission === "denied";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-card">
        <DialogHeader>
          <DialogTitle className="text-2xl text-navy">{t("settings.title")}</DialogTitle>
          <DialogDescription className="text-base">{t("settings.desc")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <fieldset>
            <legend className="text-base font-bold text-navy mb-2">{t("settings.language")}</legend>
            <div className="flex gap-2">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => settingsStore.set({ lang: l.id })}
                  aria-pressed={s.lang === l.id}
                  className={`rounded-full px-5 py-2 text-base font-semibold border ${
                    s.lang === l.id ? "bg-navy text-navy-foreground border-navy" : "bg-card text-navy border-border hover:bg-secondary"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-base font-bold text-navy mb-2">{t("settings.textSize")}</legend>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => settingsStore.set({ textSize: z })}
                  aria-pressed={s.textSize === z}
                  className={`rounded-full px-5 py-2 font-semibold border ${
                    s.textSize === z ? "bg-navy text-navy-foreground border-navy" : "bg-card text-navy border-border hover:bg-secondary"
                  }`}
                >
                  {t(z === "normal" ? "settings.normal" : z === "large" ? "settings.large" : "settings.xlarge")}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex items-center justify-between gap-4 text-base text-navy font-semibold">
            {t("settings.contrast")}
            <input
              type="checkbox"
              checked={s.highContrast}
              onChange={(e) => settingsStore.set({ highContrast: e.target.checked })}
              className="h-6 w-6 accent-navy"
            />
          </label>

          <label className="flex items-center justify-between gap-4 text-base text-navy font-semibold">
            {t("settings.voice")}
            <input
              type="checkbox"
              checked={s.voiceOn}
              onChange={(e) => settingsStore.set({ voiceOn: e.target.checked })}
              className="h-6 w-6 accent-navy"
            />
          </label>

          <div>
            <label htmlFor="reminder-time" className="block text-base font-bold text-navy mb-2">
              {t("settings.reminder")}
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="reminder-time"
                type="time"
                value={s.reminderTime ?? "09:00"}
                onChange={(e) => enableReminder(e.target.value)}
                className="rounded-md border-2 border-border bg-background px-3 py-2 text-base"
              />
              {s.reminderTime ? (
                <button
                  type="button"
                  onClick={() => settingsStore.set({ reminderTime: null })}
                  className="rounded-full border-2 border-navy px-4 py-2 text-base font-semibold text-navy"
                >
                  {t("settings.reminderOff")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => enableReminder("09:00")}
                  className="rounded-full bg-amber px-4 py-2 text-base font-semibold text-amber-foreground"
                >
                  {t("settings.reminderOn")}
                </button>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {blocked ? t("settings.notifyBlocked") : t("settings.reminderNote")}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
