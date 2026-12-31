"use client";

import { useOptimistic, useTransition } from "react";
import { setTargetLanguage } from "@/lib/actions";
import type { TargetLanguage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface LanguageToggleProps {
  currentLanguage: TargetLanguage;
}

const LANGUAGES: { value: TargetLanguage; label: string }[] = [
  { value: "chinese", label: "Chinese" },
  { value: "french", label: "French" },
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
      className="grid grid-cols-2 rounded-xl bg-secondary p-1"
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
              "rounded-lg py-2 text-sm font-semibold transition-all",
              isActive
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}
