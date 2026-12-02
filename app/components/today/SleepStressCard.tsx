"use client";

import { cn } from "@/app/lib/cn";
import { useState } from "react";
import { LuMoon, LuZap } from "react-icons/lu";

const WEEKLY_DATA = [
  { day: "Mon", sleep: 7, stress: 3 },
  { day: "Tue", sleep: 5, stress: 7 },
  { day: "Wed", sleep: 6, stress: 5 },
  { day: "Thu", sleep: 8, stress: 2 },
  { day: "Fri", sleep: 6, stress: 6 },
  { day: "Sat", sleep: 7, stress: 4 },
  { day: "Sun", sleep: null, stress: null },
];

type Tab = "sleep" | "stress";

export default function SleepStressCard() {
  const [tab, setTab] = useState<Tab>("sleep");

  const isSleep = tab === "sleep";
  const maxSleep = 10;
  const maxStress = 10;

  return (
    <div className="bg-card border border-subtle rounded-xl p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-primary">Sleep and stress</h2>
        <div className="flex rounded-lg border border-subtle text-xs">
          <button
            onClick={() => setTab("sleep")}
            className={cn(
              "flex items-center gap-1.5 rounded-l-lg px-3 py-1.5 transition-colors cursor-pointer focus-visible:relative focus-visible:z-10",
              isSleep
                ? "bg-accent text-on-accent"
                : "text-muted hover:bg-[var(--bg-surface)]",
            )}
          >
            <LuMoon size={11} />
            Sleep
          </button>
          <button
            onClick={() => setTab("stress")}
            className={cn(
              "flex items-center gap-1.5 rounded-r-lg px-3 py-1.5 transition-colors cursor-pointer focus-visible:relative focus-visible:z-10",
              !isSleep
                ? "bg-accent text-on-accent"
                : "text-muted hover:bg-[var(--bg-surface)]",
            )}
          >
            <LuZap size={11} />
            Stress
          </button>
        </div>
      </div>

      <div className="flex items-end gap-1.5" style={{ height: 64 }}>
        {WEEKLY_DATA.map((d) => {
          const value = isSleep ? d.sleep : d.stress;
          const max = isSleep ? maxSleep : maxStress;
          const barColor = isSleep
            ? "bg-accent/70"
            : (value ?? 0) >= (2 * max) / 3
              ? "bg-scale-high"
              : (value ?? 0) >= max / 3
                ? "bg-scale-mid"
                : "bg-scale-low";

          return (
            <div
              key={d.day}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div
                className="w-full bg-surface rounded-sm relative"
                style={{ height: 48 }}
              >
                {value != null && (
                  <div
                    className={cn(
                      "absolute bottom-0 w-full rounded-sm transition-all duration-500",
                      barColor,
                    )}
                    style={{ height: `${(value / max) * 100}%` }}
                  />
                )}
              </div>
              <span className="text-2xs text-muted">{d.day}</span>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted">
        {isSleep
          ? "Example week: hours of sleep per night"
          : "Example week: stress level out of 10"}
      </p>
    </div>
  );
}
