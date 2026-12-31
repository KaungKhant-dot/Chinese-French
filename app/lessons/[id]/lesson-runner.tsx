"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Flame,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  completeLesson,
  logMistake,
  type CompleteLessonResult,
} from "@/lib/actions";
import type { Flashcard, TargetLanguage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface LessonRunnerProps {
  lessonId: number;
  language: TargetLanguage;
  level: string;
  title: string;
  flashcards: Flashcard[];
}

type StepStatus = "answering" | "correct" | "wrong" | "completing" | "completed";

function normalizeForComparison(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(
      /^[\s.,!?;:'"“”‘’¡¿。！？，、]+|[\s.,!?;:'"“”‘’¡¿。！？，、]+$/g,
      ""
    )
    .replace(/\s+/g, " ");
}

function isAnswerMatch(
  userInput: string,
  correctAnswer: string,
  isMultipleChoice: boolean
): boolean {
  const cleanUser = normalizeForComparison(userInput);
  const cleanExpected = normalizeForComparison(correctAnswer);

  if (!cleanUser) return false;
  if (cleanUser === cleanExpected) return true;
  if (isMultipleChoice) return false;

  // Allow matching without parenthetical glosses, e.g. "Hello (formal)" -> "hello"
  const withoutParens = normalizeForComparison(
    correctAnswer.replace(/\([^)]*\)/g, "")
  );
  if (withoutParens && cleanUser === withoutParens) {
    return true;
  }

  // Allow slash-separated acceptable translations, e.g. "Hi / Hello"
  if (correctAnswer.includes("/")) {
    const variants = correctAnswer
      .split("/")
      .map((part) => normalizeForComparison(part))
      .filter(Boolean);
    if (variants.includes(cleanUser)) {
      return true;
    }
  }

  return false;
}

export function LessonRunner({
  lessonId,
  language,
  level,
  title,
  flashcards,
}: LessonRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [status, setStatus] = useState<StepStatus>("answering");
  const [correctCount, setCorrectCount] = useState(0);
  const [reward, setReward] = useState<CompleteLessonResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const continueBtnRef = useRef<HTMLButtonElement>(null);

  const currentCard = flashcards[currentIndex];
  const hasOptions = Boolean(
    currentCard?.options && currentCard.options.length > 0
  );

  useEffect(() => {
    if (status === "answering" && !hasOptions) {
      inputRef.current?.focus();
    } else if (status === "correct" || status === "wrong") {
      continueBtnRef.current?.focus();
    }
  }, [status, currentIndex, hasOptions]);

  function handleCheck() {
    if (status !== "answering" || !userAnswer.trim()) return;

    const trimmedAnswer = userAnswer.trim();
    const matched = isAnswerMatch(trimmedAnswer, currentCard.answer, hasOptions);

    if (matched) {
      setCorrectCount((prev) => prev + 1);
      setStatus("correct");
      return;
    }

    setStatus("wrong");

    // Log the mistake asynchronously to the PostgreSQL `mistakes` table
    void logMistake({
      language,
      wordOrPhrase: currentCard.wordOrPhrase,
      errorType: currentCard.errorType,
      userAnswer: trimmedAnswer,
      correctAnswer: currentCard.answer,
    }).catch((err) => {
      console.error("Failed to log mistake:", err);
    });
  }

  async function handleContinue() {
    if (status !== "correct" && status !== "wrong") return;

    if (currentIndex + 1 < flashcards.length) {
      setCurrentIndex((prev) => prev + 1);
      setUserAnswer("");
      setStatus("answering");
      return;
    }

    setStatus("completing");
    setErrorMsg(null);

    const finalScore = Math.round((correctCount / flashcards.length) * 100);

    try {
      const result = await completeLesson(lessonId, finalScore);
      setReward(result);
      setStatus("completed");
    } catch (err) {
      console.error("Failed to complete lesson:", err);
      setErrorMsg("Could not save lesson progress. Please try again.");
      setStatus(
        isAnswerMatch(userAnswer, currentCard.answer, hasOptions)
          ? "correct"
          : "wrong"
      );
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "answering") {
      handleCheck();
    } else if (status === "correct" || status === "wrong") {
      void handleContinue();
    }
  }

  if (status === "completed" && reward) {
    const finalScore = Math.round((correctCount / flashcards.length) * 100);

    return (
      <main className="flex flex-1 flex-col items-center justify-between p-6">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-primary">
            <Trophy className="h-10 w-10" />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight">
            Lesson Complete!
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{title}</p>

          <div className="mt-7 grid w-full grid-cols-2 gap-3">
            <Card className="flex flex-col items-center p-4">
              <div className="flex items-center gap-1.5 text-amber-600">
                <Sparkles className="h-5 w-5 fill-amber-400 text-amber-500" />
                <span className="text-xl font-extrabold">
                  +{reward.xpEarned} XP
                </span>
              </div>
              <span className="mt-1 text-xs text-muted-foreground">
                Total: {reward.totalXp} XP
              </span>
            </Card>

            <Card className="flex flex-col items-center p-4">
              <div className="flex items-center gap-1.5 text-orange-600">
                <Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
                <span className="text-xl font-extrabold">
                  {reward.currentStreak}
                </span>
              </div>
              <span className="mt-1 text-xs text-muted-foreground">
                {reward.streakIncremented ? "Streak +1 today!" : "Day streak"}
              </span>
            </Card>
          </div>

          <p className="mt-5 text-sm font-medium text-muted-foreground">
            Accuracy: {finalScore}% ({correctCount} / {flashcards.length})
          </p>
        </div>

        <Button asChild size="lg" className="w-full">
          <Link href="/">Back to Home</Link>
        </Button>
      </main>
    );
  }

  const answeredSteps =
    currentIndex +
    (status === "correct" || status === "wrong" || status === "completing"
      ? 1
      : 0);
  const progressPercent = Math.round((answeredSteps / flashcards.length) * 100);
  const isFinalCard = currentIndex === flashcards.length - 1;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 px-4 py-4">
        <Link
          href="/"
          aria-label="Exit lesson"
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </Link>

        <Progress value={progressPercent} className="flex-1" />

        <span className="min-w-[3rem] text-right text-xs font-semibold text-muted-foreground">
          {currentIndex + 1} / {flashcards.length}
        </span>
      </header>

      <form
        onSubmit={handleFormSubmit}
        className="flex flex-1 flex-col justify-between gap-6 p-4 pt-2"
      >
        <div className="flex flex-col gap-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {level} • {title}
            </span>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasOptions
                ? "Select the correct answer"
                : "Type the translation"}
            </p>
          </div>

          <Card className="flex min-h-[9rem] flex-col items-center justify-center p-6 text-center">
            <p className="text-2xl font-bold tracking-tight text-foreground">
              {currentCard.prompt}
            </p>
            {currentCard.hint && (
              <p className="mt-2 text-sm text-muted-foreground">
                {currentCard.hint}
              </p>
            )}
          </Card>

          {hasOptions ? (
            <div className="flex flex-col gap-2.5">
              {currentCard.options!.map((option, optIdx) => {
                const isSelected = userAnswer === option;
                const isOptionCorrect =
                  normalizeForComparison(option) ===
                  normalizeForComparison(currentCard.answer);

                return (
                  <button
                    key={`${optIdx}-${option}`}
                    type="button"
                    disabled={status !== "answering"}
                    onClick={() => setUserAnswer(option)}
                    className={cn(
                      "w-full rounded-xl border-2 px-4 py-3.5 text-left text-base font-medium transition-all",
                      status === "answering" &&
                        (isSelected
                          ? "border-primary bg-emerald-50/70 text-foreground"
                          : "border-border bg-card hover:bg-secondary/60"),
                      status !== "answering" &&
                        isSelected &&
                        status === "correct" &&
                        "border-emerald-500 bg-emerald-50 text-emerald-900",
                      status !== "answering" &&
                        isSelected &&
                        status === "wrong" &&
                        "border-red-500 bg-red-50 text-red-900",
                      status !== "answering" &&
                        !isSelected &&
                        status === "wrong" &&
                        isOptionCorrect &&
                        "border-red-300 bg-red-50/40 text-red-800",
                      status !== "answering" &&
                        !isSelected &&
                        !(status === "wrong" && isOptionCorrect) &&
                        "border-border bg-card opacity-60"
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          ) : (
            <Input
              ref={inputRef}
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              disabled={status !== "answering"}
              placeholder="Type your answer..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
          )}
        </div>

        <div className="flex flex-col gap-3">
          {status === "correct" && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-800"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <span className="text-sm font-semibold">Correct!</span>
            </div>
          )}

          {status === "wrong" && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-red-700"
            >
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div className="text-sm">
                <p className="font-semibold text-red-700">Incorrect</p>
                <p className="mt-0.5 text-red-600">
                  Correct answer:{" "}
                  <span className="font-bold text-red-700">
                    {currentCard.answer}
                  </span>
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="text-center text-xs font-medium text-red-600">
              {errorMsg}
            </p>
          )}

          {status === "answering" ? (
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!userAnswer.trim()}
            >
              Check
            </Button>
          ) : (
            <Button
              ref={continueBtnRef}
              type="submit"
              size="lg"
              variant={status === "wrong" ? "destructive" : "default"}
              className="w-full"
              disabled={status === "completing"}
            >
              {status === "completing"
                ? "Saving..."
                : isFinalCard
                  ? "Finish Lesson"
                  : "Continue"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
