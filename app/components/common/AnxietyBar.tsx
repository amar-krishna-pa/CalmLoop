export default function AnxietyBar({ value }: { value: number }) {
  const intensity = value * 10;
  const color =
    intensity < 100 / 3
      ? "var(--scale-low)"
      : intensity < 200 / 3
        ? "var(--scale-mid)"
        : "var(--scale-high)";

  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 bg-card rounded-full h-1.5">
        <div
          className="rounded-full h-1.5 transition-all"
          style={{
            width: `${(value / 10) * 100}%`,
            backgroundColor: color,
          }}
        />
      </div>
      <span className="text-xs text-muted">{value}/10</span>
    </div>
  );
}
