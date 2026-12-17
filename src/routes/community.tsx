import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { emit, todayKey, useWellness, wellnessStore, type SkinId } from "@/lib/wellness-store";
import { Flame, Star, Send, Users, Trophy, PartyPopper } from "lucide-react";
import { useTr } from "@/lib/i18n";

const SKIN_NAME: Record<SkinId, string> = { default: "Parker Cap", santa: "Santa Parker", chinese: "Chinese Parker", swaggy: "Swaggy Parker" };

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community hub — VitaMove Parkinson's" },
      { name: "description", content: "Leaderboards and community circles for people living with Parkinson's." },
    ],
  }),
  component: CommunityPage,
});

type Member = { username: string; streak: number; stars: number; skin: SkinId };
const LEADERBOARD: Member[] = [
  { username: "Arthur_Stride7", streak: 21, stars: 285, skin: "swaggy" },
  { username: "Elena_BIGMove", streak: 18, stars: 260, skin: "santa" },
  { username: "Mateo_SteadyHand", streak: 14, stars: 210, skin: "default" },
  { username: "Priya_DanceDaily", streak: 11, stars: 175, skin: "chinese" },
];

type Post = { id: number; author: string; skin: SkinId; text: string; time: string; isNew?: boolean };
const SEED_POSTS: Post[] = [
  { id: 1, author: "Elena_BIGMove", skin: "santa", text: "The LSVT BIG reaching exercise really helped open up my posture this morning!", time: "2h ago" },
  { id: 2, author: "Arthur_Stride7", skin: "swaggy", text: "Hit a 21-day streak today. Small steps, big smiles. Thank you all for the encouragement 🌟", time: "4h ago" },
  { id: 3, author: "Mateo_SteadyHand", skin: "default", text: "Finger-tapping variance dropped to 62ms this week. Progress feels real.", time: "Yesterday" },
  { id: 4, author: "Priya_DanceDaily", skin: "chinese", text: "Seated hand routine + morning coffee = the best start. Who's joining me tomorrow?", time: "Yesterday" },
];

function CommunityPage() {
  const tr = useTr();
  const [tab, setTab] = useState<"leaderboard" | "circles">("leaderboard");
  const [banner, setBanner] = useState<string | null>(null);

  const showBanner = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner(null), 3800);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <header>
        <div className="text-xs font-bold uppercase tracking-wide text-navy/60">{tr("Community hub")}</div>
        <h1 className="text-3xl sm:text-4xl font-bold text-navy mt-1">{tr("You're not moving alone.")}</h1>
        <p className="mt-2 text-base text-muted-foreground max-w-2xl">
          {tr("Cheer on fellow members and share what's working. Every kind word earns Wellness stars.")}
        </p>
      </header>

      {/* Sub-tabs */}
      <div role="tablist" className="inline-flex max-w-full flex-wrap rounded-xl border border-border p-1 bg-card">
        <button
          role="tab"
          aria-selected={tab === "leaderboard"}
          onClick={() => setTab("leaderboard")}
          className={`px-5 py-2.5 rounded-full font-bold text-base inline-flex items-center gap-2 transition ${tab === "leaderboard" ? "bg-navy text-navy-foreground" : "text-navy hover:bg-secondary"}`}
        >
          <Trophy className="h-5 w-5" /> {tr("Daily challenge leaderboard")}
        </button>
        <button
          role="tab"
          aria-selected={tab === "circles"}
          onClick={() => setTab("circles")}
          className={`px-5 py-2.5 rounded-full font-bold text-base inline-flex items-center gap-2 transition ${tab === "circles" ? "bg-navy text-navy-foreground" : "text-navy hover:bg-secondary"}`}
        >
          <Users className="h-5 w-5" /> {tr("Community circles")}
        </button>
      </div>

      {/* Banner */}
      {banner && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[80] max-w-xl w-[calc(100vw-2rem)] rounded-full bg-amber text-amber-foreground border-2 border-navy px-5 py-4 flex items-center gap-3 animate-scale-in">
          <PartyPopper className="h-6 w-6 shrink-0" />
          <p className="text-base font-semibold">{banner}</p>
        </div>
      )}

      {tab === "leaderboard" ? (
        <Leaderboard onEncourage={showBanner} />
      ) : (
        <Circles />
      )}
    </div>
  );
}

function Leaderboard({ onEncourage }: { onEncourage: (msg: string) => void }) {
  const tr = useTr();
  // Each member can be encouraged for 5 stars once per day. The record is saved, so reloading can't reset it.
  const { daily } = useWellness();
  const sentToday = (username: string) => (daily[`${todayKey()}|encourage:${username}`] ?? 0) > 0;
  const encourage = (m: Member) => {
    if (sentToday(m.username)) return;
    if (wellnessStore.awardDaily(`encourage:${m.username}`, 5, 5) === 0) return;
    onEncourage(tr("🎉 Support Sent! You encouraged {u} and earned +5 Wellness stars for fostering community!", { u: m.username }));
  };

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1fr_auto_auto_auto] items-center gap-4 px-5 py-3 bg-secondary/60 text-sm font-bold text-navy">
        <span>{tr("Rank")}</span>
        <span>{tr("Member")}</span>
        <span className="hidden sm:block">{tr("Streak")}</span>
        <span className="hidden sm:block">{tr("Stars")}</span>
        <span className="sr-only">{tr("Action")}</span>
      </div>
      <ul>
        {LEADERBOARD.map((m, i) => (
          <li
            key={m.username}
            className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1fr_auto_auto_auto] items-center gap-4 px-5 py-4 border-t border-border"
          >
            <span className="text-2xl font-bold text-navy w-8 text-center tabular-nums">#{i + 1}</span>
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-14 w-14 rounded-full bg-secondary border-2 border-navy flex items-center justify-center overflow-hidden shrink-0">
                <AvatarFigure size={64} skin={m.skin} showHalo={false} />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-navy truncate">{m.username}</div>
                <div className="text-sm text-muted-foreground">{tr(SKIN_NAME[m.skin])}</div>
                <div className="mt-1 flex flex-wrap gap-3 text-sm font-bold sm:hidden">
                  <span className="text-flame">{tr("{n}d streak", { n: m.streak })}</span>
                  <span className="text-navy">{tr("{n} stars", { n: m.stars })}</span>
                </div>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 font-bold text-flame">
              <Flame className="h-5 w-5" /> {tr("{n}d", { n: m.streak })}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 font-bold text-navy tabular-nums">
              <Star className="h-5 w-5 fill-star text-star" /> {m.stars}
            </span>
            <button
              onClick={() => encourage(m)}
              disabled={sentToday(m.username)}
              className="rounded-full bg-amber text-amber-foreground border-2 border-navy px-4 py-2.5 font-bold text-base hover:brightness-105 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {sentToday(m.username) ? tr("Sent ✓") : tr("Send encouragement")}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Circles() {
  const tr = useTr();
  const { equippedSkin } = useWellness();
  const [posts, setPosts] = useState<Post[]>(SEED_POSTS);
  const [draft, setDraft] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setPosts((p) => [
      { id: Date.now(), author: "You", skin: equippedSkin, text, time: "Just now", isNew: true },
      ...p,
    ]);
    setDraft("");
  };

  return (
    <section className="space-y-4">
      <form onSubmit={submit} className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-3">
          <AvatarFigure skin={equippedSkin} size={64} showHalo={false} />
          <label htmlFor="post" className="font-bold text-navy">{tr("Share with your circle")}</label>
        </div>
        <textarea
          id="post"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={tr("How did today's movement go? What helped?")}
          rows={3}
          className="w-full rounded-xl border-2 border-border bg-background p-3 text-base focus:outline-none focus:border-navy resize-none"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex items-center gap-2 rounded-full bg-navy text-navy-foreground px-5 py-2.5 font-bold hover:opacity-90 transition disabled:opacity-50"
          >
            <Send className="h-5 w-5" /> {tr("Post to circle")}
          </button>
        </div>
      </form>

      <ul className="space-y-3">
        {posts.map((p) => (
          <li
            key={p.id}
            className={`rounded-lg border border-border bg-card p-4 flex gap-4 ${p.isNew ? "animate-scale-in border-leaf" : ""}`}
          >
            <div className="h-14 w-14 rounded-full bg-secondary border-2 border-navy flex items-center justify-center overflow-hidden shrink-0">
              <AvatarFigure size={64} skin={p.skin} showHalo={false} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-bold text-navy">{tr(p.author)}</span>
                <span className="text-sm text-muted-foreground">· {tr(p.time)}</span>
              </div>
              <p className="mt-1 text-base leading-relaxed">{tr(p.text)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// keep emit import referenced for potential future extension without lint warning
void emit;
