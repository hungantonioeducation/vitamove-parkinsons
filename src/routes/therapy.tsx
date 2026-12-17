import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, CameraOff, Hand, Move, Sparkles, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import seatPunchesVideo from "@/assets/demo/seat-punches.mp4";
import chestOpenerVideo from "@/assets/demo/chest-opener.mp4";
import { emit, todayKey, useWellness, wellnessStore } from "@/lib/wellness-store";
import { useSettings, settingsStore } from "@/lib/settings-store";
import { speak, stopSpeaking } from "@/lib/voice";
import { useTr } from "@/lib/i18n";
import { AvatarFigure } from "@/components/AvatarFigure";
import {
  angleFromTriple,
  drawSkeleton,
  loadPoseTracker,
  type Landmark,
  type PoseTracker,
} from "@/lib/pose-tracking";

export const Route = createFileRoute("/therapy")({
  head: () => ({
    meta: [
      { title: "AI movement & dance therapy hub — VitaMove" },
      { name: "description", content: "Live AI-guided movement therapy with real-time form analysis." },
    ],
  }),
  component: TherapyHub,
});

type ExId = "hand" | "lsvt";
type Triple = [number, number, number];

type Exercise = {
  id: ExId;
  title: string;
  target: string;
  icon: typeof Hand;
  /** Demo clip for this exercise. null = no clip yet (shows a placeholder). */
  video: string | null;
  /** Short instruction shown under the demo video. */
  demoCaption: string;
  /** Label shown on the video overlay, e.g. "Elbow angle: 142°" */
  angleLabel: string;
  /** MediaPipe landmark indices for the joint angle (left side; right side is used if left is hidden) */
  joints: Triple;
  alertBelow: number;
  targetAbove: number;
  alertMsg: (angle: number) => string;
  successMsg: string;
  /** Shown under the analysis panel so users know exactly what is measured */
  note: string;
};

const EXERCISES: Exercise[] = [
  {
    id: "hand",
    title: "Seated hand mobility",
    target: "Hand dexterity",
    icon: Hand,
    video: seatPunchesVideo,
    demoCaption: "Punch across your body with full elbow extension—make every rep BIG.",
    angleLabel: "Elbow angle",
    joints: [11, 13, 15],
    alertBelow: 130,
    targetAbove: 160,
    alertMsg: (a) => `Extend your arm fully and open your hand wide. (Current: ${a}°)`,
    successMsg: "Amplitude target reached. (+10 Stars)",
    note: "Stand side-on to the camera for an accurate elbow reading. The camera model tracks arms and body, not individual fingers.",
  },
  {
    id: "lsvt",
    title: "LSVT BIG Reaching",
    target: "Overriding Rigidity",
    icon: Move,
    video: chestOpenerVideo,
    demoCaption: "Pull your elbows back wide to counter forward rounding.",
    angleLabel: "Shoulder reach angle",
    joints: [23, 11, 13],
    alertBelow: 110,
    targetAbove: 150,
    alertMsg: (a) => `Lift your arms higher toward the ceiling! (Current: ${a}°)`,
    successMsg: "Full reach achieved! (+10 Stars)",
    note: "Measures hip → shoulder → elbow angle. Reach both arms up to the ceiling.",
  },
];

type Reading = {
  angle: number | null;
  kind: "info" | "alert" | "mid" | "success";
  msg: string;
};

/* Chinese (Traditional, HK) text for the therapy hub, including the spoken feedback. */
const ZH_EX: Record<ExId, { title: string; target: string; demoCaption: string; alertMsg: (a: number) => string; successMsg: string }> = {
  hand: {
    title: "坐姿手部活動",
    target: "手部靈活度",
    demoCaption: "手臂用力伸直，充分伸展手肘，每一下都要大幅度。",
    alertMsg: (a) => `請完全伸直手臂，張開手掌。（目前：${a}°）`,
    successMsg: "已達到動作幅度目標。（+10 星星）",
  },
  lsvt: {
    title: "LSVT 大幅度伸展",
    target: "改善肌肉僵硬",
    demoCaption: "雙肘向後張開，對抗身體向前彎曲的姿勢。",
    alertMsg: (a) => `請把雙臂再向上舉高，朝向天花板！（目前：${a}°）`,
    successMsg: "已完成完整伸展！（+10 星星）",
  },
};

const MSG = {
  en: {
    step: "Step back so your upper body is in view.",
    joints: "Make sure the joints for this exercise are visible.",
    mid: (target: number, a: number) => `Good! Push a little bigger toward ${target}°. (Current: ${a}°)`,
  },
  zh: {
    step: "請後退一步，讓上半身入鏡。",
    joints: "請確保此動作所需的關節清晰可見。",
    mid: (target: number, a: number) => `做得好！再向 ${target}° 多推一點。（目前：${a}°）`,
  },
};

function TherapyHub() {
  const tr = useTr();
  const { equippedSkin } = useWellness();
  const settings = useSettings();
  const zh = settings.lang === "zh";
  const langRef = useRef(settings.lang);
  langRef.current = settings.lang;
  const [selected, setSelected] = useState<ExId>("hand");
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [modelState, setModelState] = useState<"loading" | "ready" | "error">("loading");
  const [reading, setReading] = useState<Reading | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackerRef = useRef<PoseTracker | null>(null);
  const lastRewardRef = useRef(0);
  const lastUiRef = useRef(0);

  const exercise = EXERCISES.find((e) => e.id === selected)!;

  // Load the pose model once, in the browser.
  useEffect(() => {
    let cancelled = false;
    loadPoseTracker()
      .then((t) => {
        if (cancelled) return;
        trackerRef.current = t;
        setModelState("ready");
      })
      .catch(() => {
        if (!cancelled) setModelState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const startCam = async () => {
    setCamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCamOn(true);
    } catch {
      setCamError(tr("Camera unavailable. Please grant access or use a supported device."));
    }
  };

  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamOn(false);
    setReading(null);
  };

  useEffect(() => () => stopCam(), []);

  // Live tracking loop: detect pose, draw skeleton, score the angle.
  useEffect(() => {
    if (!camOn) return;
    const ex = EXERCISES.find((e) => e.id === selected)!;
    let raf = 0;
    let lastVideoTime = -1;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const v = videoRef.current;
      const c = canvasRef.current;
      const tracker = trackerRef.current;
      if (!v || !c || !tracker || v.readyState < 2 || v.currentTime === lastVideoTime) return;
      lastVideoTime = v.currentTime;
      if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
        c.width = v.videoWidth;
        c.height = v.videoHeight;
      }

      const now = performance.now();
      const lm: Landmark[] | null = tracker.detect(v, now);
      drawSkeleton(c, lm);

      let next: Reading;
      if (!lm) {
        next = { angle: null, kind: "info", msg: MSG[langRef.current].step };
      } else {
        const a = angleFromTriple(lm, ex.joints);
        if (a === null) {
          next = { angle: null, kind: "info", msg: MSG[langRef.current].joints };
        } else if (a >= ex.targetAbove) {
          next = { angle: a, kind: "success", msg: langRef.current === "zh" ? ZH_EX[ex.id].successMsg : ex.successMsg };
          if (now - lastRewardRef.current > 4000) {
            lastRewardRef.current = now;
            wellnessStore.awardDaily("camera", 10, 120);
          }
        } else if (a < ex.alertBelow) {
          next = { angle: a, kind: "alert", msg: langRef.current === "zh" ? ZH_EX[ex.id].alertMsg(a) : ex.alertMsg(a) };
        } else {
          next = {
            angle: a,
            kind: "mid",
            msg: MSG[langRef.current].mid(ex.targetAbove, a),
          };
        }
      }

      // Throttle React updates to ~4 per second.
      if (now - lastUiRef.current > 250) {
        lastUiRef.current = now;
        setReading(next);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [camOn, selected]);

  const prevKind = useRef<string | null>(null);
  useEffect(() => {
    if (!settings.voiceOn || !reading) return;
    // Speak when the kind of feedback changes, plus every alert or success line; "mid" lines are too frequent to speak.
    if (reading.kind !== prevKind.current || reading.kind === "alert" || reading.kind === "success") {
      speak(reading.msg, settings.lang);
    }
    prevKind.current = reading.kind;
  }, [reading, settings.voiceOn, settings.lang]);

  useEffect(() => {
    if (!settings.voiceOn) return;
    const ex = EXERCISES.find((x) => x.id === selected);
    if (!ex) return;
    speak(settings.lang === "zh" ? ZH_EX[ex.id].demoCaption : ex.demoCaption, settings.lang, { force: true });
  }, [selected, settings.voiceOn, settings.lang]);

  useEffect(() => {
    if (!settings.voiceOn) stopSpeaking();
  }, [settings.voiceOn]);

  const finishSession = () => {
    wellnessStore.setTaskDone(todayKey(), "movement", true);
    if (wellnessStore.awardDaily("session", 40, 40) === 0) return;
    emit("celebrate", zh ? "🎉 達成里程碑！獲得 +40 星星！" : "🎉 Milestone Reached! +40 Stars Earned!");
    setTimeout(() => {
      emit(
        "openParker",
        zh ? "今天的活動訓練做得非常好！你剛剛獲得 40 顆星星。可以在健康獎勵商店花用，換取新造型！🌟" : "Sensational work on today's movement session! You just earned 40 stars. Spend them on new skins in the Wellness Store! 🌟"
      );
    }, 900);
  };

  const claimedToday = useWellness().daily[`${todayKey()}|session`] >= 40;

  const readingColor =
    reading?.kind === "alert"
      ? "text-flame"
      : reading?.kind === "success"
        ? "text-amber"
        : "text-leaf";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between gap-3 mb-5">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-navy font-semibold hover:underline"
        >
          <ArrowLeft className="h-5 w-5" /> {zh ? "返回儀表板" : "Back to dashboard"}
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy text-right">
          {zh ? "AI 活動及舞蹈治療中心" : "AI movement & dance therapy hub"}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,360px)_1fr] gap-6">
        {/* LEFT — Exercise selection */}
        <aside className="space-y-3">
          <h2 className="text-lg font-bold text-navy">{zh ? "選擇你的運動" : "Choose your exercise"}</h2>
          {EXERCISES.map((ex) => {
            const active = ex.id === selected;
            const Icon = ex.icon;
            return (
              <button
                key={ex.id}
                onClick={() => {
                  setSelected(ex.id);
                  setReading(null);
                }}
                aria-pressed={active}
                className={`w-full text-left rounded-lg border-2 p-4 transition  ${
                  active
                    ? "bg-navy text-navy-foreground border-navy  scale-[1.01]"
                    : "bg-card text-navy border-border hover:border-navy"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? "bg-amber text-amber-foreground" : "bg-secondary text-navy"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-bold">{zh ? ZH_EX[ex.id].title : ex.title}</h3>
                    <p className={`text-sm mt-0.5 ${active ? "text-navy-foreground/80" : "text-muted-foreground"}`}>
                      {zh ? "目標：" : "Target: "}{zh ? ZH_EX[ex.id].target : ex.target}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* RIGHT — AI Mirror */}
        <section className="space-y-4">
          {/* Guided demo video (above the live camera) */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-navy">
              {zh ? "引導示範影片：" : "Guided demo video: "}{zh ? ZH_EX[exercise.id].title : exercise.title}
            </h2>
            <div className="mt-2 rounded-lg overflow-hidden border-2 border-border bg-black aspect-video">
              {exercise.video ? (
                <video
                  key={exercise.id}
                  src={exercise.video}
                  controls
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-white text-base font-semibold p-4 text-center">
                  {tr("Demo video coming soon")}
                </div>
              )}
            </div>
            <p className="mt-2 text-base sm:text-lg text-navy font-medium">{zh ? ZH_EX[exercise.id].demoCaption : exercise.demoCaption}</p>
          </div>

          <div className="grid md:grid-cols-[1fr_320px] gap-4">
            {/* Camera + live skeleton overlay */}
            <div className="relative rounded-lg overflow-hidden border-2 border-navy bg-black aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 h-full w-full object-cover scale-x-[-1]"
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full object-cover scale-x-[-1] pointer-events-none"
              />
              {camOn && reading?.angle != null && (
                <span className="absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 text-white px-4 py-1.5 text-lg font-bold">
                  {tr(exercise.angleLabel)}: {reading.angle}°
                </span>
              )}
              {!camOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3 p-4 text-center">
                  <Camera className="h-12 w-12 text-leaf" />
                  <p className="text-base font-semibold">
                    {camError ??
                      (modelState === "loading"
                        ? tr("Loading the AI pose model…")
                        : modelState === "error"
                          ? tr("The AI model could not load. Check your internet connection and reload.")
                          : tr("Activate the live AI mirror to begin tracking"))}
                  </p>
                  <Button
                    onClick={startCam}
                    disabled={modelState !== "ready"}
                    className="bg-leaf text-white hover:bg-leaf/90"
                  >
                    {tr("Start camera")}
                  </Button>
                </div>
              )}
              {camOn && (
                <button
                  onClick={stopCam}
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 text-white px-3 py-1.5 text-xs font-semibold"
                >
                  <CameraOff className="h-4 w-4" /> {tr("Stop")}
                </button>
              )}
              {camOn && (
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-leaf text-white px-3 py-1 text-xs font-bold">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" /> {tr("LIVE TRACKING")}
                </span>
              )}
            </div>

            {/* Live AI form analysis */}
            <div className="rounded-lg border-2 border-navy bg-navy text-navy-foreground p-4 flex flex-col">
              <div className="flex items-center gap-2 pb-3 border-b border-white/20">
                <Sparkles className="h-5 w-5 text-amber" />
                <h3 className="text-base font-bold">{zh ? "即時 AI 動作分析" : "Live AI form analysis"}</h3>
                <button
                  type="button"
                  onClick={() => settingsStore.set({ voiceOn: !settings.voiceOn })}
                  aria-pressed={settings.voiceOn}
                  className="ml-auto inline-flex items-center gap-2 rounded-full border-2 border-white/60 px-3 py-1.5 text-sm font-semibold text-navy-foreground hover:bg-white/10 transition"
                >
                  {settings.voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  {settings.voiceOn ? (zh ? "語音開啟" : "Voice on") : (zh ? "語音關閉" : "Voice off")}
                </button>
              </div>
              <div className="mt-4 flex-1 flex items-center gap-4">
                <div className="shrink-0 rounded-lg bg-card p-2">
                  <AvatarFigure skin={equippedSkin} size={96} showHalo={false} />
                </div>
                <div className="min-w-0 flex-1">
                  {camOn && reading ? (
                    <p className={`text-lg font-semibold leading-snug ${readingColor}`}>{reading.msg}</p>
                  ) : camOn ? (
                    <p className="text-base text-navy-foreground/70">{tr("Reading your movement…")}</p>
                  ) : (
                    <p className="text-base text-navy-foreground/70">
                      {tr("Start the camera to receive real-time form coaching for")}{" "}
                      <span className="font-bold">{zh ? ZH_EX[exercise.id].title : exercise.title}</span>.
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm text-navy-foreground/70">{tr(exercise.note)}</p>
            </div>
          </div>

          {/* Finish session */}
          <div className="pt-2">
            <Button
              onClick={finishSession}
              disabled={claimedToday}
              className="w-full whitespace-normal text-center text-lg sm:text-xl font-bold py-7 rounded-lg bg-amber text-amber-foreground hover:bg-amber/90 border-2 border-amber"
            >
              {claimedToday ? (zh ? "✅ 今日已領取訓練獎勵" : "✅ Session rewards claimed today") : (zh ? "🌟 完成訓練並領取獎勵" : "🌟 Finish Session & Claim Rewards")}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
