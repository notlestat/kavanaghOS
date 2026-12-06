import { memo } from "react";
import { iconMaps, toRuns, type IconName } from "./icons";

interface PixelIconProps {
  name: IconName;
  /** CSS size in px. Keep it a multiple of the grid so pixels stay square. */
  size?: number;
  mirror?: boolean;
  className?: string;
}

export const PixelIcon = memo(function PixelIcon({
  name,
  size,
  mirror = false,
  className,
}: PixelIconProps) {
  const grid = name === "logo" ? 16 : 32;
  const runs = toRuns(iconMaps[name], mirror, grid);
  return (
    <svg
      className={`pixel-icon${className ? ` ${className}` : ""}`}
      viewBox={`0 0 ${grid} ${grid}`}
      width={size ?? grid}
      height={size ?? grid}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {runs.map((r) => (
        <rect
          key={`${r.x}-${r.y}`}
          className={r.white ? "px-w" : "px-b"}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
        />
      ))}
    </svg>
  );
});
