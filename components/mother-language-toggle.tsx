"use client";

import { useOptimistic, useTransition } from "react";
import { Globe } from "lucide-react";
import { setMotherLanguage } from "@/lib/actions";
import {
  MOTHER_LANGUAGE_OPTIONS,
  type MotherLanguage,
} from "@/lib/languages";
import { cn } from "@/lib/utils";

interface MotherLanguageToggleProps {
  currentMode: MotherLanguage;
  onModeChange?: (mode: MotherLanguage) => void;
  compact?: boolean;
}

export function MotherLanguageToggle({
  currentMode,
  onModeChange,
  compact = false,
}: MotherLanguageToggleProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticMode, setOptimisticMode] = useOptimistic(currentMode);

  function handleSelect(next: MotherLanguage) {
    if (next === optimisticMode) return;
    onModeChange?.(next);

    startTransition(async () => {
      setOptimisticMode(next);
      await setMotherLanguage(next);
    });
  }

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Helper language"
        className="inline-flex items-center rounded-xl border border-border bg-secondary/80 p-0.5"
      >
        {MOTHER_LANGUAGE_OPTIONS.map((opt) => {
          const active = optimisticMode === opt.value;
          const shortLabel =
            opt.value === "both"
              ? "EN+မြန်မာ"
              : opt.value === "en"
                ? "EN"
                : "မြန်မာ";
          return (
            <button
              key={opt.value}
              type="button"
              disabled={isPending}
              onClick={() => handleSelect(opt.value)}
              className={cn(
                "rounded-lg px-2 py-1 text-[11px] font-bold leading-relaxed transition-all",
                active
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {shortLabel}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-border/80 bg-secondary/40 px-3 py-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
        <Globe className="h-3.5 w-3.5 text-[#16A34A]" />
        Explain in
      </span>

      <div
        role="tablist"
        aria-label="Select mother language"
        className="inline-flex items-center rounded-xl bg-secondary p-0.5"
      >
        {MOTHER_LANGUAGE_OPTIONS.map((opt) => {
          const isActive = optimisticMode === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={isPending}
              onClick={() => handleSelect(opt.value)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-bold leading-relaxed transition-all",
                isActive
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
