// Real-time body tracking for the Movement Therapy page.
// Uses MediaPipe PoseLandmarker (VIDEO mode). Loaded only in the browser.

export type Landmark = { x: number; y: number; z?: number; visibility?: number };

/** Angle at joint b formed by a→b→c, in degrees 0–180 (Math.atan2 method). */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return Math.round(angle);
}

/** Standard 33-point pose skeleton connections. */
export const POSE_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8], [9, 10],
  [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
  [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27], [26, 28],
  [27, 29], [28, 30], [29, 31], [30, 32], [27, 31], [28, 32],
];

/**
 * Angle for a joint triple (a, b, c), measured from the side view.
 * Uses the arm/leg that is closest to the camera (higher visibility), so the
 * far side, which is usually hidden behind the body, is ignored.
 * Left indices are used as given; the right side is the +1 index.
 */
export function angleFromTriple(
  lm: Landmark[],
  [a, b, c]: [number, number, number],
): number | null {
  const ok = (i: number) => (lm[i]?.visibility ?? 1) > 0.5;
  const sideVis = (idx: number[]) =>
    idx.reduce((sum, i) => sum + (lm[i]?.visibility ?? 1), 0) / idx.length;
  const leftIdx = [a, b, c];
  const rightIdx = [a + 1, b + 1, c + 1];
  const leftOk = leftIdx.every(ok);
  const rightOk = rightIdx.every(ok);
  if (leftOk && rightOk) {
    return sideVis(leftIdx) >= sideVis(rightIdx)
      ? calculateAngle(lm[a], lm[b], lm[c])
      : calculateAngle(lm[rightIdx[0]], lm[rightIdx[1]], lm[rightIdx[2]]);
  }
  if (leftOk) return calculateAngle(lm[a], lm[b], lm[c]);
  if (rightOk) return calculateAngle(lm[rightIdx[0]], lm[rightIdx[1]], lm[rightIdx[2]]);
  return null;
}

/** Glowing green skeleton: lines plus white joint dots, drawn in video pixel space. */
export function drawSkeleton(canvas: HTMLCanvasElement, lm: Landmark[] | null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (!lm) return;

  ctx.strokeStyle = "#00E676";
  ctx.lineWidth = Math.max(3, w * 0.006);
  ctx.shadowColor = "#00E676";
  ctx.shadowBlur = 18;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [i, j] of POSE_CONNECTIONS) {
    if (!lm[i] || !lm[j]) continue;
    ctx.beginPath();
    ctx.moveTo(lm[i].x * w, lm[i].y * h);
    ctx.lineTo(lm[j].x * w, lm[j].y * h);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  for (const p of lm) {
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, Math.max(5, w * 0.008), 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = "#00B248";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

export type PoseTracker = {
  detect: (video: HTMLVideoElement, timestampMs: number) => Landmark[] | null;
};

/** Loads the pose model once, in the browser only. GPU first, CPU fallback. */
export async function loadPoseTracker(): Promise<PoseTracker> {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
  );
  const modelAssetPath =
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
  const options = {
    runningMode: "VIDEO" as const,
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  };
  let landmarker;
  try {
    landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath, delegate: "GPU" },
      ...options,
    });
  } catch {
    landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath, delegate: "CPU" },
      ...options,
    });
  }
  return {
    detect: (video, timestampMs) => {
      const res = landmarker.detectForVideo(video, timestampMs);
      return (res.landmarks?.[0] as Landmark[] | undefined) ?? null;
    },
  };
}
