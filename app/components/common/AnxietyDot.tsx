import { cn } from "@/app/lib/cn";

export default function AnxietyDot({ level }: { level: number }) {
  const color =
    level < 10 / 3
      ? "bg-scale-low"
      : level < 20 / 3
        ? "bg-scale-mid"
        : "bg-scale-high";

  return (
    <span
      className={cn("inline-block w-2 h-2 rounded-full shrink-0 mt-1.5", color)}
    />
  );
}
