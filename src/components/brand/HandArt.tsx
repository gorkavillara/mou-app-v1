import { useId } from 'react';

type HandArtProps = {
  className?: string;
};

type Segment = [x1: number, y1: number, x2: number, y2: number, width: number];
type Point = [x: number, y: number];

const PALM_PATH =
  'M96 214 C126 193 192 195 222 221 C233 262 229 330 209 372 L203 428 L117 428 L113 386 C101 362 93 300 96 214Z';
const WRIST_PATH = 'M124 356 L132 380 M130 372 L186 376';

const OUTLINE_EXTRA = 2.6;
const OUTLINE_COLOR = '#8FD3CF';
const BONE_COLOR = '#00A3A1';

/** Phalanges per finger, thumb → pinky. Width = finger thickness in the drawing. */
const FINGER_SEGMENTS: Segment[] = [
  [124, 356, 79, 293, 32],
  [79, 293, 52, 254, 25.5],
  [52, 254, 37, 219, 22],
  [103, 207, 94.1, 156.8, 23],
  [94.1, 156.8, 90.4, 126, 21],
  [90.4, 126, 88.7, 102.1, 19],
  [141, 197, 139.5, 140, 24],
  [139.5, 140, 139.2, 105, 22],
  [139.2, 105, 139.4, 79, 20],
  [178, 203, 184.5, 150.4, 22.5],
  [184.5, 150.4, 187.6, 117.5, 20.5],
  [187.6, 117.5, 189.4, 92.6, 18.5],
  [211, 221, 222.6, 181.7, 19.5],
  [222.6, 181.7, 228.5, 156.4, 18],
  [228.5, 156.4, 232, 135.6, 16.5],
];

/** Nail at each fingertip: thin ring drawn over the finger. Width = inner white stroke. */
const NAIL_SEGMENTS: Segment[] = [
  [45.7, 239.3, 39.1, 223.9, 13.2],
  [89.5, 114, 88.9, 105.4, 11.4],
  [139.3, 92, 139.4, 82.7, 12],
  [188.5, 105.1, 189.1, 96.1, 11.1],
  [230.2, 146, 231.5, 138.5, 9.9],
];
const NAIL_OUTLINE_EXTRA = 1.2;
const NAIL_OUTLINE_OPACITY = 0.7;

/** Metacarpals from the wrist to each MCP: only the thin skeleton line. */
const METACARPALS: Segment[] = [
  [130, 372, 103, 207, 1],
  [150, 368, 141, 197, 1],
  [168, 371, 178, 203, 1],
  [186, 376, 211, 221, 1],
];

const JOINTS: Point[] = [
  [79, 293], [52, 254],
  [103, 207], [94.1, 156.8], [90.4, 126],
  [141, 197], [139.5, 140], [139.2, 105],
  [178, 203], [184.5, 150.4], [187.6, 117.5],
  [211, 221], [222.6, 181.7], [228.5, 156.4],
];

/**
 * La mano de la portada de la memoria del estudio (identidad "Anatomía"):
 * silueta blanca con contorno turquesa, esqueleto fino y articulaciones.
 * Decorativa: no representa ángulos ni datos de ningún paciente.
 */
export function HandArt({ className }: HandArtProps) {
  const id = useId();
  const fadeId = `${id}-fade`;
  const maskId = `${id}-mask`;

  return (
    <svg viewBox="14 60 236 372" className={className} aria-hidden>
      <defs>
        <linearGradient id={fadeId} gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="428">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={maskId}>
          <rect x="-400" y="-100" width="1200" height="700" fill={`url(#${fadeId})`} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} strokeLinecap="round">
        <path d={PALM_PATH} fill={OUTLINE_COLOR} stroke={OUTLINE_COLOR} strokeWidth={10.6} strokeLinejoin="round" />
        {FINGER_SEGMENTS.map(([x1, y1, x2, y2, w]) => (
          <line key={`o${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={OUTLINE_COLOR} strokeWidth={w + OUTLINE_EXTRA} />
        ))}
        <path d={PALM_PATH} fill="#fff" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
        {FINGER_SEGMENTS.map(([x1, y1, x2, y2, w]) => (
          <line key={`f${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={w} />
        ))}
        {NAIL_SEGMENTS.map(([x1, y1, x2, y2, w]) => (
          <g key={`n${x1}-${y1}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={OUTLINE_COLOR} strokeOpacity={NAIL_OUTLINE_OPACITY} strokeWidth={w + NAIL_OUTLINE_EXTRA} />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={w} />
          </g>
        ))}
        <g stroke={BONE_COLOR} strokeOpacity={0.55} strokeWidth={1} fill="none">
          {[...FINGER_SEGMENTS, ...METACARPALS].map(([x1, y1, x2, y2]) => (
            <line key={`b${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
          <path d={WRIST_PATH} />
        </g>
      </g>
      {JOINTS.map(([cx, cy]) => (
        <circle key={`j${cx}-${cy}`} cx={cx} cy={cy} r={4.2} fill="#fff" stroke={BONE_COLOR} strokeWidth={1.6} />
      ))}
    </svg>
  );
}
