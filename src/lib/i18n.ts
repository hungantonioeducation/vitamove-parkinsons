import { useSettings, type Lang } from "@/lib/settings-store";
import { ZH as PAGE_ZH } from "@/lib/zh";

/* Chinese is Traditional, as used in Hong Kong. Pages not listed here stay in English. */
const EN = {
  "nav.home": "Home",
  "nav.dashboard": "Dashboard",
  "nav.screening": "Screening",
  "nav.rewards": "Rewards",
  "nav.clinician": "Clinician view",
  "nav.community": "Community",
  "nav.hub": "Movement hub",
  "header.disclaimer": "Disclaimer: VitaMove is a supportive wellness tool. It does not replace professional medical care.",
  "header.streak": "Day streak",
  "header.streakShort": "day",
  "header.stars": "Wellness stars",
  "header.settings": "Display and language",
  "footer.privacy": "Your stars, streak and skins are saved in this browser only. Nothing is shared with other people in this version.",

  "home.title": "Daily movement support for life with Parkinson's.",
  "home.body": "Guided exercises, a simple daily plan, and progress you can share with your clinician.",
  "home.start": "Start onboarding",
  "home.dashboard": "Go to dashboard",
  "home.cardDashboard": "Daily dashboard",
  "home.cardDashboardDesc": "Today's exercises, your streak, and reminders in one place.",
  "home.cardScreening": "Screening",
  "home.cardScreeningDesc": "Short check-ins and a finger-tap test to track changes over time.",
  "home.cardRewards": "Rewards",
  "home.cardRewardsDesc": "Earn stars for completed sessions and unlock companion skins.",
  "home.open": "Open",

  "dash.morning": "Good morning",
  "dash.welcome": "Welcome back to your plan",
  "dash.welcomeBody": "Parker is right here with you. Let's take today gently, one step at a time.",
  "dash.hurts": "What hurts most today?",
  "dash.hurtsBody": "Tap to highlight the most helpful task in your plan.",
  "dash.stiff": "Stiff joints",
  "dash.tremors": "Tremors",
  "dash.lowEnergy": "Low energy",
  "dash.plan": "Today's plan",
  "dash.done": "{n} of 4 done",
  "dash.log": "Daily symptom log",
  "dash.logDesc": "2-minute mood and body check-in.",
  "dash.movement": "Targeted movement therapy",
  "dash.movementDesc": "12-minute seated mobility focused on hands and posture.",
  "dash.meds": "Medication checklist",
  "dash.medsDesc": "Confirm today's doses and timing.",
  "dash.arcade": "Cognitive arcade game",
  "dash.arcadeDesc": "5-minute focus and reaction training.",
  "dash.restTitle": "Keep your streak",
  "dash.restBody": "You've done nothing yet today. Use this week's rest day to keep your {n}-day streak.",
  "dash.restButton": "Use this week's rest day",
  "dash.restUsed": "Rest day used this week. Finish one task today to keep going.",
  "dash.streakNow": "Current streak: {n} days",
  "dash.caregiver": "Caregiver summary",

  "settings.title": "Display and language",
  "settings.desc": "These settings are saved in this browser.",
  "settings.language": "Language",
  "settings.textSize": "Text size",
  "settings.normal": "Standard",
  "settings.large": "Large",
  "settings.xlarge": "Extra large",
  "settings.contrast": "High contrast",
  "settings.voice": "Voice guidance in movement therapy",
  "settings.reminder": "Daily reminder time",
  "settings.reminderOn": "Turn on reminder",
  "settings.reminderOff": "Turn off reminder",
  "settings.reminderNote": "Reminders appear while VitaMove is open in a browser tab.",
  "settings.notifyBlocked": "Notifications are blocked in this browser.",
  "settings.reminderBody": "Time for today's VitaMove plan.",

  "therapy.voice": "Voice guidance",
  "therapy.voiceOff": "Voice off",
  "therapy.voiceOn": "Voice on",

  "parker.greeting": "Hi, I'm Parker 👋 Ask me where to go or what to do next, or tap a suggestion.",
  "parker.begin": "Begin Onboarding",
  "parker.placeholder": "Ask Parker anything…",
  "parker.send": "Send",
  "parker.close": "Close chat",
  "parker.tagline": "Your wellness companion",
  "parker.quick": "Quick questions",
  "parker.s1": "Where do I start?",
  "parker.s2": "What should I do today?",
  "parker.s3": "How do I check in?",
  "parker.s4": "Where are my stars?",
  "parker.q1": "What are tremors?",
  "parker.q2": "How do I earn more stars?",
  "parker.fallback": "I'm not sure about that one. Try asking about your daily routine, a check-in, rewards, exercises, or getting started. For anything medical, please ask your doctor. Or tap a section below:",
  "parker.emergency": "If this is an emergency, call 999 now. If you have fallen, are injured, or feel very unwell, get medical help straight away. Please don't wait for an app to tell you what to do.",
  "parker.doctor": "I can't give medical advice, and VitaMove doesn't diagnose or change treatment. Please check with your doctor or pharmacist. Your Dashboard and Screening history can help you describe how you've been.",
  "parker.onboard": "Welcome! The best first step is onboarding. It takes about two minutes and personalizes your plan. You can skip it any time.",
  "parker.rewards": "To see your stars and unlock companion skins, open Wellness rewards. Stars are earned by completing routines and check-ins.",
  "parker.daily": "Your Daily dashboard shows today's routine, your streak, and reminders. Start there each morning.",
  "parker.screening": "Movement screening is a quick check-in about how you feel today, plus a 10-second finger-tap test. Answer honestly. The results are for tracking changes, not diagnosis.",
  "parker.help": "I can point you to any part of VitaMove. Here's the quick map:",
  "parker.hello": "Hello, and thank you for checking in. Ask me where to go, what your plan is, or how stars and skins work.",
  "parker.tremor": "Tremors are involuntary, rhythmic shaking, often in the hands at rest. Gentle seated movement and slow breathing can help you feel more in control day to day. If your tremor is changing or worrying you, talk to your doctor.",
  "parker.stars": "Complete daily tasks on your Dashboard, especially Targeted movement therapy. Each session earns stars you can spend in the Rewards store.",
  "parker.menuDashboard": "Daily dashboard",
  "parker.menuScreening": "Movement screening",
  "parker.menuRewards": "Wellness rewards",
  "parker.map": "Open Dashboard",
} as const;

export type Key = keyof typeof EN;

const ZH: Record<Key, string> = {
  "nav.home": "首頁",
  "nav.dashboard": "每日儀表板",
  "nav.screening": "評估",
  "nav.rewards": "獎勵",
  "nav.clinician": "臨床視圖",
  "nav.community": "社群",
  "nav.hub": "活動中心",
  "header.disclaimer": "免責聲明：VitaMove 是支援性的健康工具，不能取代專業醫療護理。",
  "header.streak": "連續天數",
  "header.streakShort": "天",
  "header.stars": "健康星星",
  "header.settings": "顯示及語言",
  "footer.privacy": "你的星星、連續天數及造型只儲存在此瀏覽器中。此版本不會與其他人共享。",

  "home.title": "陪伴帕金森病生活的每日活動支援。",
  "home.body": "引導式運動、簡單的每日計劃，以及可與醫生分享的進度。",
  "home.start": "開始登記",
  "home.dashboard": "前往儀表板",
  "home.cardDashboard": "每日儀表板",
  "home.cardDashboardDesc": "今日運動、連續天數及提醒，一處看晒。",
  "home.cardScreening": "評估",
  "home.cardScreeningDesc": "簡短的每日問卷，以及手指敲擊測試，追蹤變化。",
  "home.cardRewards": "獎勵",
  "home.cardRewardsDesc": "完成訓練即可賺取星星，解鎖夥伴造型。",
  "home.open": "開啟",

  "dash.morning": "早安",
  "dash.welcome": "歡迎回來，看看今天的計劃",
  "dash.welcomeBody": "Parker 會陪伴你。今天慢慢來，一步一步做。",
  "dash.hurts": "今天哪裡最不舒服？",
  "dash.hurtsBody": "點選以突顯計劃中最有幫助的任務。",
  "dash.stiff": "關節僵硬",
  "dash.tremors": "震顫",
  "dash.lowEnergy": "精力不足",
  "dash.plan": "今日計劃",
  "dash.done": "已完成 {n}/4",
  "dash.log": "每日症狀記錄",
  "dash.logDesc": "2 分鐘記錄情緒及身體狀況。",
  "dash.movement": "針對性活動治療",
  "dash.movementDesc": "12 分鐘坐姿活動，重點在手部及姿勢。",
  "dash.meds": "藥物核對",
  "dash.medsDesc": "確認今天的藥量及服藥時間。",
  "dash.arcade": "認知遊戲",
  "dash.arcadeDesc": "5 分鐘專注力及反應訓練。",
  "dash.restTitle": "保持連續天數",
  "dash.restBody": "你今天還未完成任何項目。可使用本週的休息日，保持 {n} 天連續紀錄。",
  "dash.restButton": "使用本週休息日",
  "dash.restUsed": "本週休息日已用完。今天完成一項任務即可繼續。",
  "dash.streakNow": "目前連續 {n} 天",
  "dash.caregiver": "照顧者摘要",

  "settings.title": "顯示及語言",
  "settings.desc": "這些設定會儲存在此瀏覽器中。",
  "settings.language": "語言",
  "settings.textSize": "字體大小",
  "settings.normal": "標準",
  "settings.large": "大",
  "settings.xlarge": "特大",
  "settings.contrast": "高對比度",
  "settings.voice": "活動治療時的語音指引",
  "settings.reminder": "每日提醒時間",
  "settings.reminderOn": "開啟提醒",
  "settings.reminderOff": "關閉提醒",
  "settings.reminderNote": "提醒會在 VitaMove 於瀏覽器分頁中開啟時顯示。",
  "settings.notifyBlocked": "此瀏覽器已封鎖通知。",
  "settings.reminderBody": "是時候完成今天的 VitaMove 計劃了。",

  "therapy.voice": "語音指引",
  "therapy.voiceOff": "語音關閉",
  "therapy.voiceOn": "語音開啟",

  "parker.greeting": "你好，我是 Parker 👋 可以問我去哪裡、今天做什麼，或點選下面的建議。",
  "parker.begin": "開始登記",
  "parker.placeholder": "問 Parker 任何問題…",
  "parker.send": "傳送",
  "parker.close": "關閉聊天",
  "parker.tagline": "你的健康夥伴",
  "parker.quick": "常見問題",
  "parker.s1": "我應該從哪裡開始？",
  "parker.s2": "今天應該做什麼？",
  "parker.s3": "我如何做每日記錄？",
  "parker.s4": "我的星星在哪裡？",
  "parker.q1": "什麼是震顫？",
  "parker.q2": "如何賺取更多星星？",
  "parker.fallback": "這個問題我不太確定。你可以問日常安排、每日記錄、獎勵、運動或如何開始。任何醫療問題，請諮詢醫生。或點選下面的項目：",
  "parker.emergency": "如屬緊急情況，請立即致電 999。如果你跌倒、受傷或感到非常不適，請馬上求醫。請不要等待應用程式告訴你怎麼做。",
  "parker.doctor": "我不能提供醫療建議，VitaMove 也不會診斷或更改治療。請向你的醫生或藥劑師查詢。你的儀表板及評估紀錄，可以幫助你描述近期狀況。",
  "parker.onboard": "歡迎！最好的第一步是登記。大約需要兩分鐘，會為你定制計劃。你隨時可以略過。",
  "parker.rewards": "要查看你的星星及解鎖夥伴造型，請開啟「健康獎勵」。完成訓練及每日記錄即可賺取星星。",
  "parker.daily": "每日儀表板會顯示今天的安排、連續天數及提醒。每天早上從這裡開始。",
  "parker.screening": "活動評估是一個簡短的每日問卷，了解你今天的感覺，另加 10 秒的手指敲擊測試。請如實回答。結果用於追蹤變化，並非診斷。",
  "parker.help": "我可以帶你去 VitaMove 的任何部分。以下是快捷地圖：",
  "parker.hello": "你好，多謝你回來。你可以問我去哪裡、你的計劃是什麼，或星星和造型如何運作。",
  "parker.tremor": "震顫是不自主、有節奏的抖動，常見於手部靜止時。溫和的坐姿活動及緩慢呼吸，有助你日常更有掌控感。如果震顫有變化或令你擔心，請諮詢醫生。",
  "parker.stars": "在儀表板完成每日任務，特別是針對性活動治療。每次訓練都會賺取星星，可在獎勵商店花用。",
  "parker.menuDashboard": "每日儀表板",
  "parker.menuScreening": "活動評估",
  "parker.menuRewards": "健康獎勵",
  "parker.map": "開啟儀表板",
};

const STRINGS: Record<Lang, Record<Key, string>> = { en: EN, zh: ZH };

/** Translate a key with optional {placeholders}. Falls back to English. */
export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let text: string = STRINGS[lang][key] ?? EN[key];
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, String(v));
  return text;
}

/** Hook: returns a translator for the current language setting. */
export function useT() {
  const { lang } = useSettings();
  return (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars);
}

/** Translate an English UI string for a language. Unknown strings stay in English. Vars replace {name} parts. */
export function translateEn(lang: Lang, en: string, vars?: Record<string, string | number>): string {
  let text = lang === "zh" && PAGE_ZH[en] ? PAGE_ZH[en] : en;
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
  return text;
}

/**
 * Hook: a translator bound to the current language. Uses the hydration-safe settings hook,
 * so server-rendered and first-client-rendered text match.
 */
export function useTr() {
  const { lang } = useSettings();
  return (en: string, vars?: Record<string, string | number>) => translateEn(lang, en, vars);
}

export function useLang(): Lang {
  return useSettings().lang;
}
