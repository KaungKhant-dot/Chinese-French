"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { setTargetLanguage } from "@/lib/actions";
import {
  LANGUAGE_REGISTRY,
  UPCOMING_LANGUAGES,
  type MotherLanguage,
  type TargetLanguage,
} from "@/lib/languages";
import { cn } from "@/lib/utils";

interface LanguageToggleProps {
  currentLanguage: TargetLanguage;
  motherLanguage?: MotherLanguage;
}

const ACTIVE_COURSES = Object.values(LANGUAGE_REGISTRY);

export function LanguageToggle({
  currentLanguage,
  motherLanguage = "both",
}: LanguageToggleProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticLanguage, setOptimisticLanguage] =
    useOptimistic(currentLanguage);
  const [showUpcoming, setShowUpcoming] = useState(false);

  function handleSelect(next: TargetLanguage) {
    if (next === optimisticLanguage) return;

    startTransition(async () => {
      setOptimisticLanguage(next);
      await setTargetLanguage(next);
    });
  }

  const showBurmese = motherLanguage === "my" || motherLanguage === "both";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Select target language"
          className="grid flex-1 grid-cols-2 rounded-2xl border-2 border-border/80 bg-secondary/80 p-1"
        >
          {ACTIVE_COURSES.map((course) => {
            const isActive = optimisticLanguage === course.code;
            return (
              <button
                key={course.code}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={isPending}
                onClick={() => handleSelect(course.code)}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-extrabold leading-relaxed transition-all",
                  isActive
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span>
                  {motherLanguage === "my" ? course.labelMy : course.labelEn}
                </span>
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isActive ? "text-[#16A34A]" : "text-muted-foreground/75"
                  )}
                >
                  {course.nativeName}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowUpcoming((prev) => !prev)}
          title="Upcoming language courses"
          aria-expanded={showUpcoming}
          className={cn(
            "flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-2xl border-2 transition-colors",
            showUpcoming
              ? "border-[#22C55E] bg-emerald-50 text-[#16A34A]"
              : "border-border/80 bg-card text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
          )}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>

      {showUpcoming && (
        <div className="rounded-2xl border border-border bg-secondary/40 p-3 text-xs">
          <p className="font-bold text-foreground">
            {showBurmese
              ? "Coming Soon · မကြာမီ ထပ်တိုးမည့် ဘာသာစကားများ"
              : "Coming Soon Courses"}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {UPCOMING_LANGUAGES.map((lang) => (
              <span
                key={lang.code}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-1 font-semibold leading-relaxed text-muted-foreground"
              >
                <span>{showBurmese ? lang.labelMy : lang.labelEn}</span>
                <span className="text-[11px] opacity-75">{lang.nativeName}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
