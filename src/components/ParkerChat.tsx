import { useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Send, X } from "lucide-react";
import { AvatarFigure } from "@/components/AvatarFigure";
import { on, useWellness } from "@/lib/wellness-store";
import { useTr } from "@/lib/i18n";

/* Parker's guide: free-text questions, step-by-step answers and one-tap shortcuts.
   Rule-based and fully on-device: no API key or network call needed. */

export const ONBOARD_FLAG = "vitamove.openOnboarding";

type AppRoute = "/" | "/dashboard" | "/screening" | "/rewards" | "/therapy" | "/community" | "/clinician";
type Action = { label: string; to?: AppRoute; onboard?: boolean };
type Msg = { from: "parker" | "user"; text: string; actions?: Action[]; urgent?: boolean };

const PRESETS: { q: string; a: string }[] = [
  {
    q: "What are tremors?",
    a: "Tremors are involuntary, rhythmic shaking, often in the hands at rest. Gentle seated movement and slow breathing can help you feel more in control day to day. If your tremor is changing or worrying you, talk to your doctor.",
  },
  {
    q: "How do I earn more stars?",
    a: "Complete daily tasks on your Dashboard, especially Targeted Movement Therapy. Each session earns stars you can spend in the Rewards store.",
  },
];

const SUGGESTIONS = ["Where do I start?", "What should I do today?", "How do I check in?", "Where are my stars?"];

const MENU_ACTIONS: Action[] = [
  { label: "Daily Dashboard", to: "/dashboard" },
  { label: "Movement Screening", to: "/screening" },
  { label: "Wellness Rewards", to: "/rewards" },
];

type Rule = { words: string[]; zh: string[]; reply: Omit<Msg, "from"> };

const DOCTOR_LINE = "I can't give medical advice, and VitaMove doesn't diagnose or change treatment. Please check with your doctor or pharmacist. Your Dashboard and Screening history can help you describe how you've been.";

// Checked in order. Emergencies come first, then anything medical goes to a doctor.
const RULES: Rule[] = [
  {
    words: ["fell", "fall", "fallen", "chest pain", "can't breathe", "cannot breathe", "trouble breathing", "stroke", "faint", "unconscious", "seizure", "bleeding", "suicid", "hurt myself", "end my life", "overdose", "heart attack", "chest tight", "collapsed", "collapse", "passed out", "not breathing", "choking", "can't speak", "cannot speak", "slurred", "face drooping", "sudden weakness", "can't move", "cannot move", "severe headache", "unresponsive", "not responding", "heavy bleeding", "won't wake", "wont wake", "overdosed", "took too many", "want to die", "kill myself"],
    zh: ["跌倒", "跌了", "摔倒", "胸痛", "呼吸困難", "喘不過氣", "中風", "暈倒", "昏倒", "失去知覺", "抽搐", "流血", "自殺", "傷害自己", "不想活", "過量", "心臟病", "心臟", "胸口緊", "暈", "昏", "不省人事", "失去意識", "無反應", "不能呼吸", "沒有呼吸", "窒息", "說話困難", "口齒不清", "不能說話", "突然無力", "手腳無力", "嚴重頭痛", "大量出血", "吃太多藥", "不想活了", "想死", "救命", "救護車"],
    reply: {
      urgent: true,
      text: "If this is an emergency, call 999 now. If you have fallen, are injured, or feel very unwell, get medical help straight away. Please don't wait for an app to tell you what to do.",
    },
  },
  {
    words: ["clinician", "share with", "report", "care team", "doctor see", "doctor sees", "doctor can see"],
    zh: ["醫生看到", "分享給", "報告", "照顧團隊", "臨床"],
    reply: {
      text: "The Clinician View shows how a care team could review progress over time. The charts there are demo data for now. Your doctor decides what to do with any information.",
      actions: [{ label: "Open Clinician View", to: "/clinician" }],
    },
  },
  {
    words: ["medic", "pill", "dose", "dosage", "prescri", "side effect", "diagnos", "symptom", "pain", "worse", "blood pressure", "surgery", "treatment", "sleep", "hallucin", "confus", "dizzy", "depress", "anxi", "diet", "food", "supplement", "drug", "levodopa", "tremor", "doctor"],
    zh: ["藥", "劑量", "處方", "副作用", "診斷", "症狀", "痛", "惡化", "血壓", "手術", "治療", "睡眠", "幻覺", "混亂", "頭暈", "抑鬱", "焦慮", "飲食", "食物", "補充", "保健品", "左旋多巴", "震顫", "醫生"],
    reply: { text: DOCTOR_LINE },
  },
  {
    words: ["start", "begin", "onboard", "new here", "set up", "setup", "sign up", "first"],
    zh: ["開始", "入門", "登記", "新手", "第一次", "設定"],
    reply: {
      text: "Welcome! The best first step is onboarding. It takes about two minutes and personalizes your plan. You can skip it any time.",
      actions: [{ label: "Begin Onboarding", onboard: true }, { label: "Skip to Dashboard", to: "/dashboard" }],
    },
  },
  {
    words: ["skin", "costume", "cap", "companion", "santa", "chinese", "swaggy"],
    zh: ["造型", "帽", "夥伴", "聖誕", "中國風", "酷炫"],
    reply: {
      text: "Parker Cap is free. Santa Parker costs 150 stars, Chinese Parker 300 and Swaggy Parker 450. Pick one in the Rewards store and it will show on your dashboard and chat.",
      actions: [{ label: "Open Wellness Rewards", to: "/rewards" }],
    },
  },
  {
    words: ["reward", "star", "point", "badge", "celebrat", "prize"],
    zh: ["獎勵", "星星", "積分", "徽章", "慶祝", "獎品"],
    reply: {
      text: "To see your stars and unlock companion skins, open Wellness Rewards. Stars are earned by completing routines and check-ins.",
      actions: [{ label: "Open Wellness Rewards", to: "/rewards" }],
    },
  },
  {
    words: ["camera", " pose", " form", "posture", "elbow", "tracking"],
    zh: ["鏡頭", "攝影機", "姿勢", "手肘", "追蹤"],
    reply: {
      text: "Targeted Movement Therapy can use your camera to check your posture. Allow camera access when asked, and stand side-on for the elbow reading. The camera tracks arms and body, not individual fingers.",
      actions: [{ label: "Open Targeted Movement Therapy", to: "/therapy" }],
    },
  },
  {
    words: ["screen", "check-in", "check in", "checkin", "how i feel", "feel today", "assess", " test", "finger"],
    zh: ["評估", "記錄", "感覺", "測試", "敲擊", "手指"],
    reply: {
      text: "Movement Screening is a quick check-in about how you feel today, plus a 10-second finger-tap test. Answer honestly. The results are for tracking changes, not diagnosis.",
      actions: [{ label: "Open Movement Screening", to: "/screening" }],
    },
  },
  {
    words: ["exercise", "therapy", "workout", "movement", "routine to do", "what do i do"],
    zh: ["運動", "訓練", "活動", "練習", "做什麼"],
    reply: {
      text: "Targeted Movement Therapy has guided seated exercises. Move at a comfortable pace, and stop if anything hurts. Your plan on the Dashboard lists today's tasks.",
      actions: [{ label: "Open Targeted Movement Therapy", to: "/therapy" }, { label: "Go to Daily Dashboard", to: "/dashboard" }],
    },
  },
  {
    words: ["community", "friend", "leaderboard", "group", "circle", "other people"],
    zh: ["社群", "朋友", "排行榜", "小組", "圈子", "其他人"],
    reply: {
      text: "The Community page has a leaderboard and community circles for people living with Parkinson's. You can see streaks and stars, and join in when you're ready.",
      actions: [{ label: "Open Community", to: "/community" }],
    },
  },
  {
    words: ["privacy", "private", "data", "saved", "save", "security", "safe"],
    zh: ["私隱", "隱私", "資料", "儲存", "保存", "安全"],
    reply: {
      text: "Your stars, skins and streak are saved in this browser only. They don't sync to other devices. Movement tracking runs in your browser, and nothing is sent anywhere by this chat.",
    },
  },
  {
    words: ["device", "phone", "laptop", "sync", "another computer"],
    zh: ["裝置", "手機", "電腦", "同步", "另一部"],
    reply: {
      text: "Your stars and skins are saved per browser. If you switch phones or computers, your progress starts again on that device.",
    },
  },
  {
    words: ["reset", "delete", "start over", "clear my"],
    zh: ["重設", "刪除", "清除", "重新開始"],
    reply: {
      text: "To clear your progress, clear this site's data in your browser settings. That removes your stars, skins and streak. It can't be undone.",
    },
  },
  {
    words: ["text too small", "bigger", "larger", "font", "zoom", "hard to read", "eyes"],
    zh: ["字太小", "字體", "放大", "看不清", "眼睛"],
    reply: {
      text: "Use your browser's zoom (Ctrl or Cmd and +) to make everything larger. The pages are also built with bigger text and high-contrast colours.",
    },
  },
  {
    words: ["hello", "hi ", "hey ", "thank"],
    zh: ["你好", "多謝", "謝謝", "嗨"],
    reply: {
      text: "Hello, and thank you for checking in. Ask me where to go, what your plan is, or how stars and skins work.",
    },
  },
  {
    words: ["daily", "today", "streak", "reminder", "schedule", "dashboard", "plan", "routine"],
    zh: ["每日", "今天", "連續", "提醒", "時間表", "儀表板", "計劃", "日常"],
    reply: {
      text: "Your Daily Dashboard shows today's routine, your streak, and reminders. Start there each morning.",
      actions: [{ label: "Go to Daily Dashboard", to: "/dashboard" }],
    },
  },
  {
    words: ["help", "where", "navigate", "menu", "what can", "how do", "guide", "lost"],
    zh: ["幫助", "在哪", "哪裡", "導航", "選單", "迷路", "怎麼"],
    reply: { text: "I can point you to any part of VitaMove. Here's the quick map:", actions: MENU_ACTIONS },
  },
];

const FALLBACK: Omit<Msg, "from"> = {
  text: "I'm not sure about that one. Try asking about your daily routine, a check-in, rewards, exercises, or getting started. For anything medical, please ask your doctor. Or tap a section below:",
  actions: MENU_ACTIONS,
};

export function getAdvice(raw: string): Omit<Msg, "from"> {
  const q = raw.toLowerCase();
  // English and Chinese keywords both work, whatever language the chat is in.
  const rule = RULES.find((r) => [...r.words, ...r.zh].some((w) => q.includes(w)));
  return rule ? rule.reply : FALLBACK;
}

export function ParkerChat() {
  const tr = useTr();
  const { equippedSkin } = useWellness();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: "parker",
      text: "hi I'm Parker 👋 Ask me where to go or what to do next, or tap a suggestion.",
      actions: [{ label: "Begin Onboarding", onboard: true }],
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return on("openParker", (payload) => {
      setOpen(true);
      if (typeof payload === "string") {
        setMessages((m) => [...m, { from: "parker", text: payload }]);
      }
    });
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" });
  }, [messages, open]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const reply = getAdvice(t);
    setMessages((m) => [...m, { from: "user", text: t }, { from: "parker", ...reply }]);
    setInput("");
  };

  const askPreset = (preset: { q: string; a: string }) => {
    setMessages((m) => [...m, { from: "user", text: preset.q }]);
    setTimeout(() => {
      setMessages((m) => [...m, { from: "parker", text: preset.a }]);
    }, 400);
  };

  const runAction = (a: Action) => {
    if (a.onboard) {
      setOpen(false);
      sessionStorage.setItem(ONBOARD_FLAG, "1");
      if (pathname === "/") {
        window.dispatchEvent(new Event("vitamove:onboard"));
      } else {
        navigate({ to: "/" });
      }
      return;
    }
    if (a.to) {
      setOpen(false);
      navigate({ to: a.to });
    }
  };

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? tr("Close Parker chat") : tr("Open Parker chat")}
        className="fixed bottom-5 right-5 z-[90] h-16 w-16 rounded-full bg-card border-2 border-navy flex items-center justify-center hover:scale-105 transition"
      >
        <AvatarFigure skin={equippedSkin} size={48} showHalo={false} />
        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-leaf border-2 border-card" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={tr("Parker companion chat")}
          className="fixed bottom-24 right-5 z-[91] w-[min(380px,calc(100vw-2rem))] max-h-[75vh] rounded-lg bg-card border-2 border-navy flex flex-col overflow-hidden animate-scale-in"
        >
          <div className="bg-navy text-navy-foreground px-4 py-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-card flex items-center justify-center">
              <AvatarFigure skin={equippedSkin} size={34} showHalo={false} />
            </div>
            <div className="flex-1">
              <div className="text-base font-bold">{tr("Parker")}</div>
              <div className="text-xs opacity-80">{tr("Your wellness companion")}</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label={tr("Close chat")}
              className="p-1.5 rounded-md hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 min-h-[220px] overflow-y-auto p-4 space-y-3 bg-secondary/40">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "parker" ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[88%] ${m.from === "parker" ? "w-full" : ""}`}>
                  <div
                    className={`px-3 py-2 rounded-full text-sm leading-snug ${
                      m.from === "parker"
                        ? m.urgent
                          ? "bg-card border-2 border-destructive text-foreground rounded-bl-sm font-medium"
                          : "bg-card border border-border text-foreground rounded-bl-sm"
                        : "bg-navy text-navy-foreground rounded-br-sm"
                    }`}
                  >
                    {tr(m.text)}
                  </div>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-col gap-2">
                      {m.actions.map((a) => (
                        <button
                          key={a.label}
                          type="button"
                          onClick={() => runAction(a)}
                          className={`flex items-center justify-between gap-2 rounded-full px-3 py-2 text-sm font-semibold transition ${
                            a.onboard
                              ? "bg-amber text-amber-foreground hover:bg-amber/90"
                              : "border-2 border-navy text-navy hover:bg-navy hover:text-navy-foreground"
                          }`}
                        >
                          {tr(a.label)}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border p-3 space-y-2">
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-background text-navy border border-border hover:border-navy"
                >
                  {tr(s)}
                </button>
              ))}
              {PRESETS.map((p) => (
                <button
                  key={p.q}
                  type="button"
                  onClick={() => askPreset(p)}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-secondary text-navy hover:bg-navy hover:text-navy-foreground transition flex items-center gap-1 border border-border"
                >
                  <MessageCircle className="h-3 w-3" /> {tr(p.q)}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2"
            >
              <label htmlFor="parker-input" className="sr-only">
                {tr("Ask Parker")}
              </label>
              <input
                id="parker-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={tr("Ask Parker anything…")}
                className="flex-1 min-w-0 rounded-full border-2 border-border bg-background px-3 py-2 text-sm focus:border-navy outline-none"
              />
              <button
                type="submit"
                aria-label={tr("Send")}
                disabled={!input.trim()}
                className="rounded-md bg-navy text-navy-foreground px-3 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
