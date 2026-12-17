import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, CameraOff, Hand, Move, Music, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import seatPunchesVideo from "@/assets/demo/seat-punches.mp4";
import chestOpenerVideo from "@/assets/demo/chest-opener.mp4";
import { emit, useWellness, wellnessStore } from "@/lib/wellness-store";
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
      { title: "AI Movement & Dance Therapy Hub — VitaMove" },
      { name: "description", content: "Live AI-guided movement therapy with real-time form analysis." },
    ],
  }),
  component: TherapyHub,
});

type ExId = "hand" | "lsvt" | "rhythm";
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
  /** Label shown on the video overlay, e.g. "Elbow Angle: 142°" */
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
    title: "Seated Hand Mobility",
    target: "Hand Dexterity",
    icon: Hand,
    video: seatPunchesVideo,
    demoCaption: "Punch across your body with full elbow extension—make every rep BIG.",
    angleLabel: "Elbow Angle",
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
    angleLabel: "Shoulder Reach Angle",
    joints: [23, 11, 13],
    alertBelow: 110,
    targetAbove: 150,
    alertMsg: (a) => `Lift your arms higher toward the ceiling! (Current: ${a}°)`,
    successMsg: "Full reach achieved! (+10 Stars)",
    note: "Measures hip → shoulder → elbow angle. Reach both arms up to the ceiling.",
  },
  {
    id: "rhythm",
    title: "Fluid Rhythm Step",
    target: "Gait & Freezing Control",
    icon: Music,
    video: null,
    demoCaption: "Demo video coming soon.",
    angleLabel: "Knee Angle",
    joints: [23, 25, 27],
    // Placeholder thresholds: not clinically validated, review before use.
    alertBelow: 100,
    targetAbove: 160,
    alertMsg: (a) => `Take a slightly larger step and keep the beat. (Current: ${a}°)`,
    successMsg: "Rhythmic step completed safely. (+10 Stars)",
    note: "Measures hip → knee → ankle angle. Thresholds are placeholders pending clinical review.",
  },
];

type Reading = {
  angle: number | null;
  kind: "info" | "alert" | "mid" | "success";
  msg: string;
};

function TherapyHub() {
  const { equippedSkin } = useWellness();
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
      setCamError("Camera unavailable. Please grant access or use a supported device.");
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
        next = { angle: null, kind: "info", msg: "Step back so your upper body is in view." };
      } else {
        const a = angleFromTriple(lm, ex.joints);
        if (a === null) {
          next = { angle: null, kind: "info", msg: "Make sure the joints for this exercise are visible." };
        } else if (a >= ex.targetAbove) {
          next = { angle: a, kind: "success", msg: ex.successMsg };
          if (now - lastRewardRef.current > 4000) {
            lastRewardRef.current = now;
            wellnessStore.addStars(10);
          }
        } else if (a < ex.alertBelow) {
          next = { angle: a, kind: "alert", msg: ex.alertMsg(a) };
        } else {
          next = {
            angle: a,
            kind: "mid",
            msg: `Good! Push a little bigger toward ${ex.targetAbove}°. (Current: ${a}°)`,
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

  const finishSession = () => {
    wellnessStore.addStars(40);
    emit("celebrate", "🎉 Milestone Reached! +40 Stars Earned!");
    setTimeout(() => {
      emit(
        "openParker",
        "Sensational work on today's movement session! You just earned 40 stars. Spend them on new skins in the Wellness Store! 🌟"
      );
    }, 900);
  };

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
          <ArrowLeft className="h-5 w-5" /> Back to Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy text-right">
          AI Movement & Dance Therapy Hub
        </h1>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,360px)_1fr] gap-6">
        {/* LEFT — Exercise selection */}
        <aside className="space-y-3">
          <h2 className="text-lg font-bold text-navy">Choose your exercise</h2>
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
                className={`w-full text-left rounded-2xl border-2 p-4 transition shadow-sm ${
                  active
                    ? "bg-navy text-navy-foreground border-navy shadow-md scale-[1.01]"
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
                    <h3 className="text-base font-bold">{ex.title}</h3>
                    <p className={`text-sm mt-0.5 ${active ? "text-navy-foreground/80" : "text-muted-foreground"}`}>
                      Target: {ex.target}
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
              Guided Demo Video: {exercise.title}
            </h2>
            <div className="mt-2 rounded-2xl overflow-hidden border-2 border-border bg-black aspect-video">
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
                  Demo video coming soon
                </div>
              )}
            </div>
            <p className="mt-2 text-base sm:text-lg text-navy font-medium">{exercise.demoCaption}</p>
          </div>

          <div className="grid md:grid-cols-[1fr_320px] gap-4">
            {/* Camera + live skeleton overlay */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-navy bg-black aspect-video">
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
                  {exercise.angleLabel}: {reading.angle}°
                </span>
              )}
              {!camOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3 p-4 text-center">
                  <Camera className="h-12 w-12 text-leaf" />
                  <p className="text-base font-semibold">
                    {camError ??
                      (modelState === "loading"
                        ? "Loading the AI pose model…"
                        : modelState === "error"
                          ? "The AI model could not load. Check your internet connection and reload."
                          : "Activate the live AI mirror to begin tracking")}
                  </p>
                  <Button
                    onClick={startCam}
                    disabled={modelState !== "ready"}
                    className="bg-leaf text-white hover:bg-leaf/90"
                  >
                    Start Camera
                  </Button>
                </div>
              )}
              {camOn && (
                <button
                  onClick={stopCam}
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 text-white px-3 py-1.5 text-xs font-semibold"
                >
                  <CameraOff className="h-4 w-4" /> Stop
                </button>
              )}
              {camOn && (
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-leaf text-white px-3 py-1 text-xs font-bold">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" /> LIVE TRACKING
                </span>
              )}
            </div>

            {/* Live AI Form Analysis */}
            <div className="rounded-2xl border-2 border-navy bg-navy text-navy-foreground p-4 flex flex-col">
              <div className="flex items-center gap-2 pb-3 border-b border-white/20">
                <Sparkles className="h-5 w-5 text-amber" />
                <h3 className="text-base font-bold uppercase tracking-wide">Live AI Form Analysis</h3>
              </div>
              <div className="mt-4 flex-1 flex items-center gap-4">
                <div className="shrink-0 rounded-2xl bg-card p-2">
                  <AvatarFigure skin={equippedSkin} size={96} showHalo={false} />
                </div>
                <div className="min-w-0 flex-1">
                  {camOn && reading ? (
                    <p className={`text-lg font-semibold leading-snug ${readingColor}`}>{reading.msg}</p>
                  ) : camOn ? (
                    <p className="text-base text-navy-foreground/70">Reading your movement…</p>
                  ) : (
                    <p className="text-base text-navy-foreground/70">
                      Start the camera to receive real-time form coaching for{" "}
                      <span className="font-bold">{exercise.title}</span>.
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm text-navy-foreground/70">{exercise.note}</p>
            </div>
          </div>

          {/* Finish session */}
          <div className="pt-2">
            <Button
              onClick={finishSession}
              className="w-full text-lg sm:text-xl font-bold py-7 rounded-2xl bg-amber text-amber-foreground hover:bg-amber/90 shadow-lg border-2 border-amber"
            >
              🌟 Finish Session & Claim Rewards
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
