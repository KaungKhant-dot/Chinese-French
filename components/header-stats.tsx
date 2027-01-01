"use client";

import { useState } from "react";
import { StreakFlameIcon, XpBoltIcon } from "@/components/brand-icons";
import { getXpLevelInfo, XP_PER_LESSON, XP_PER_LEVEL } from "@/lib/xp";
import { cn } from "@/lib/utils";

interface HeaderStatsProps {
  currentStreak: number;
  totalXp: number;
}

export function HeaderStats({ currentStreak, totalXp }: HeaderStatsProps) {
  const [openInfo, setOpenInfo] = useState<"streak" | "xp" | null>(null);
  const hasStreak = currentStreak > 0;
  const levelInfo = getXpLevelInfo(totalXp);

  function togglePanel(panel: "streak" | "xp") {
    setOpenInfo((prev) => (prev === panel ? null : panel));
  }

  return (
    <div className="sticky top-0 z-20 bg-card/95 backdrop-blur">
      <header className="flex items-center justify-between border-b-2 border-border/70 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[19px] font-extrabold tracking-tight text-foreground">
            dailyspeak
          </span>
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => togglePanel("streak")}
            aria-expanded={openInfo === "streak"}
            title="Daily streak — tap for details"
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 transition-colors",
              openInfo === "streak" ? "bg-orange-50" : "hover:bg-secondary/70"
            )}
          >
            <StreakFlameIcon
              active={hasStreak}
              className="h-[22px] w-[20px]"
            />
            <span
              className={cn(
                "text-[15px] font-extrabold tabular-nums",
                hasStreak ? "text-[#FF6200]" : "text-slate-400"
              )}
            >
              {currentStreak}
            </span>
          </button>

          <button
            type="button"
            onClick={() => togglePanel("xp")}
            aria-expanded={openInfo === "xp"}
            title="Experience Points & Level — tap for details"
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 transition-colors",
              openInfo === "xp" ? "bg-amber-50" : "hover:bg-secondary/70"
            )}
          >
            <XpBoltIcon className="h-[21px] w-[18px]" />
            <span className="text-[15px] font-extrabold tabular-nums text-[#E68A00]">
              {totalXp}
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E68A00]/80">
              XP
            </span>
          </button>
        </div>
      </header>

      {openInfo === "streak" && (
        <div className="border-b border-orange-200/80 bg-gradient-to-r from-orange-50/90 to-amber-50/60 px-4 py-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-orange-950">
              {hasStreak
                ? `${currentStreak}-Day Fire Streak`
                : "Start Your Fire Streak"}
            </span>
            <span className="font-semibold text-orange-700">1 lesson / day</span>
          </div>
          <p className="mt-0.5 text-orange-900/80">
            Complete at least one lesson each day to keep your flame lit and
            build a daily speaking habit.
          </p>
        </div>
      )}

      {openInfo === "xp" && (
        <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-50/90 to-yellow-50/50 px-4 py-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-950">
              Level {levelInfo.level} · {levelInfo.title}
            </span>
            <span className="font-semibold text-amber-800">
              {levelInfo.xpIntoLevel} / {XP_PER_LEVEL} XP
            </span>
          </div>
          <p className="mt-0.5 text-amber-900/80">
            XP measures your practice volume: every completed lesson earns{" "}
            <strong>+{XP_PER_LESSON} XP</strong>, and every{" "}
            <strong>{XP_PER_LEVEL} XP</strong> unlocks your next speaker level.
          </p>
        </div>
      )}
    </div>
  );
}
