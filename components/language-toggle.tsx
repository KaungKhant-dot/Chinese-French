"use client";

import { useOptimistic, useTransition } from "react";
import { setTargetLanguage } from "@/lib/actions";
import type { TargetLanguage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface LanguageToggleProps {
  currentLanguage: TargetLanguage;
}

const LANGUAGES: { value: TargetLanguage; label: string; native: string }[] = [
  { value: "chinese", label: "Chinese", native: "中文" },
  { value: "french", label: "French", native: "Français" },
];

export function LanguageToggle({ currentLanguage }: LanguageToggleProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticLanguage, setOptimisticLanguage] =
    useOptimistic(currentLanguage);

  function handleSelect(next: TargetLanguage) {
    if (next === optimisticLanguage) return;

    startTransition(async () => {
      setOptimisticLanguage(next);
      await setTargetLanguage(next);
    });
  }

  return (
    <div
      role="tablist"
      aria-label="Select target language"
      className="grid grid-cols-2 rounded-2xl border-2 border-border/80 bg-secondary/80 p-1"
    >
      {LANGUAGES.map((lang) => {
        const isActive = optimisticLanguage === lang.value;
        return (
          <button
            key={lang.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={isPending}
            onClick={() => handleSelect(lang.value)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-extrabold transition-all",
              isActive
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span>{lang.label}</span>
            <span
              className={cn(
                "text-xs font-semibold",
                isActive ? "text-[#16A34A]" : "text-muted-foreground/75"
              )}
            >
              {lang.native}
            </span>
          </button>
        );
      })}
    </div>
  );
}
