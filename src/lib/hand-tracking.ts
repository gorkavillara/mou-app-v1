export type Point = { x: number; y: number; z: number };

export type FingerName = 'pulgar' | 'indice' | 'medio' | 'anular' | 'menique';

export type FingerConfig = {
  name: FingerName;
  label: string;
  mcpIndex: number;
  pipIndex: number;
  dipIndex: number;
  tipIndex: number;
};

export const FINGERS: FingerConfig[] = [
  { name: 'pulgar', label: 'Pulgar', mcpIndex: 1, pipIndex: 2, dipIndex: 3, tipIndex: 4 },
  { name: 'indice', label: 'Índice', mcpIndex: 5, pipIndex: 6, dipIndex: 7, tipIndex: 8 },
  { name: 'medio', label: 'Medio', mcpIndex: 9, pipIndex: 10, dipIndex: 11, tipIndex: 12 },
  { name: 'anular', label: 'Anular', mcpIndex: 13, pipIndex: 14, dipIndex: 15, tipIndex: 16 },
  { name: 'menique', label: 'Meñique', mcpIndex: 17, pipIndex: 18, dipIndex: 19, tipIndex: 20 },
];

export type FingerStatus = 'normal' | 'injured' | 'amputated';
export type FingerStatusMap = Record<FingerName, FingerStatus>;

export const DEFAULT_FINGER_STATUS: FingerStatusMap = {
  pulgar: 'normal',
  indice: 'normal',
  medio: 'normal',
  anular: 'normal',
  menique: 'normal',
};

export type FingerAngles = Record<FingerName, number>;

export type RepData = {
  repNumber: number;
  maxFlexion: number;
  maxExtension: number;
};

// --- Per-finger angle calculation ---

/**
 * Measures the MCP joint angle in 3D space.
 * v1: metacarpal direction (wrist→MCP)
 * v2: proximal phalanx direction (MCP→PIP)
 * At full extension the vectors are collinear → 0°.
 * Flexion produces a positive angle; hyperextension a negative one.
 */
export function calculateFingerAngle(landmarks: Point[], finger: FingerConfig): number {
  const wrist = landmarks[0];
  const mcp = landmarks[finger.mcpIndex];
  const pip = landmarks[finger.pipIndex];

  const v1 = { x: mcp.x - wrist.x, y: mcp.y - wrist.y, z: mcp.z - wrist.z };
  const v2 = { x: pip.x - mcp.x, y: pip.y - mcp.y, z: pip.z - mcp.z };

  const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  const mag1 = Math.sqrt(v1.x ** 2 + v1.y ** 2 + v1.z ** 2);
  const mag2 = Math.sqrt(v2.x ** 2 + v2.y ** 2 + v2.z ** 2);

  if (mag1 === 0 || mag2 === 0) return 0;

  const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  const angle = Math.acos(cosAngle) * (180 / Math.PI);

  const cross = v1.x * v2.y - v1.y * v2.x;
  return cross > 0 ? angle : -angle;
}

export function calculateAllFingerAngles(landmarks: Point[]): FingerAngles {
  const angles = {} as FingerAngles;
  for (const finger of FINGERS) {
    angles[finger.name] = calculateFingerAngle(landmarks, finger);
  }
  return angles;
}

/**
 * Returns the representative exercise angle based on the active fingers.
 * Injured fingers are prioritised; falls back to the average of all fingers.
 */
export function getExerciseAngle(
  landmarks: Point[],
  fingerStatus: FingerStatusMap,
): number {
  const fingerAngles = calculateAllFingerAngles(landmarks);
  const injuredFingers = FINGERS.filter(f => fingerStatus[f.name] === 'injured');
  const targetFingers = injuredFingers.length > 0 ? injuredFingers : FINGERS;
  const sum = targetFingers.reduce((acc, f) => acc + fingerAngles[f.name], 0);
  return sum / targetFingers.length;
}

// --- Finger connections for drawing ---

export const FINGER_CONNECTIONS: Record<FingerName, [number, number][]> = {
  pulgar:  [[0, 1],  [1, 2],   [2, 3],   [3, 4]],
  indice:  [[0, 5],  [5, 6],   [6, 7],   [7, 8]],
  medio:   [[0, 9],  [9, 10],  [10, 11], [11, 12]],
  anular:  [[0, 13], [13, 14], [14, 15], [15, 16]],
  menique: [[0, 17], [17, 18], [18, 19], [19, 20]],
};

export const PALM_CONNECTIONS: [number, number][] = [
  [5, 9], [9, 13], [13, 17],
];

// --- Drawing utilities ---

const FINGER_LINE_COLOR: Record<FingerStatus, string> = {
  normal:   '#2EC4C0', // brand teal, bright enough over video
  injured:  '#FB923C', // orange-400
  amputated: '#6B7280', // gray-500
};

const POINT_COLOR: Record<FingerStatus, string> = {
  normal:   '#8FD3CF', // brand-300 – slightly brighter for dots
  injured:  '#FDBA74', // orange-300
  amputated: '#9CA3AF', // gray-400
};

/**
 * Maps a MediaPipe normalised landmark to canvas pixel coordinates,
 * accounting for the `object-fit: cover` scaling applied to the video element.
 */
function toCanvas(
  lm: { x: number; y: number },
  videoW: number,
  videoH: number,
  canvasW: number,
  canvasH: number,
): { x: number; y: number } {
  const scale = Math.max(canvasW / videoW, canvasH / videoH);
  const offsetX = (canvasW - videoW * scale) / 2;
  const offsetY = (canvasH - videoH * scale) / 2;
  return {
    x: lm.x * videoW * scale + offsetX,
    y: lm.y * videoH * scale + offsetY,
  };
}

/**
 * Draws the hand skeleton on the given canvas context.
 *
 * @param videoWidth  Native width of the video stream (for cover-remap).
 * @param videoHeight Native height of the video stream (for cover-remap).
 */
export function drawHand(
  ctx: CanvasRenderingContext2D,
  landmarks: Point[],
  canvasWidth: number,
  canvasHeight: number,
  videoWidth: number,
  videoHeight: number,
  fingerStatus: FingerStatusMap,
  fingerAngles: FingerAngles,
) {
  const px = (lm: Point) =>
    toCanvas(lm, videoWidth, videoHeight, canvasWidth, canvasHeight);

  // Palm connections – brand teal line
  ctx.strokeStyle = '#00A3A1';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([]);
  PALM_CONNECTIONS.forEach(([a, b]) => {
    const start = px(landmarks[a]);
    const end   = px(landmarks[b]);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  });

  // Finger connections
  const fingerNames = Object.keys(FINGER_CONNECTIONS) as FingerName[];
  for (const name of fingerNames) {
    const status = fingerStatus[name];
    const color  = FINGER_LINE_COLOR[status];

    ctx.strokeStyle = color;
    ctx.lineWidth = status === 'injured' ? 2 : 1.5;

    if (status === 'amputated') {
      ctx.setLineDash([4, 4]);
    } else {
      ctx.setLineDash([]);
    }

    FINGER_CONNECTIONS[name].forEach(([a, b]) => {
      const start = px(landmarks[a]);
      const end   = px(landmarks[b]);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    });

    ctx.setLineDash([]);
  }

  // Landmark dots – determine color per finger; wrist dot is neutral
  const landmarkFingerMap: Record<number, FingerName> = {};
  for (const finger of FINGERS) {
    for (const idx of [finger.mcpIndex, finger.pipIndex, finger.dipIndex, finger.tipIndex]) {
      landmarkFingerMap[idx] = finger.name;
    }
  }

  landmarks.forEach((lm, index) => {
    const { x, y } = px(lm);
    const fingerName = landmarkFingerMap[index];
    const status: FingerStatus = fingerName ? fingerStatus[fingerName] : 'normal';
    const fillColor = POINT_COLOR[status];
    const isTip = [4, 8, 12, 16, 20].includes(index);
    const radius = isTip ? 4 : 3;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Angle labels above injured finger tips
  // The canvas has CSS scaleX(-1), so we counter-flip text rendering.
  for (const finger of FINGERS) {
    if (fingerStatus[finger.name] !== 'injured') continue;

    const tip = landmarks[finger.tipIndex];
    const { x, y } = px(tip);
    const angle = Math.round(Math.abs(fingerAngles[finger.name]));
    const label = `${angle}°`;

    ctx.save();
    ctx.translate(x, y - 20);
    ctx.scale(-1, 1);

    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -9, tw, 18, 4);
    ctx.fill();

    ctx.fillStyle = '#FB923C';
    ctx.fillText(label, 0, 0);

    ctx.restore();
  }
}

// --- Repetition counting ---

export type RepCounter = {
  angleHistory: number[];
  lastDirection: 'up' | 'down' | null;
  repCount: number;
  currentRepMaxFlex: number;
  currentRepMaxExt: number;
  repHistory: RepData[];
};

export function createRepCounter(): RepCounter {
  return {
    angleHistory: [],
    lastDirection: null,
    repCount: 0,
    currentRepMaxFlex: 0,
    currentRepMaxExt: 0,
    repHistory: [],
  };
}

export function updateRepCounter(counter: RepCounter, angle: number): RepCounter {
  const next = { ...counter };
  next.angleHistory = [...counter.angleHistory, angle];
  if (next.angleHistory.length > 10) {
    next.angleHistory = next.angleHistory.slice(-10);
  }

  if (angle > 0) {
    next.currentRepMaxFlex = Math.max(next.currentRepMaxFlex, Math.round(angle));
  } else {
    next.currentRepMaxExt = Math.max(next.currentRepMaxExt, Math.round(Math.abs(angle)));
  }

  if (next.angleHistory.length < 5) return next;

  const avg = next.angleHistory.reduce((a, b) => a + b, 0) / next.angleHistory.length;
  const threshold = 15;

  if (avg > threshold && counter.lastDirection !== 'up') {
    if (counter.lastDirection === 'down') {
      next.repCount = counter.repCount + 1;
      next.repHistory = [
        ...counter.repHistory,
        {
          repNumber: next.repCount,
          maxFlexion: next.currentRepMaxFlex,
          maxExtension: next.currentRepMaxExt,
        },
      ];
      next.currentRepMaxFlex = 0;
      next.currentRepMaxExt = 0;
    }
    next.lastDirection = 'up';
  } else if (avg < -threshold && counter.lastDirection !== 'down') {
    next.lastDirection = 'down';
  }

  return next;
}

// --- Frame quality + rep counter (IA-05, IA-06) ---
//
// The legacy `createRepCounter` / `updateRepCounter` API above operates on a
// single bipolar "finger angle" (positive flexion / negative extension) in raw
// degrees. Fase 1 moves to per-joint normalized degrees: 0° = straight, 90°
// (or 100°/80° depending on the joint) = full flexion, with optional negative
// values for hyperextension on wrist/MCP. Threshold ±15° on the legacy scale
// is meaningless on the new scale because raw and normalized degrees are not
// the same units.
//
// The new API below (`createJointRepCounter` / `updateJointRepCounter`) takes
// clinical degrees directly, uses two thresholds (enter / exit) for hysteresis
// and tracks per-joint peaks so we can store flexor data per rep.

/**
 * Quality signal for a single frame in the rep window.
 *
 * `detected` is the only mandatory field — everything else is optional because
 * MediaPipe sometimes omits handedness or per-landmark visibility scores.
 */
export type FrameQuality = {
  /** Any hand at all detected this frame. */
  detected: boolean;
  /** MediaPipe handedness label, when present. */
  handedness?: 'Left' | 'Right';
  /** Confidence of the handedness label, 0..1. */
  handednessScore?: number;
  /** Average of `landmark.visibility` across the 21 keypoints, 0..1. */
  visibilityScore?: number;
};

/** Rep-level quality classification; matches the DB enum on `rep_measurements`. */
export type RepQualityFlag = 'clean' | 'low_visibility' | 'low_confidence' | 'partial';

export type RepQualityBreakdown = {
  flag: RepQualityFlag;
  framesMissing: number;
  framesTotal: number;
};

// Heuristic constants. Centralised for visibility — tune these against real
// pilot recordings, not synthetic tests.
//
// VISIBILITY_FLOOR: per-frame threshold below which we treat the frame as
//   missing. MediaPipe's visibility is not always populated; when absent we
//   treat the frame as visible (we trust `detected`) so calibrations don't
//   drift on devices that don't report it.
// LOW_VIS_RATIO / PARTIAL_VIS_RATIO: rep-level missing-frame ratios. Anything
//   above PARTIAL is "the camera basically lost the hand" → unusable for ROM.
//   Between LOW_VIS and PARTIAL we keep the rep but the doctor should know not
//   to trust the peaks.
// LOW_CONFIDENCE_HANDEDNESS: average handedness score under which we flag the
//   rep — even with perfect visibility, MediaPipe occasionally swaps left/
//   right and that's a strong "untrustworthy" signal for ROM.
const VISIBILITY_FLOOR = 0.4;
const LOW_VIS_RATIO = 0.3;
const PARTIAL_VIS_RATIO = 0.5;
const LOW_CONFIDENCE_HANDEDNESS = 0.7;

/**
 * Classifies the per-frame quality history of a single rep into one of four
 * flags. Order matters: we report the worst applicable flag.
 *
 * Severity ladder (worst → best):
 *   partial         — camera basically lost the hand (>50% missing)
 *   low_visibility  — significant frames missing or out-of-floor (>30% missing)
 *   low_confidence  — handedness confidence too low on average
 *   clean           — none of the above
 */
export function classifyRepQuality(
  perFrameQuality: FrameQuality[],
): RepQualityBreakdown {
  const framesTotal = perFrameQuality.length;
  if (framesTotal === 0) {
    return { flag: 'partial', framesMissing: 0, framesTotal: 0 };
  }

  let framesMissing = 0;
  let confidenceSum = 0;
  let confidenceCount = 0;

  for (const f of perFrameQuality) {
    const visUnder =
      typeof f.visibilityScore === 'number' && f.visibilityScore < VISIBILITY_FLOOR;
    if (!f.detected || visUnder) {
      framesMissing += 1;
    }
    if (typeof f.handednessScore === 'number') {
      confidenceSum += f.handednessScore;
      confidenceCount += 1;
    }
  }

  const missingRatio = framesMissing / framesTotal;
  const avgConfidence = confidenceCount > 0 ? confidenceSum / confidenceCount : 1;

  let flag: RepQualityFlag;
  if (missingRatio > PARTIAL_VIS_RATIO) {
    flag = 'partial';
  } else if (missingRatio > LOW_VIS_RATIO) {
    flag = 'low_visibility';
  } else if (avgConfidence < LOW_CONFIDENCE_HANDEDNESS) {
    flag = 'low_confidence';
  } else {
    flag = 'clean';
  }

  return { flag, framesMissing, framesTotal };
}

// Default thresholds in clinical degrees (post-normalization). Crossing
// FLEXION_ENTER_DEG top-down opens a rep; crossing FLEXION_EXIT_DEG
// bottom-up closes it. The gap between them is the hysteresis band that
// prevents a finger oscillating around one threshold from double-counting.
const FLEXION_ENTER_DEG = 35;
const FLEXION_EXIT_DEG = 10;
// Eight frames at ~30 fps ≈ 270 ms — long enough to absorb single-frame
// MediaPipe glitches and short enough that it doesn't lag the live HUD.
const SMOOTHING_WINDOW = 8;

export type JointPeakMap = Partial<Record<JointName, { peakFlex: number; peakExt: number }>>;

export type JointRepCounterOptions = {
  flexionEnter?: number;
  flexionExit?: number;
  smoothingWindow?: number;
};

/**
 * Per-rep state captured every time `updateJointRepCounter` closes a rep.
 *
 * `peaks` carries the maximum flexion/extension reached on every joint that
 * was passed to `updateJointRepCounter` during the rep — so even when MCP
 * drives the counter, PIP/DIP peaks land in the rep payload.
 */
export type CompletedJointRep = {
  repNumber: number;
  peaks: JointPeakMap;
  framesMissing: number;
  framesTotal: number;
  quality: RepQualityBreakdown;
};

export type JointRepCounter = {
  flexionEnter: number;
  flexionExit: number;
  smoothingWindow: number;
  angleHistory: number[];
  /** 'open' = below exit threshold, 'flexed' = above enter threshold. */
  phase: 'open' | 'flexed' | null;
  repCount: number;
  /** Joint peaks accumulated for the rep currently in flight. */
  currentPeaks: JointPeakMap;
  /** Per-frame quality samples accumulated for the rep currently in flight. */
  currentFrameQuality: FrameQuality[];
  /** Set on the tick where a rep just closed; consumers can react and ignore on subsequent ticks. */
  completedRep?: CompletedJointRep;
};

export function createJointRepCounter(opts: JointRepCounterOptions = {}): JointRepCounter {
  return {
    flexionEnter: opts.flexionEnter ?? FLEXION_ENTER_DEG,
    flexionExit: opts.flexionExit ?? FLEXION_EXIT_DEG,
    smoothingWindow: opts.smoothingWindow ?? SMOOTHING_WINDOW,
    angleHistory: [],
    phase: null,
    repCount: 0,
    currentPeaks: {},
    currentFrameQuality: [],
    completedRep: undefined,
  };
}

/**
 * Advances the rep counter by one frame.
 *
 * @param counter             Previous counter state (treated as immutable; the function returns a new object).
 * @param normalizedAngleDeg  Driver angle in clinical degrees (post-normalization).
 *                            Positive = flexion, negative = extension. Pass `NaN`/`null`-equivalent
 *                            via the `frameQuality.detected = false` channel; this function expects a number.
 * @param jointAnglesByName   Optional map of every joint's normalized angle this frame, used to
 *                            update per-joint peaks. Keys must be JointName (`MCP` | `PIP` | `DIP` | `wrist`).
 * @param frameQuality        Optional per-frame quality signal. When omitted we synthesise a
 *                            "clean detected frame" from the fact that we got an angle at all.
 *
 * Hysteresis: a rep opens when the smoothed driver crosses `flexionEnter` from below, and closes
 * when it crosses `flexionExit` from above. Tiny oscillations around either threshold cannot
 * complete a rep on their own — both thresholds must be crossed in order.
 */
export function updateJointRepCounter(
  counter: JointRepCounter,
  normalizedAngleDeg: number,
  jointAnglesByName?: Partial<Record<JointName, number>>,
  frameQuality?: FrameQuality,
): JointRepCounter {
  const next: JointRepCounter = {
    ...counter,
    angleHistory: [...counter.angleHistory, normalizedAngleDeg],
    currentPeaks: { ...counter.currentPeaks },
    currentFrameQuality: [...counter.currentFrameQuality],
    completedRep: undefined,
  };

  if (next.angleHistory.length > next.smoothingWindow) {
    next.angleHistory = next.angleHistory.slice(-next.smoothingWindow);
  }

  // Record per-frame quality. A consumer that didn't give us anything is
  // treated as "detected, no extra info".
  next.currentFrameQuality.push(
    frameQuality ?? { detected: !Number.isNaN(normalizedAngleDeg) },
  );

  // Update per-joint peaks for the rep currently in flight. Positive values
  // contribute to peakFlex; negatives to peakExt.
  if (jointAnglesByName) {
    for (const [k, vRaw] of Object.entries(jointAnglesByName)) {
      if (typeof vRaw !== 'number' || Number.isNaN(vRaw)) continue;
      const joint = k as JointName;
      const slot = next.currentPeaks[joint] ?? { peakFlex: 0, peakExt: 0 };
      if (vRaw > 0) {
        slot.peakFlex = Math.max(slot.peakFlex, Math.round(vRaw));
      } else if (vRaw < 0) {
        slot.peakExt = Math.max(slot.peakExt, Math.round(Math.abs(vRaw)));
      }
      next.currentPeaks[joint] = slot;
    }
  }

  // We need the smoothing buffer half-full before trusting the average; this
  // mirrors the legacy counter and prevents a single huge first frame from
  // flipping the state machine immediately.
  const minSamples = Math.max(2, Math.floor(next.smoothingWindow / 2));
  if (next.angleHistory.length < minSamples) {
    return next;
  }

  const smoothed =
    next.angleHistory.reduce((a, b) => a + b, 0) / next.angleHistory.length;

  // State machine.
  if (smoothed >= next.flexionEnter) {
    next.phase = 'flexed';
  } else if (smoothed <= next.flexionExit) {
    if (counter.phase === 'flexed') {
      // Rep just closed: snapshot peaks + quality, increment, reset accumulators.
      next.repCount = counter.repCount + 1;
      const quality = classifyRepQuality(next.currentFrameQuality);
      next.completedRep = {
        repNumber: next.repCount,
        peaks: next.currentPeaks,
        framesMissing: quality.framesMissing,
        framesTotal: quality.framesTotal,
        quality,
      };
      next.currentPeaks = {};
      next.currentFrameQuality = [];
    }
    next.phase = 'open';
  }
  // else: in the dead band between exit and enter — no transition.

  return next;
}

// --- Rep coaching (IA-09) ---
//
// When the patient closes a rep without reaching a sensible flexion peak (well
// below the clinical maximum but still high enough to signal a half-hearted
// rep), we count it as "low". After N consecutive lows we emit a soft hint
// suggesting they push further — once. The counter resets after the hint fires
// so it doesn't spam the patient mid-session.
//
// Default `threshold = 60` (clinical degrees on the normalized scale): MCP
// clinical max sits at 90°, so 60° catches reps that look like the patient is
// only doing half-flexion. Tune against pilot data, not synthetic tests.
//
// Default `consecutiveThreshold = 3`: matches the wording in IA-09 ("3 reps
// consecutivas"). The grace period for first reps lives in the consumer
// (ExerciseSession).

export type RepCoachingState = {
  consecutiveLowReps: number;
  threshold: number;
  consecutiveThreshold: number;
};

const DEFAULT_REP_COACHING_THRESHOLD = 60;
const DEFAULT_REP_COACHING_CONSECUTIVE = 3;

export function createRepCoaching(
  opts: Partial<RepCoachingState> = {},
): RepCoachingState {
  return {
    consecutiveLowReps: opts.consecutiveLowReps ?? 0,
    threshold: opts.threshold ?? DEFAULT_REP_COACHING_THRESHOLD,
    consecutiveThreshold:
      opts.consecutiveThreshold ?? DEFAULT_REP_COACHING_CONSECUTIVE,
  };
}

/**
 * Records a completed rep and returns the next coaching state plus an optional
 * suggestion. The suggestion fires when `consecutiveLowReps` reaches the
 * configured threshold; the counter is reset on fire so the prompt cannot
 * repeat back-to-back. A non-low rep also resets the counter.
 */
export function updateRepCoaching(
  state: RepCoachingState,
  completed: { peakFlexion: number },
): { state: RepCoachingState; suggestion: 'push_more' | null } {
  const isLow = completed.peakFlexion < state.threshold;
  if (!isLow) {
    return {
      state: { ...state, consecutiveLowReps: 0 },
      suggestion: null,
    };
  }
  const nextCount = state.consecutiveLowReps + 1;
  if (nextCount >= state.consecutiveThreshold) {
    return {
      state: { ...state, consecutiveLowReps: 0 },
      suggestion: 'push_more',
    };
  }
  return {
    state: { ...state, consecutiveLowReps: nextCount },
    suggestion: null,
  };
}

// --- Handedness mismatch detection (IA-11) ---
//
// MediaPipe field names vary across builds (`handedness` vs `handednesses`,
// each as `Array<Array<{ categoryName, score }>>`). We accept either and the
// inner-array shape, returning a normalized `{ side, score }` or `null` when
// nothing usable is present.

type HandednessRecord = { categoryName?: string; score?: number };

export type HandednessReading = {
  side: 'Left' | 'Right';
  score: number;
};

export function readHandedness(result: unknown): HandednessReading | null {
  if (!result || typeof result !== 'object') return null;
  const r = result as {
    handednesses?: HandednessRecord[][];
    handedness?: HandednessRecord[][];
  };
  const buckets = r.handednesses ?? r.handedness;
  if (!Array.isArray(buckets) || buckets.length === 0) return null;
  const first = buckets[0];
  if (!Array.isArray(first) || first.length === 0) return null;
  // Pick the highest-scoring entry in this hand's bucket.
  let best: HandednessRecord | null = null;
  for (const entry of first) {
    if (!entry || typeof entry !== 'object') continue;
    if (
      entry.categoryName !== 'Left' &&
      entry.categoryName !== 'Right'
    ) {
      continue;
    }
    if (typeof entry.score !== 'number') continue;
    if (!best || (entry.score ?? 0) > (best.score ?? 0)) best = entry;
  }
  if (!best || typeof best.score !== 'number') return null;
  return {
    side: best.categoryName as 'Left' | 'Right',
    score: best.score,
  };
}

/**
 * Aggregates a window of per-frame handedness readings into a single verdict.
 * Returns `null` if no readings are present. Otherwise returns the dominant
 * side (mode) and the mean score across the readings whose side matches the
 * mode — i.e. an "agreement-weighted" confidence.
 */
export function summarizeHandednessSamples(
  samples: HandednessReading[],
): { side: 'Left' | 'Right'; score: number } | null {
  if (samples.length === 0) return null;
  let left = 0;
  let right = 0;
  let leftSum = 0;
  let rightSum = 0;
  for (const s of samples) {
    if (s.side === 'Left') {
      left += 1;
      leftSum += s.score;
    } else {
      right += 1;
      rightSum += s.score;
    }
  }
  if (left === 0 && right === 0) return null;
  if (left >= right) {
    return { side: 'Left', score: left > 0 ? leftSum / left : 0 };
  }
  return { side: 'Right', score: right > 0 ? rightSum / right : 0 };
}

// --- Per-joint angle calculation (Fase 1, IA-02) ---
// See docs/mou-dev/12-Convencion-angular.md for the geometric convention.

export type JointName = 'wrist' | 'MCP' | 'PIP' | 'DIP';

export type JointAngles = {
  /** Metacarpophalangeal joint (base of finger). 0° = straight, ~90° = flexed to palm. */
  MCP: number;
  /** Proximal interphalangeal joint. 0° = straight, ~100° = full flexion. */
  PIP: number;
  /** Distal interphalangeal joint (fingertip). 0° = straight, up to 90° measured flexion. */
  DIP: number;
};

export type FingerJointAngles = Record<FingerName, JointAngles>;

function angleBetweenVectors(
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
): number {
  const dot = ax * bx + ay * by + az * bz;
  const magA = Math.sqrt(ax * ax + ay * ay + az * az);
  const magB = Math.sqrt(bx * bx + by * by + bz * bz);
  if (magA === 0 || magB === 0) return 0;
  const cos = Math.max(-1, Math.min(1, dot / (magA * magB)));
  return Math.acos(cos) * (180 / Math.PI);
}

/**
 * Image chirality of the detected hand, as reported by MediaPipe's handedness
 * classifier. This is NOT "which of the patient's hands is it" — it is the
 * mirror-parity of the hand as it appears in the frame, which is exactly what
 * the flexion sign needs (see `flexionSignFor`).
 */
export type HandChirality = 'Left' | 'Right';

/**
 * Multiplier that turns the raw 2D cross-product sign into an ANATOMICAL one
 * (positive = flexion, negative = extension) independent of how the hand is
 * presented to the camera.
 *
 * CHIRALITY BUG (2026-09-09, found while fitting the goniometer photo set).
 * The 2D cross product `a.x·b.y − a.y·b.x` measures the rotational sense of the
 * joint IN IMAGE SPACE. That sense flips whenever the projected hand is
 * mirrored — i.e. when the patient shows the other side of the hand to the
 * camera, or uses the other hand. Measured on the goniometer set: mirroring the
 * same 15 photos flipped the sign of all 15 raw readings while the magnitudes
 * held (e.g. index MCP at 90° goniometer: −75.2° → +72.2°).
 *
 * The consequence in production was silent and severe: with a
 * `measuredOpen/measuredClosed` pair captured on one chirality, a patient
 * presenting the other one had every flexion reading go negative, and
 * `normalizeJointAngle` then clamped a full fist to `clinicalMin` (−30°)
 * instead of ~90°. That is a large part of why the surgeon could not trust the
 * numbers.
 *
 * The fix: MediaPipe's handedness label flips under exactly the same mirroring
 * (verified on the same set — 14/15 photos flipped Right→Left; the miss was a
 * closed fist, which is why the session uses a SMOOTHED, session-level
 * handedness rather than a per-frame one). So `sign(cross2D) · parity(label)`
 * is invariant to mirroring AND to left-vs-right hand. The parity below is
 * anchored empirically on the goniometer set: a real right hand in a
 * non-mirrored photo is labelled `Right` and reads NEGATIVE while flexing, so
 * `Right` carries −1.
 *
 * VIEW-SIDE BUG (2026-09-16, Javi's first iPhone session: a straight index read
 * +28° and a 90° MCP read −30°). The label alone is NOT enough. The image
 * rotational sense also flips when the SAME hand is shown from the other side —
 * thumb side (radial) vs little-finger side (ulnar) towards the lens — and the
 * handedness label does not flip with it: a right hand is still `Right`. The
 * goniometer set is all radial views; Javi, holding the phone in one hand and
 * facing the front camera, naturally showed the ulnar side, so every reading
 * came out inverted and full flexion clamped to `clinicalMin`. `viewSide`
 * (see `readViewSide`) carries that second parity; radial is the anchor.
 */
export function flexionSignFor(chirality?: HandChirality, viewSide?: HandViewSide): 1 | -1 {
  const handParity = chirality === 'Right' ? -1 : 1;
  return viewSide === 'ulnar' ? (-handParity as 1 | -1) : handParity;
}

/**
 * Which edge of the hand faces the camera in a profile view: `radial` = thumb /
 * index side, `ulnar` = little-finger side.
 */
export type HandViewSide = 'radial' | 'ulnar';

// Minimum share of the index-MCP→pinky-MCP axis that must point along the depth
// axis to call a view side. In a true profile that axis is almost pure depth:
// on the goniometer set the 9 index photos read +0.94…+1.00, while the thumb
// photos (hand not in profile) read −0.20…+0.02. Below this the hand is not in
// profile, the depth order of the knuckles is noise, and we return `null`.
const VIEW_SIDE_MIN_DEPTH_RATIO = 0.5;

/**
 * Reads the view side from MediaPipe's relative depth (`z`, smaller = closer to
 * the camera). In a profile view the index and pinky knuckles sit one behind
 * the other: index MCP nearer → radial view; pinky MCP nearer → ulnar view.
 * Returns `null` when the hand is not in profile enough to tell.
 *
 * @param landmarks In image-pixel units — see `toImagePixels`.
 */
export function readViewSide(landmarks: Point[]): HandViewSide | null {
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];
  const dx = pinkyMcp.x - indexMcp.x;
  const dy = pinkyMcp.y - indexMcp.y;
  const dz = pinkyMcp.z - indexMcp.z;
  const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (length === 0) return null;
  const depthRatio = dz / length;
  if (depthRatio >= VIEW_SIDE_MIN_DEPTH_RATIO) return 'radial';
  if (depthRatio <= -VIEW_SIDE_MIN_DEPTH_RATIO) return 'ulnar';
  return null;
}

/**
 * Maps MediaPipe's normalised landmarks (x ∈ [0,1] of the image WIDTH, y ∈
 * [0,1] of its HEIGHT, z on the width's scale) to image-pixel units.
 *
 * ASPECT BUG (2026-09-16). The joint geometry used to run on the normalised
 * values directly. On a non-square image that stretches one axis against the
 * other and bends every angle: the goniometer crops are 240×320, 330×256,
 * 240×252… and a portrait phone video is 9:16, so the same real angle read
 * differently per photo and per device. Every caller of `calculateJointAngles`
 * and `readViewSide` must go through this first.
 */
export function toImagePixels(landmarks: Point[], width: number, height: number): Point[] {
  return landmarks.map((p) => ({ x: p.x * width, y: p.y * height, z: p.z * width }));
}

/**
 * Signed angle from segment a to segment b in the IMAGE plane, in degrees:
 * 0 when collinear, sign = rotational sense (2D cross product).
 */
function signedImageAngle(ax: number, ay: number, bx: number, by: number): number {
  return Math.atan2(ax * by - ay * bx, ax * bx + ay * by) * (180 / Math.PI);
}

/**
 * Computes MCP, PIP and DIP angles for a single finger.
 *
 * @param landmarks In image-pixel units — see `toImagePixels`.
 *
 * All three joints are measured IN THE IMAGE PLANE (x, y) between consecutive
 * segments, and carry a sign: positive = flexion, negative = extension.
 *
 * - MCP: between wrist→MCP and MCP→PIP.
 * - PIP: between MCP→PIP and PIP→DIP.
 * - DIP: between PIP→DIP and DIP→TIP.
 *
 * WHY 2D (2026-09-16). Measured against the surgeon's 15 goniometer photos with
 * no calibration at all, the image-plane angle was the closest of the four
 * candidates (mean error 9.5°; MCP 0.4 / 46.3 / 81.1 for 0 / 45 / 90). Adding
 * MediaPipe's z made it worse (11.0°), the normalised-3D version in use until
 * then was worse still (14.2°), and the metric world landmarks were the worst
 * (14.9°, up to 45° off): the z estimate of a hand in profile is noise for a
 * flexion angle. The exercise is done with the hand in profile precisely so
 * that the flexion plane IS the image plane.
 *
 * @param chirality MediaPipe handedness for this hand. PASS IT for any reading
 *   that will be normalized or persisted: without it the sign is whatever the
 *   image projection happened to give, which is not a clinical quantity (see
 *   `flexionSignFor`). Omitting it keeps the legacy, chirality-dependent sign
 *   and is only appropriate for synthetic landmarks in tests.
 * @param viewSide Which edge of the hand faces the camera (`readViewSide`).
 *   Omitted = radial, the side the calibration was captured on.
 *
 * BUG-4 (surgeon feedback 2026-05-20: "NO MARCA LA EXTENSIÓN DE LAS
 * INTERFALÁNGICAS"): PIP and DIP carry the same flexion(+)/extension(−) sign as
 * MCP so an extension deficit resolves as a negative value.
 *
 * Returned values are RAW measured degrees. Apply `normalizeJointAngle` to map
 * them to clinical degrees.
 */
export function calculateJointAngles(
  landmarks: Point[],
  finger: FingerConfig,
  chirality?: HandChirality,
  viewSide?: HandViewSide,
): JointAngles {
  const wrist = landmarks[0];
  const mcp = landmarks[finger.mcpIndex];
  const pip = landmarks[finger.pipIndex];
  const dip = landmarks[finger.dipIndex];
  const tip = landmarks[finger.tipIndex];

  const sign = flexionSignFor(chirality, viewSide);
  const joint = (from: Point, vertex: Point, to: Point) =>
    signedImageAngle(vertex.x - from.x, vertex.y - from.y, to.x - vertex.x, to.y - vertex.y) * sign;

  return {
    MCP: joint(wrist, mcp, pip),
    PIP: joint(mcp, pip, dip),
    DIP: joint(pip, dip, tip),
  };
}

export function calculateAllJointAngles(
  landmarks: Point[],
  chirality?: HandChirality,
  viewSide?: HandViewSide,
): FingerJointAngles {
  const out = {} as FingerJointAngles;
  for (const finger of FINGERS) {
    out[finger.name] = calculateJointAngles(landmarks, finger, chirality, viewSide);
  }
  return out;
}

/**
 * Sticky, debounced view side for a live session. A reading only replaces the
 * current side after `VIEW_SIDE_SWITCH_FRAMES` consecutive confident frames of
 * the other side, so one bad depth estimate (a closed fist occluding the
 * knuckles) cannot invert a frame, while a patient who really turns the hand
 * round is followed within a fraction of a second. Frames that are not in
 * profile (`null`) neither confirm nor break the streak.
 */
export type ViewSideTracker = {
  side: HandViewSide | null;
  pendingSide: HandViewSide | null;
  pendingFrames: number;
};

// ~0.25 s at 30 fps.
const VIEW_SIDE_SWITCH_FRAMES = 8;

export function createViewSideTracker(): ViewSideTracker {
  return { side: null, pendingSide: null, pendingFrames: 0 };
}

export function updateViewSideTracker(
  tracker: ViewSideTracker,
  reading: HandViewSide | null,
): ViewSideTracker {
  if (reading === null) return tracker;
  if (reading === tracker.side) return { ...tracker, pendingSide: null, pendingFrames: 0 };
  const pendingFrames = reading === tracker.pendingSide ? tracker.pendingFrames + 1 : 1;
  // The first confident reading of a session is taken as-is: there is no
  // previous side to protect, and the chirality warm-up already absorbs noise.
  if (tracker.side === null || pendingFrames >= VIEW_SIDE_SWITCH_FRAMES) {
    return { side: reading, pendingSide: null, pendingFrames: 0 };
  }
  return { ...tracker, pendingSide: reading, pendingFrames };
}

/**
 * Wrist flexion/extension angle.
 *
 * @param landmarks    The 21 hand landmarks from MediaPipe.
 * @param forearmPoint Optional virtual forearm reference projected from the wrist
 *                     opposite to the hand. If omitted, uses wrist→middleMCP as
 *                     the only reference vector (less reliable; prefer providing it).
 *                     Positive = palmar flexion, negative = dorsal extension.
 */
export function calculateWristAngle(landmarks: Point[], forearmPoint?: Point): number {
  const wrist = landmarks[0];
  const middleMCP = landmarks[9];

  if (!forearmPoint) {
    return 0;
  }

  const ax = wrist.x - forearmPoint.x;
  const ay = wrist.y - forearmPoint.y;
  const az = wrist.z - forearmPoint.z;
  const bx = middleMCP.x - wrist.x;
  const by = middleMCP.y - wrist.y;
  const bz = middleMCP.z - wrist.z;

  const mag = angleBetweenVectors(ax, ay, az, bx, by, bz);
  const cross2D = ax * by - ay * bx;
  return cross2D >= 0 ? mag : -mag;
}

// --- Calibration & normalization (IA-03) ---
// Maps raw measured degrees to clinical degrees.
//
// 2026-09-16 — PIECEWISE-LINEAR TABLE THROUGH EVERY GONIOMETER POINT. Until
// now each joint had a single straight line (`measuredOpen`/`measuredClosed`)
// least-squares fitted through the photos, which by construction could not hit
// them: the MCP was off by up to 14.9° on the very photos it was fitted on,
// because MediaPipe's reading is not linear in the real angle (the proximal
// phalanx foreshortens and the PIP/DIP keypoints sit off the real joint
// centres). The table passes through each measured (raw, goniometer) pair and
// interpolates linearly between them, so the surgeon's photos read back
// exactly what his goniometer said. Outside the measured range the nearest
// segment's slope is extended, then clamped to [clinicalMin, clinicalMax].
//
// Source for every `points` entry: docs/mou-dev/calibration/ (photos +
// calibration-report.json), regenerated with
//     npx tsx scripts/calibrate-from-photos.ts
// src/test/calibration-goniometer.test.ts fails if a number here drifts from
// the report or if any photo stops reading its goniometer value.
//
// ⚠️ Exact on its own photos is not the same as validated: three postures per
// joint, one finger per group, one subject, WhatsApp-compressed crops. New
// photos (other subjects, the ulnar side, hyperextension) should be ADDED as
// points, not used to replace these.

export type CalibrationPoint = {
  /** Raw reading of `calculateJointAngles` on a goniometer-measured posture. */
  raw: number;
  /** What the goniometer said for that posture, in clinical degrees. */
  clinical: number;
};

export type JointCalibration = {
  /** At least two points, strictly increasing in both `raw` and `clinical`. */
  points: CalibrationPoint[];
  clinicalMax: number;
  /** Negative bound for joints that hyperextend (wrist, MCP) or have an extension deficit (PIP/DIP). */
  clinicalMin?: number;
};

export const JOINT_CALIBRATION: Record<JointName, JointCalibration> = {
  // wrist: NOT empirically calibrated — the capture tool has no forearm
  // reference (`calculateWristAngle` returns 0 without one). Placeholder: the
  // old 15→0 / 95→90 line, as two points.
  wrist: { points: [{ raw: 15, clinical: 0 }, { raw: 95, clinical: 90 }], clinicalMax: 90, clinicalMin: -70 },

  // Long fingers — index photos 0°/45°/90° per joint (IA-24).
  // clinicalMin −30° (BUG-4): extensor-tendon patients sit near or below 0°;
  // still unmeasured, the photo set has no hyperextension pose.
  // DIP clinicalMax raised 80° → 90°: the surgeon measured a 90° DIP with the
  // goniometer, and an 80° ceiling clamped that photo to 80°.
  MCP: { points: [{ raw: -0.43, clinical: 0 }, { raw: 46.32, clinical: 45 }, { raw: 81.09, clinical: 90 }], clinicalMax: 90, clinicalMin: -30 },
  PIP: { points: [{ raw: 1.96, clinical: 0 }, { raw: 24.61, clinical: 45 }, { raw: 70.54, clinical: 90 }], clinicalMax: 100, clinicalMin: -30 },
  DIP: { points: [{ raw: -3.74, clinical: 0 }, { raw: 20.68, clinical: 45 }, { raw: 63.46, clinical: 90 }], clinicalMax: 90, clinicalMin: -30 },
};

/**
 * Thumb override. The thumb has two phalanges, so in `FINGERS` its `pipIndex`
 * vertex (landmark 2) is the clinical MP and its `dipIndex` vertex (landmark 3)
 * the clinical IP (see IA-20); its "MCP" is really the CMC and stays uncalibrated.
 * Photos: MP 0°/45°/55°, IP 0°/45°/80° (the surgeon's own IP stops at 80°).
 * clinicalMax 90° on both is the anatomical ceiling, not a measured one.
 */
export const THUMB_CALIBRATION: Partial<Record<JointName, JointCalibration>> = {
  PIP: { points: [{ raw: 4.91, clinical: 0 }, { raw: 41.95, clinical: 45 }, { raw: 63.2, clinical: 55 }], clinicalMax: 90, clinicalMin: -30 },
  DIP: { points: [{ raw: -14.65, clinical: 0 }, { raw: 42.69, clinical: 45 }, { raw: 82.17, clinical: 80 }], clinicalMax: 90, clinicalMin: -30 },
};

export function calibrationFor(joint: JointName, finger?: FingerName): JointCalibration {
  return (finger === 'pulgar' ? THUMB_CALIBRATION[joint] : undefined) ?? JOINT_CALIBRATION[joint];
}

/**
 * Maps a raw measured angle to clinical degrees through the joint's calibration
 * table (see the section comment above): linear between neighbouring points,
 * the end segments' slope beyond them, clamped to [clinicalMin ?? 0, clinicalMax].
 *
 * Guard: a table with fewer than two points or a non-increasing segment
 * returns 0 rather than NaN/Infinity (degenerate capture).
 */
export function normalizeJointAngle(
  measuredDeg: number,
  joint: JointName,
  finger?: FingerName,
): number {
  const cal = calibrationFor(joint, finger);
  const pts = cal.points;
  if (pts.length < 2) return 0;
  for (let i = 1; i < pts.length; i++) {
    if (!(pts[i].raw > pts[i - 1].raw)) return 0;
  }

  let seg = 1;
  while (seg < pts.length - 1 && measuredDeg > pts[seg].raw) seg++;
  const a = pts[seg - 1];
  const b = pts[seg];
  const clinical = a.clinical + ((measuredDeg - a.raw) * (b.clinical - a.clinical)) / (b.raw - a.raw);

  const lowerBound = cal.clinicalMin ?? 0;
  return Math.max(lowerBound, Math.min(cal.clinicalMax, clinical));
}

export function normalizeFingerJointAngles(raw: JointAngles, finger?: FingerName): JointAngles {
  return {
    MCP: normalizeJointAngle(raw.MCP, 'MCP', finger),
    PIP: normalizeJointAngle(raw.PIP, 'PIP', finger),
    DIP: normalizeJointAngle(raw.DIP, 'DIP', finger),
  };
}

// --- Legacy aliases retained for in-flight callers (to be removed once
// /exercises is rewired against the new API). ---

export type ROMAngles = {
  mcp: number;
  ifProximal: number;
  ifDistal: number;
};

/** @deprecated use `calculateJointAngles(...).MCP` */
export function calculateMCPAngle(landmarks: Point[], finger: FingerConfig): number {
  return calculateJointAngles(landmarks, finger).MCP;
}

/** @deprecated use `calculateJointAngles` */
export function calculateIFAngle(landmarks: Point[], finger: FingerConfig): ROMAngles {
  const j = calculateJointAngles(landmarks, finger);
  return { mcp: j.MCP, ifProximal: j.PIP, ifDistal: j.DIP };
}

// --- Hand Signature for Identity Validation ---

export type HandSignatureMetadata = {
  avgFingerLength: number;
  palmWidth: number;
  handRatio: number;
};

export type HandSignature = {
  landmarks: Point[];
  metadata: HandSignatureMetadata;
  createdAt: number;
};

function calculateDistance(p1: Point, p2: Point): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
}

export function createHandSignature(landmarks: Point[]): HandSignature {
  const wrist = landmarks[0];
  
  const fingerTips = [landmarks[4], landmarks[8], landmarks[12], landmarks[16], landmarks[20]];
  const fingerBases = [landmarks[1], landmarks[5], landmarks[9], landmarks[13], landmarks[17]];
  
  let totalFingerLength = 0;
  for (let i = 0; i < 5; i++) {
    totalFingerLength += calculateDistance(fingerTips[i], fingerBases[i]);
  }
  const avgFingerLength = totalFingerLength / 5;

  const palmWidth = calculateDistance(landmarks[5], landmarks[17]);
  const handLength = calculateDistance(wrist, landmarks[12]);

  return {
    landmarks,
    metadata: {
      avgFingerLength,
      palmWidth,
      handRatio: handLength > 0 ? palmWidth / handLength : 0,
    },
    createdAt: Date.now(),
  };
}

function normalizePoint(p: Point, ref: Point): Point {
  return { x: p.x - ref.x, y: p.y - ref.y, z: p.z - ref.z };
}

function calculateSimilarityMetric(sig1: HandSignature, normalized2: Point[]): number {
  if (sig1.landmarks.length !== normalized2.length) return 0;

  let totalDiff = 0;
  const numPoints = sig1.landmarks.length;
  
  for (let i = 0; i < numPoints; i++) {
    const diff = Math.sqrt(
      (sig1.landmarks[i].x - normalized2[i].x) ** 2 +
      (sig1.landmarks[i].y - normalized2[i].y) ** 2 +
      (sig1.landmarks[i].z - normalized2[i].z) ** 2
    );
    totalDiff += diff;
  }

  const avgDiff = totalDiff / numPoints;
  const maxPossibleDiff = 2.0;
  const similarity = Math.max(0, 100 - (avgDiff / maxPossibleDiff) * 100);
  
  return Math.min(100, similarity + (100 - Math.abs(sig1.metadata.handRatio - 
    (calculateDistance(normalized2[5], normalized2[17]) / 
     (calculateDistance(normalized2[0], normalized2[12]) || 1))) * 20));
}

export function compareHandSignature(
  stored: HandSignature,
  capturedLandmarks: Point[]
): number {
  const refPoint = stored.landmarks[0];
  const capturedRef = capturedLandmarks[0];
  
  const normalizedStored = stored.landmarks.map(lm => normalizePoint(lm, refPoint));
  const normalizedCaptured = capturedLandmarks.map(lm => normalizePoint(lm, capturedRef));
  
  return calculateSimilarityMetric(
    { ...stored, landmarks: normalizedStored },
    normalizedCaptured
  );
}
