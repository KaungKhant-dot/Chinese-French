import { Flame, Sparkles } from "lucide-react";

interface HeaderStatsProps {
  currentStreak: number;
  totalXp: number;
}

export function HeaderStats({ currentStreak, totalXp }: HeaderStatsProps) {
  return (
    <header className="flex items-center justify-between border-b border-border/80 bg-card/90 px-4 py-3.5 backdrop-blur">
      <span className="text-base font-bold tracking-tight text-foreground">
        DailySpeak
      </span>

      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-sm font-bold text-orange-600"
          title="Current daily streak"
        >
          <Flame className="h-4 w-4 fill-orange-500 text-orange-500" />
          <span>{currentStreak}</span>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700"
          title="Total XP"
        >
          <Sparkles className="h-4 w-4 fill-amber-400 text-amber-500" />
          <span>{totalXp} XP</span>
        </div>
      </div>
    </header>
  );
}
