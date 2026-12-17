// Real-time body tracking for the Movement Therapy page.
// Uses MediaPipe PoseLandmarker (VIDEO mode). Loaded only in the browser.

export type Landmark = { x: number; y: number; z?: number; visibility?: number };

/**
 * Angle at joint b formed by a→b→c, in degrees 0–180.
 * Uses full 3D vectors (x, y, z) so that depth is included. From a front-facing
 * camera, an arm that points toward the lens shortens in x/y and would look bent
 * even when it is straight. Pass MediaPipe *world* landmarks (meters, body-centered)
 * so the depth values are on the same scale as x and y.
 */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const bax = a.x - b.x, bay = a.y - b.y, baz = (a.z ?? 0) - (b.z ?? 0);
  const bcx = c.x - b.x, bcy = c.y - b.y, bcz = (c.z ?? 0) - (b.z ?? 0);
  const dot = bax * bcx + bay * bcy + baz * bcz;
  const magA = Math.hypot(bax, bay, baz);
  const magC = Math.hypot(bcx, bcy, bcz);
  if (magA === 0 || magC === 0) return NaN;
  const cos = Math.min(1, Math.max(-1, dot / (magA * magC)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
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
 * Angle for a left-side joint triple (a, b, c). Uses the mirrored right side
 * (+1 index) when the left side is not clearly visible.
 */
export function angleFromTriple(
  lm: Landmark[],
  [a, b, c]: [number, number, number],
): number | null {
  const vis = (i: number) => (lm[i]?.visibility ?? 1) > 0.5;
  const left = vis(a) && vis(b) && vis(c);
  const rightIdx = [a + 1, b + 1, c + 1] as const;
  const right = rightIdx.every(vis);
  const leftAngle = left ? calculateAngle(lm[a], lm[b], lm[c]) : NaN;
  const rightAngle = right
    ? calculateAngle(lm[rightIdx[0]], lm[rightIdx[1]], lm[rightIdx[2]])
    : NaN;
  const hasL = Number.isFinite(leftAngle);
  const hasR = Number.isFinite(rightAngle);
  if (hasL && hasR) return Math.round((leftAngle + rightAngle) / 2);
  if (hasL) return leftAngle;
  if (hasR) return rightAngle;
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

/** One detected frame: image landmarks (for drawing) and world landmarks (for angles). */
export type PoseFrame = { image: Landmark[]; world: Landmark[] };

export type PoseTracker = {
  detect: (video: HTMLVideoElement, timestampMs: number) => PoseFrame | null;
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
      const image = res.landmarks?.[0] as Landmark[] | undefined;
      const world = res.worldLandmarks?.[0] as Landmark[] | undefined;
      if (!image || !world) return null;
      return { image, world };
    },
  };
}
