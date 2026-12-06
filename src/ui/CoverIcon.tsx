import { memo, type ReactNode } from "react";

// Icons are small catalogue covers: a flat field of colour with one small mark,
// like Swiss type-magazine covers. The marks are the Bauhaus shapes (circle,
// square, triangle) plus dots and short bars. Drawn on a 48 × 48 grid.

export type IconName =
  | "folder"
  | "document"
  | "hd"
  | "film"
  | "camera"
  | "bonfire"
  | "trash"
  | "dogtag"
  | "hanger"
  | "plant"
  | "logo";

const R = "var(--red)";
const Y = "var(--yellow)";
const B = "var(--blue)";
const O = "var(--orange)";
const K = "var(--black)";
const P = "var(--picture)";

/** The cover itself: portrait, 26 × 38, flat. Paper covers get a hairline. */
function Cover({ fill, line = false, children }: { fill: string; line?: boolean; children?: ReactNode }) {
  return (
    <>
      <rect
        x="11"
        y="5"
        width="26"
        height="38"
        fill={fill}
        stroke={line ? K : "none"}
        strokeOpacity={line ? 0.35 : 0}
        strokeWidth="1"
      />
      {children}
    </>
  );
}

const dot = (x: number, y: number, fill = K) => <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" fill={fill} />;

const icons: Record<IconName, ReactNode> = {
  // Yellow cover with registration dots and a hairline, like a type magazine.
  folder: (
    <Cover fill={Y}>
      <path d="M15 21h18" stroke={K} strokeWidth="0.75" />
      {[dot(14, 20), dot(20, 20), dot(23, 20), dot(32, 20), dot(20, 28), dot(20, 36)]}
    </Cover>
  ),
  // Paper cover with a set block of text and a red square.
  document: (
    <Cover fill={P} line>
      <path d="M15 11h12M15 14h9M15 17h11" stroke={K} strokeWidth="1.25" />
      <rect x="29" y="35" width="4" height="4" fill={R} />
    </Cover>
  ),
  // Ink cover with a yellow circle.
  hd: (
    <Cover fill={K}>
      <circle cx="24" cy="26" r="6" fill={Y} />
      <path d="M15 11h8" stroke={P} strokeWidth="1.25" />
    </Cover>
  ),
  // Orange cover with a column of dots, like frames on a strip.
  film: (
    <Cover fill={O}>
      {[10, 15, 20, 25, 30, 35].map((y) => dot(16, y))}
      {[10, 15, 20, 25, 30, 35].map((y) => dot(30, y))}
    </Cover>
  ),
  // Blue cover with a paper circle for a lens.
  camera: (
    <Cover fill={B}>
      <circle cx="24" cy="25" r="7" fill={P} />
      <circle cx="24" cy="25" r="2.5" fill={K} />
      <rect x="15" y="10" width="5" height="3" fill={K} />
    </Cover>
  ),
  // Paper cover with a red triangle over a black bar.
  bonfire: (
    <Cover fill={P} line>
      <polygon points="24,13 31,29 17,29" fill={R} />
      <rect x="16" y="31" width="16" height="3" fill={K} />
    </Cover>
  ),
  // Paper cover with three dropped bars.
  trash: (
    <Cover fill={P} line>
      <path d="M16 34l8-6M21 37l9-5M24 31l7-8" stroke={K} strokeWidth="2.5" />
    </Cover>
  ),
  // Slate cover with one black bar.
  dogtag: (
    <Cover fill="var(--slate)">
      <rect x="22" y="14" width="3" height="18" fill={K} />
      <path d="M15 38h6" stroke={K} strokeWidth="1" />
    </Cover>
  ),
  // Paper cover with tally marks.
  hanger: (
    <Cover fill={P} line>
      <path d="M16 12v10M19 12v10M22 12v10M25 12v10M15 21l12-7" stroke={K} strokeWidth="1.5" />
      <path d="M16 27v10M19 27v10M22 27v10" stroke={K} strokeWidth="1.5" />
    </Cover>
  ),
  // Ink cover with a yellow sun on a stem.
  plant: (
    <Cover fill={K}>
      <circle cx="24" cy="18" r="5" fill={Y} />
      <path d="M24 23v9" stroke={P} strokeWidth="1.25" />
      <rect x="19" y="32" width="10" height="5" fill={R} />
    </Cover>
  ),
  // Circle, square, triangle: the system mark. No cover.
  logo: (
    <>
      <circle cx="8" cy="24" r="7" fill={R} />
      <rect x="18" y="17" width="14" height="14" fill={Y} />
      <polygon points="40,17 47,31 33,31" fill={B} />
    </>
  ),
};

interface CoverIconProps {
  name: IconName;
  /** CSS size in px. */
  size?: number;
  /** Flip left to right. The Bonfire uses it to flicker. */
  mirror?: boolean;
  className?: string;
}

export const CoverIcon = memo(function CoverIcon({ name, size = 48, mirror = false, className }: CoverIconProps) {
  // The logo is a row of three shapes, so it gets a 3:1 box and `size` is its height.
  const wide = name === "logo";
  return (
    <svg
      className={`cover-icon${className ? ` ${className}` : ""}`}
      viewBox={wide ? "0 16 48 16" : "0 0 48 48"}
      width={wide ? size * 3 : size}
      height={size}
      style={mirror ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
});
