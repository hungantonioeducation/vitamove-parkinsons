import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  Phone,
  Activity,
  Hand,
  ClipboardCheck,
  Check,
  X,
  Heart,
  Stethoscope,
} from "lucide-react";

export const Route = createFileRoute("/screening")({
  head: () => ({
    meta: [
      { title: "Clinical Assessment Hub — VitaMove Parkinson's" },
      {
        name: "description",
        content:
          "A gentle, evidence-informed early-risk screener and kinetic assessment suite.",
      },
    ],
  }),
  component: ScreeningHub,
});

/* ------------------------------- Screener -------------------------------- */

type Question = { id: string; text: string; flag: "yes" | "no" };

const QUESTIONS: Question[] = [
  { id: "smell", text: "Have you noticed a recent reduction or loss in your sense of smell?", flag: "yes" },
  { id: "rbd", text: "Do you act out dreams while sleeping (kicking, shouting, falling out of bed)?", flag: "yes" },
  { id: "micro", text: "Has your handwriting become noticeably smaller or more cramped (micrographia)?", flag: "yes" },
  { id: "tremor", text: "Do you experience a tremor in your hand when it is fully at rest?", flag: "yes" },
  { id: "stiff", text: "Do you feel unusual stiffness in your arms, legs, or trunk most mornings?", flag: "yes" },
  { id: "slow", text: "Have everyday movements (buttoning, brushing teeth) become noticeably slower?", flag: "yes" },
  { id: "balance", text: "Have you felt unsteady on your feet or had unexplained falls in the past year?", flag: "yes" },
  { id: "voice", text: "Has your voice become softer, more monotone, or harder for others to hear?", flag: "yes" },
  { id: "constipation", text: "Have you experienced persistent constipation over the past months?", flag: "yes" },
  { id: "mood", text: "Have you been feeling unusually low, anxious, or unmotivated lately?", flag: "yes" },
];

const SPECIALISTS = [
  {
    name: "Dr. Eleanor Hayes, MD",
    title: "Movement Disorders Neurologist",
    affiliation: "Riverside Neurology Center",
    phone: "+1 (415) 555-0142",
  },
  {
    name: "Dr. Marcus Chen, DO, FAAN",
    title: "Neurologist · Parkinson's Specialist",
    affiliation: "Bay Area Movement Clinic",
    phone: "+1 (415) 555-0188",
  },
  {
    name: "Dr. Priya Anand, MD, PhD",
    title: "Behavioral Neurology & Neuropsychiatry",
    affiliation: "Lakeside Brain Health Institute",
    phone: "+1 (510) 555-0173",
  },
];

function RiskScreener() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, "yes" | "no">>({});
  const [submitted, setSubmitted] = useState(false);

  const total = QUESTIONS.length;
  const score = QUESTIONS.reduce(
    (acc, q) => acc + (answers[q.id] === q.flag ? 1 : 0),
    0,
  );
  const highRisk = submitted && score >= 5;

  const current = QUESTIONS[step];
  const answer = current ? answers[current.id] : undefined;

  const handleAnswer = (val: "yes" | "no") => {
    setAnswers((prev) => ({ ...prev, [current.id]: val }));
  };

  const next = () => {
    if (step < total - 1) setStep(step + 1);
    else setSubmitted(true);
  };

  const restart = () => {
    setStep(0);
    setAnswers({});
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="rounded-2xl bg-card border border-border p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Heart className="h-7 w-7 text-leaf" />
          <h3 className="text-2xl font-bold text-navy">Screening Complete</h3>
        </div>
        <p className="mt-3 text-lg text-muted-foreground">
          You flagged <span className="font-bold text-navy">{score} of {total}</span> prodromal markers.
        </p>
        <div className="mt-5">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-base font-bold ${
              highRisk
                ? "bg-destructive text-destructive-foreground"
                : "bg-leaf/15 text-leaf"
            }`}
          >
            {highRisk ? <AlertTriangle className="h-5 w-5" /> : <Check className="h-5 w-5" />}
            {highRisk ? "Elevated risk pattern" : "Low to moderate pattern"}
          </div>
        </div>
        <p className="mt-5 text-base text-muted-foreground">
          This screener is informational and does not provide a diagnosis. Share results with
          a clinician who knows you.
        </p>
        <Button
          variant="outline"
          size="lg"
          onClick={restart}
          className="mt-6 text-base border-2 border-navy text-navy hover:bg-navy hover:text-navy-foreground"
        >
          Retake screener
        </Button>

        <HighRiskAlert open={highRisk} />
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-card border border-border p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="text-base font-semibold text-muted-foreground">
          Question {step + 1} of {total}
        </div>
        <div className="text-base font-bold text-navy">
          {Math.round(((step) / total) * 100)}% complete
        </div>
      </div>
      <Progress value={(step / total) * 100} className="mt-3 h-3" />

      <h3 className="mt-8 text-2xl sm:text-3xl font-bold text-navy leading-snug min-h-[5rem]">
        {current.text}
      </h3>

      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        {(["yes", "no"] as const).map((val) => {
          const active = answer === val;
          return (
            <button
              key={val}
              onClick={() => handleAnswer(val)}
              aria-pressed={active}
              className={`rounded-xl border-2 p-6 text-left transition ${
                active
                  ? "border-navy bg-navy text-navy-foreground"
                  : "border-border bg-card text-navy hover:border-navy"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold capitalize">{val}</span>
                {val === "yes" ? <Check className="h-7 w-7" /> : <X className="h-7 w-7" />}
              </div>
              <p
                className={`mt-2 text-base ${
                  active ? "text-navy-foreground/85" : "text-muted-foreground"
                }`}
              >
                {val === "yes" ? "I have noticed this." : "This does not apply to me."}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex justify-between gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="text-base"
        >
          Back
        </Button>
        <Button
          size="lg"
          onClick={next}
          disabled={!answer}
          className="bg-amber text-amber-foreground hover:bg-amber/90 text-base font-bold px-8"
        >
          {step === total - 1 ? "Submit screener" : "Next question"}
        </Button>
      </div>
    </div>
  );
}

function HighRiskAlert({ open }: { open: boolean }) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-2xl bg-card p-0 overflow-hidden [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="bg-destructive text-destructive-foreground px-6 py-5">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-7 w-7" />
            <DialogTitle className="text-2xl font-bold">
              A compassionate next step
            </DialogTitle>
          </div>
          <DialogDescription className="text-destructive-foreground/95 text-base mt-2">
            Based on clinical markers, we recommend a comprehensive neurological
            evaluation. Please contact a local specialist.
          </DialogDescription>
        </div>

        <div className="px-6 py-5">
          <div className="flex items-center gap-2 text-navy">
            <Stethoscope className="h-5 w-5" />
            <h4 className="text-lg font-bold">Specialists near you</h4>
          </div>
          <ul className="mt-4 space-y-3">
            {SPECIALISTS.map((s) => (
              <li
                key={s.phone}
                className="rounded-xl border border-border bg-secondary/40 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <div className="text-lg font-bold text-navy">{s.name}</div>
                  <div className="text-base text-navy/80">{s.title}</div>
                  <div className="text-sm text-muted-foreground">{s.affiliation}</div>
                </div>
                <a
                  href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full bg-amber text-amber-foreground px-5 py-3 text-base font-bold hover:bg-amber/90 transition whitespace-nowrap"
                  aria-label={`Call ${s.name} at ${s.phone}`}
                >
                  <Phone className="h-5 w-5" />
                  {s.phone}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">
            VitaMove does not provide medical diagnosis. This alert is informational
            and meant to support your conversation with a qualified clinician.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------ Tap Game --------------------------------- */

function FingerTapGame() {
  const DURATION = 10;
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(DURATION);
  const [taps, setTaps] = useState<{ side: "L" | "R"; t: number }[]>([]);
  const [done, setDone] = useState(false);
  const startedAt = useRef(0);
  const expected = useRef<"L" | "R">("L");

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const elapsed = (performance.now() - startedAt.current) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      setRemaining(left);
      if (left <= 0) {
        setRunning(false);
        setDone(true);
        clearInterval(id);
      }
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    setTaps([]);
    setDone(false);
    setRemaining(DURATION);
    expected.current = "L";
    startedAt.current = performance.now();
    setRunning(true);
  };

  const tap = (side: "L" | "R") => {
    if (!running) return;
    if (side !== expected.current) return;
    expected.current = side === "L" ? "R" : "L";
    setTaps((prev) => [...prev, { side, t: performance.now() }]);
  };

  const intervals = taps.slice(1).map((tp, i) => tp.t - taps[i].t);
  const mean = intervals.length
    ? intervals.reduce((a, b) => a + b, 0) / intervals.length
    : 0;
  const variance = intervals.length
    ? intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length
    : 0;
  const stdev = Math.sqrt(variance);

  // Dexterity score: rewards more taps & lower variance (0–100)
  const tapScore = Math.min(60, taps.length * 1.5);
  const steadyScore =
    intervals.length > 1 ? Math.max(0, 40 - Math.min(40, stdev / 8)) : 0;
  const dexterity = running || done ? Math.round(tapScore + steadyScore) : 0;

  const leftCount = taps.filter((t) => t.side === "L").length;
  const rightCount = taps.filter((t) => t.side === "R").length;

  return (
    <div className="rounded-2xl bg-card border border-border p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-2xl font-bold text-navy">
            10-Second Alternating Finger-Tap
          </h3>
          <p className="mt-1 text-base text-muted-foreground">
            Alternate Left and Right as quickly and evenly as you can.
            Next expected tap: <span className="font-bold text-navy">{expected.current === "L" ? "Left" : "Right"}</span>
          </p>
        </div>
        <div className="text-3xl font-bold text-navy tabular-nums" aria-live="polite">
          {remaining.toFixed(1)}s
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <button
          onClick={() => tap("L")}
          disabled={!running}
          aria-label="Left tap"
          className="aspect-[3/2] rounded-2xl bg-navy text-navy-foreground text-5xl sm:text-6xl font-black active:scale-[0.98] disabled:opacity-60 transition shadow-lg"
        >
          LEFT
          <div className="mt-2 text-2xl font-bold text-amber tabular-nums">
            {leftCount}
          </div>
        </button>
        <button
          onClick={() => tap("R")}
          disabled={!running}
          aria-label="Right tap"
          className="aspect-[3/2] rounded-2xl bg-leaf text-white text-5xl sm:text-6xl font-black active:scale-[0.98] disabled:opacity-60 transition shadow-lg"
        >
          RIGHT
          <div className="mt-2 text-2xl font-bold text-amber tabular-nums">
            {rightCount}
          </div>
        </button>
      </div>

      <div className="mt-5 grid sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-secondary p-4">
          <div className="text-sm font-semibold text-muted-foreground">Total taps</div>
          <div className="text-2xl font-bold text-navy tabular-nums">{taps.length}</div>
        </div>
        <div className="rounded-xl bg-secondary p-4">
          <div className="text-sm font-semibold text-muted-foreground">Cadence variance (σ)</div>
          <div className="text-2xl font-bold text-navy tabular-nums">
            {intervals.length > 1 ? `${stdev.toFixed(0)} ms` : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-navy text-navy-foreground p-4">
          <div className="text-sm font-semibold text-navy-foreground/80">Manual Dexterity Score</div>
          <div className="text-3xl font-black text-amber tabular-nums">{dexterity}</div>
        </div>
      </div>

      <div className="mt-5">
        <Button
          size="lg"
          onClick={start}
          disabled={running}
          className="bg-amber text-amber-foreground hover:bg-amber/90 text-base font-bold px-7"
        >
          {running ? "Tap now…" : done ? "Try again" : "Start 10-Second Test"}
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------- Page ------------------------------------ */

function ScreeningHub() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-12">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full bg-leaf/15 text-leaf px-3 py-1 text-sm font-bold uppercase tracking-wide">
          <Heart className="h-4 w-4" />
          Gentle Check-In
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold text-navy">
          Clinical Assessment &amp; Screener Hub
        </h1>
        <p className="mt-3 text-lg text-muted-foreground max-w-2xl">
          A calm space to check in on early prodromal signs and measure motor
          steadiness. Take your time — there are no wrong answers.
        </p>
      </header>

      <section aria-labelledby="screener-heading">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="h-7 w-7 text-navy" />
          <h2 id="screener-heading" className="text-2xl font-bold text-navy">
            Early Risk Screener · 10 questions
          </h2>
        </div>
        <p className="mt-2 text-base text-muted-foreground">
          Based on documented prodromal markers including hyposmia, REM sleep
          behavior disorder, micrographia, and resting tremor.
        </p>
        <div className="mt-5">
          <RiskScreener />
        </div>
      </section>

      <section aria-labelledby="kinetic-heading">
        <div className="flex items-center gap-3">
          <Activity className="h-7 w-7 text-navy" />
          <h2 id="kinetic-heading" className="text-2xl font-bold text-navy">
            Kinetic Suite
          </h2>
        </div>
        <p className="mt-2 text-base text-muted-foreground">
          Two short, optional motor tests. Use them weekly to spot trends.
        </p>

        <Tabs defaultValue="tap" className="mt-5">
          <TabsList className="bg-secondary p-1.5 h-auto rounded-xl">
            <TabsTrigger
              value="tap"
              className="text-base font-bold px-5 py-2.5 data-[state=active]:bg-navy data-[state=active]:text-navy-foreground rounded-lg"
            >
              <Hand className="h-5 w-5 mr-2" /> Finger-Tapping
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tap" className="mt-5">
            <FingerTapGame />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
