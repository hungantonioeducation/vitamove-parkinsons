import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Lock, Star, Trophy } from "lucide-react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { type SkinId, useWellness, wellnessStore } from "@/lib/wellness-store";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "Rewards — VitaMove Parkinson's" },
      { name: "description", content: "Earn wellness stars and unlock companion skins." },
    ],
  }),
  component: Rewards,
});

const SKINS: { id: SkinId; label: string; cost: number; preview: string }[] = [
  { id: "default", label: "Classic Companion", cost: 0, preview: "🌿" },
  // Placeholder costs, rising with each tier: adjust when final prices are decided.
  { id: "parker", label: "Parker Cap", cost: 100, preview: "🧢" },
  { id: "santa", label: "Santa Parker", cost: 200, preview: "🎅" },
  { id: "chinese", label: "Chinese Parker", cost: 300, preview: "🧧" },
  { id: "swaggy", label: "Swaggy Parker", cost: 400, preview: "😎" },
];

function Rewards() {
  const { stars, unlockedSkins, equippedSkin } = useWellness();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3">
        <Trophy className="h-8 w-8 text-amber" />
        <h1 className="text-3xl sm:text-4xl font-bold text-navy">Wellness Rewards Store</h1>
      </div>
      <p className="mt-3 text-lg text-muted-foreground">
        Stars are earned by completing sessions. Spend them on companion skins for Parker.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Avatar Preview Panel */}
        <div className="rounded-3xl bg-gradient-to-br from-navy to-[oklch(0.32_0.1_260)] text-navy-foreground p-6 shadow-md flex flex-col items-center">
          <div className="text-sm font-bold uppercase tracking-wider text-amber">Your Companion</div>
          <div className="mt-4 rounded-2xl bg-card p-4">
            <AvatarFigure skin={equippedSkin} size={220} />
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-full bg-amber px-4 py-2">
            <Star className="h-5 w-5 fill-navy text-navy" />
            <span className="text-lg font-bold text-amber-foreground tabular-nums">
              {stars} stars available
            </span>
          </div>
          <p className="mt-3 text-sm text-navy-foreground/85 text-center">
            Currently equipped: <span className="font-bold capitalize">{equippedSkin}</span>
          </p>
        </div>

        {/* Skins Grid */}
        <div>
          <h2 className="text-2xl font-bold text-navy">Companion Skins</h2>
          {notice && (
            <p className="mt-2 rounded-lg bg-leaf/10 px-4 py-2 font-semibold text-navy" role="status">
              {notice}
            </p>
          )}
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {SKINS.map((s) => {
              const unlocked = unlockedSkins.includes(s.id);
              const equipped = equippedSkin === s.id;
              return (
                <div
                  key={s.id}
                  className={`relative rounded-2xl border-2 p-5 shadow-sm transition ${
                    equipped ? "border-leaf bg-leaf/10" : unlocked ? "border-amber bg-amber/5" : "border-border bg-card"
                  }`}
                >
                  {!unlocked && (
                    <div className="absolute top-3 right-3 rounded-full bg-navy p-2">
                      <Lock className="h-4 w-4 text-navy-foreground" />
                    </div>
                  )}
                  {unlocked && !equipped && s.id !== "default" && (
                    <div className="absolute top-3 right-3 rounded-full bg-leaf px-2 py-0.5 text-xs font-bold text-white">
                      UNLOCKED!
                    </div>
                  )}
                  <div className="flex justify-center">
                    <AvatarFigure skin={s.id} size={120} showHalo={false} />
                  </div>
                  <div className="mt-3 text-lg font-bold text-navy text-center">{s.label}</div>
                  <div className="mt-1 flex items-center justify-center gap-1 text-sm text-muted-foreground">
                    <Star className="h-4 w-4 fill-amber text-amber" /> {s.cost === 0 ? "Free" : `${s.cost} stars`}
                  </div>
                  <div className="mt-4">
                    {equipped ? (
                      <div className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-leaf text-white py-2.5 font-bold">
                        <Check className="h-5 w-5" /> Equipped
                      </div>
                    ) : unlocked ? (
                      <button
                        onClick={() => wellnessStore.equip(s.id)}
                        className="w-full rounded-lg bg-navy text-navy-foreground py-2.5 font-bold hover:bg-navy/90 transition"
                      >
                        Equip Skin
                      </button>
                    ) : stars >= s.cost ? (
                      <button
                        onClick={() => {
                          if (wellnessStore.buy(s.id, s.cost)) {
                            setNotice(`${s.label} unlocked! Equip it below.`);
                          }
                        }}
                        className="w-full rounded-lg bg-amber text-amber-foreground py-2.5 font-bold hover:bg-amber/90 transition"
                      >
                        Unlock for {s.cost} stars
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full rounded-lg bg-secondary text-muted-foreground py-2.5 font-bold cursor-not-allowed"
                      >
                        Needs {s.cost - stars} more stars
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
