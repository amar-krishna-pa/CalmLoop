import type { CSSProperties } from "react";
import { cn } from "@/app/lib/cn";

type Props = {
  value: number;
  editable: boolean;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel?: string;
};

export default function Slider({
  value,
  editable,
  onChange,
  min = 0,
  max = 10,
  step = 1,
  ariaLabel,
}: Props) {
  const range = max - min;
  const fillPercent =
    range > 0 ? Math.max(0, Math.min(100, ((value - min) / range) * 100)) : 0;

  const sliderColor =
    fillPercent < 100 / 3
      ? "var(--scale-low)"
      : fillPercent < 200 / 3
        ? "var(--scale-mid)"
        : "var(--scale-high)";

  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange?.(Number(e.target.value))}
      readOnly={!editable}
      aria-label={ariaLabel}
      className={cn(
        "slider-range flex-1",
        editable
          ? "cursor-pointer"
          : "cursor-default pointer-events-none opacity-50",
      )}
      style={
        {
          "--slider-color": sliderColor,
          "--slider-pct": `${fillPercent}%`,
        } as CSSProperties
      }
    />
  );
}
