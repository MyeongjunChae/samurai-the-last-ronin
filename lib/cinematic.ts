export type Vec3 = readonly [number, number, number];

export interface CameraKeyframe {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

export interface CinematicState {
  /** Normalized 0–1 progress through the six-chapter story. */
  scroll: number;
  /** Continuous chapter position, e.g. 2.4 means chapter III, 40% through. */
  chapterFloat: number;
  /** Integer chapter index, 0–5. */
  chapter: number;
  /** Local 0–1 progress inside the current chapter. */
  local: number;
  /** Smoothed pointer parallax, -1…1. */
  pointerX: number;
  pointerY: number;
  /** Decaying camera impulse, 0–1. */
  impact: number;
  /** Seconds since the experience mounted. */
  elapsed: number;
  reducedMotion: boolean;
  lowPower: boolean;
  soundOn: boolean;
}

export const cinematicState: CinematicState = {
  scroll: 0,
  chapterFloat: 0,
  chapter: 0,
  local: 0,
  pointerX: 0,
  pointerY: 0,
  impact: 0,
  elapsed: 0,
  reducedMotion: false,
  lowPower: false,
  soundOn: false,
};

/**
 * Each chapter is its own camera segment. The first keyframe of every segment
 * is identical to the last keyframe of the previous one, which keeps the
 * persistent camera continuous across chapter boundaries.
 */
export const CAMERA_SEGMENTS: readonly (readonly CameraKeyframe[])[] = [
  [
    { pos: [0, 3.1, 25], target: [0, 2.35, 2], fov: 40 },
    { pos: [0, 2.9, 16], target: [0, 2.2, -8], fov: 42 },
    { pos: [0, 2.7, 8], target: [0, 2.1, -16], fov: 44 },
  ],
  [
    { pos: [0, 2.7, 8], target: [0, 2.1, -16], fov: 44 },
    { pos: [0, 2.45, -20], target: [0, 2.05, -80], fov: 45 },
    { pos: [0, 2.2, -100], target: [0, 2.0, -150], fov: 48 },
  ],
  [
    { pos: [0, 2.2, -100], target: [0, 2.0, -150], fov: 48 },
    { pos: [7.2, 3.1, -160], target: [0, 1.8, -215], fov: 40 },
    { pos: [9, 3.2, -198], target: [0, 1.7, -220], fov: 37 },
  ],
  [
    { pos: [9, 3.2, -198], target: [0, 1.7, -220], fov: 37 },
    { pos: [0, 9.5, -278], target: [0, 11, -345], fov: 54 },
    { pos: [0, 11.5, -318], target: [0, 13, -350], fov: 50 },
  ],
  [
    { pos: [0, 11.5, -318], target: [0, 13, -350], fov: 50 },
    { pos: [8.5, 2.8, -426], target: [0, 1.8, -450], fov: 38 },
    { pos: [-5.5, 2.1, -438], target: [0, 1.7, -450], fov: 34 },
  ],
  [
    { pos: [-5.5, 2.1, -438], target: [0, 1.7, -450], fov: 34 },
    { pos: [0, 4.2, -524], target: [0, 2.0, -576], fov: 42 },
    { pos: [0, 5.8, -514], target: [0, 1.8, -582], fov: 46 },
  ],
] as const;

export const CHAPTER_COUNT = CAMERA_SEGMENTS.length;

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

/** Interpolate the current chapter segment at its local 0–1 progress. */
export function cameraAt(chapter: number, local: number): CameraKeyframe {
  const segment = CAMERA_SEGMENTS[Math.max(0, Math.min(CHAPTER_COUNT - 1, Math.floor(chapter)))];
  // Arrive at the chapter's final framing while its copy is still on screen,
  // then hold the shot. Without this the camera only reaches the subject after
  // the text has scrolled away.
  const t = smoothstep(clamp01(local / 0.7)) * (segment.length - 1);
  const index = Math.min(segment.length - 2, Math.floor(t));
  const mix = t - index;
  const a = segment[index];
  const b = segment[index + 1];
  return {
    pos: [
      a.pos[0] + (b.pos[0] - a.pos[0]) * mix,
      a.pos[1] + (b.pos[1] - a.pos[1]) * mix,
      a.pos[2] + (b.pos[2] - a.pos[2]) * mix,
    ],
    target: [
      a.target[0] + (b.target[0] - a.target[0]) * mix,
      a.target[1] + (b.target[1] - a.target[1]) * mix,
      a.target[2] + (b.target[2] - a.target[2]) * mix,
    ],
    fov: a.fov + (b.fov - a.fov) * mix,
  };
}

/** A stable, monotonic 0–1 progress used by the duel choreography. */
export function duelChoreography(local: number): {
  draw: number;
  clash: number;
  approach: number;
  guard: number;
} {
  const approach = smoothstep(clamp01((local - 0.06) / 0.28));
  const draw = smoothstep(clamp01((local - 0.34) / 0.24));
  const clash = smoothstep(clamp01((local - 0.6) / 0.09));
  const guard = smoothstep(clamp01((local - 0.72) / 0.1));
  return { draw, clash, approach, guard };
}
