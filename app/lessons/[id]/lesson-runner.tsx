"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Lightbulb,
  Mic,
  Square,
  Trophy,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import {
  SlowTurtleIcon,
  StreakFlameIcon,
  XpBoltIcon,
} from "@/components/brand-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { YouTubeClip } from "@/components/youtube-clip";
import {
  completeLesson,
  logMistake,
  type CompleteLessonResult,
} from "@/lib/actions";
import { evaluateAnswer } from "@/lib/answer-matcher";
import {
  getBcp47Locale,
  getSpeechRecognitionConstructor,
  speakPhrase,
  stopSpeaking,
  type BrowserSpeechRecognition,
} from "@/lib/speech";
import type { Flashcard, TargetLanguage } from "@/lib/types";
import { getXpLevelInfo } from "@/lib/xp";
import { cn } from "@/lib/utils";

interface LessonRunnerProps {
  lessonId: number;
  language: TargetLanguage;
  level: string;
  title: string;
  youtubeVideoId: string | null;
  clipStartSec: number | null;
  clipEndSec: number | null;
  flashcards: Flashcard[];
}

type LessonPhase = "learn" | "quiz";
type StepStatus = "answering" | "correct" | "wrong" | "completing" | "completed";
type SpeakingMode = "idle" | "normal" | "slow";

export function LessonRunner({
  lessonId,
  language,
  level,
  title,
  youtubeVideoId,
  clipStartSec,
  clipEndSec,
  flashcards,
}: LessonRunnerProps) {
  // Phase 1: Teach / Lecture mode before starting the quiz
  const [phase, setPhase] = useState<LessonPhase>("learn");
  const [learnIndex, setLearnIndex] = useState(0);
  const [hasReviewedAll, setHasReviewedAll] = useState(flashcards.length <= 1);

  // Phase 2: Quiz state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [status, setStatus] = useState<StepStatus>("answering");
  const [gentleTip, setGentleTip] = useState<string | undefined>(undefined);
  const [correctCount, setCorrectCount] = useState(0);
  const [reward, setReward] = useState<CompleteLessonResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Audio playback & SpeechRecognition states
  const [speakingMode, setSpeakingMode] = useState<SpeakingMode>("idle");
  const [micAvailable, setMicAvailable] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micMessage, setMicMessage] = useState<{
    text: string;
    needsExternalBrowser?: boolean;
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const gotSpeechResultRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const continueBtnRef = useRef<HTMLButtonElement>(null);

  const currentCard = flashcards[currentIndex];
  const studyCard = flashcards[learnIndex];
  const hasOptions = Boolean(
    currentCard?.options && currentCard.options.length > 0
  );

  useEffect(() => {
    setMicAvailable(Boolean(getSpeechRecognitionConstructor()));

    return () => {
      stopSpeaking();
      recognitionRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (phase !== "quiz") return;

    if (status === "answering" && !hasOptions) {
      inputRef.current?.focus();
    } else if (status === "correct" || status === "wrong") {
      continueBtnRef.current?.focus();
    }
  }, [phase, status, currentIndex, hasOptions]);

  function stopMicListening() {
    if (recognitionRef.current) {
      const active = recognitionRef.current;
      recognitionRef.current = null;
      try {
        active.stop();
      } catch {
        active.abort();
      }
    }
    setIsListening(false);
  }

  function handleSpeakTarget(text: string, slow = false) {
    stopMicListening();
    const targetMode: SpeakingMode = slow ? "slow" : "normal";

    if (speakingMode === targetMode) {
      stopSpeaking();
      setSpeakingMode("idle");
      return;
    }

    speakPhrase(text, language, {
      slow,
      onStart: () => setSpeakingMode(targetMode),
      onEnd: () => setSpeakingMode("idle"),
    });
  }

  function handleToggleMic() {
    if (status !== "answering") return;

    if (isListening) {
      stopMicListening();
      return;
    }

    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) return;

    // Only stop our HTML5 <audio> player if currently playing
    if (speakingMode !== "idle") {
      stopSpeaking();
      setSpeakingMode("idle");
    }

    setMicMessage(null);
    gotSpeechResultRef.current = false;

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = getBcp47Locale(language);
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const cleaned = transcript
          .trim()
          .replace(/[。！？.!?，,]+$/g, "")
          .trim();
        if (cleaned) {
          gotSpeechResultRef.current = true;
          setUserAnswer(cleaned);
          setMicMessage(null);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        recognitionRef.current = null;

        if (
          event.error === "network" ||
          event.error === "service-not-allowed"
        ) {
          setMicMessage({
            text: "Voice recognition is blocked inside embedded preview browsers. Open this app in Chrome, Edge, or Safari to use your microphone.",
            needsExternalBrowser: true,
          });
        } else if (event.error === "not-allowed") {
          setMicMessage({
            text: "Microphone permission is blocked. Allow microphone access in your browser address bar.",
            needsExternalBrowser: true,
          });
        } else if (event.error === "audio-capture") {
          setMicMessage({
            text: "No microphone detected. Check that your mic is plugged in and unmuted.",
          });
        } else if (event.error === "no-speech") {
          setMicMessage({
            text: "Didn't hear anything — tap the mic and speak clearly right away.",
          });
        } else if (event.error !== "aborted") {
          setMicMessage({
            text: "Could not transcribe speech — try again or type your answer.",
          });
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        inputRef.current?.focus();
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setMicMessage({
        text: "Voice recognition could not start in this browser. Open in Chrome, Edge, or Safari.",
        needsExternalBrowser: true,
      });
    }
  }

  async function handleCopyAppLink() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleNextStudyCard() {
    stopSpeaking();
    setSpeakingMode("idle");
    if (learnIndex + 1 < flashcards.length) {
      const nextIdx = learnIndex + 1;
      setLearnIndex(nextIdx);
      if (nextIdx === flashcards.length - 1) {
        setHasReviewedAll(true);
      }
    }
  }

  function handlePrevStudyCard() {
    stopSpeaking();
    setSpeakingMode("idle");
    if (learnIndex > 0) {
      setLearnIndex((prev) => prev - 1);
    }
  }

  function handleStartQuiz() {
    stopSpeaking();
    setSpeakingMode("idle");
    setPhase("quiz");
  }

  function handleCheck() {
    if (status !== "answering" || !userAnswer.trim()) return;

    stopMicListening();
    setMicMessage(null);
    const trimmedAnswer = userAnswer.trim();
    const evaluation = evaluateAnswer(
      trimmedAnswer,
      currentCard,
      language,
      hasOptions
    );

    if (evaluation.isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setGentleTip(evaluation.gentleTip);
      setStatus("correct");
      return;
    }

    setGentleTip(undefined);
    setStatus("wrong");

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

    stopSpeaking();
    setSpeakingMode("idle");
    stopMicListening();
    setMicMessage(null);

    if (currentIndex + 1 < flashcards.length) {
      setCurrentIndex((prev) => prev + 1);
      setUserAnswer("");
      setGentleTip(undefined);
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
      const recheck = evaluateAnswer(
        userAnswer,
        currentCard,
        language,
        hasOptions
      );
      setStatus(recheck.isCorrect ? "correct" : "wrong");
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

  // ==========================================
  // SCREEN 3: COMPLETION & REWARD
  // ==========================================
  if (status === "completed" && reward) {
    const finalScore = Math.round((correctCount / flashcards.length) * 100);
    const levelInfo = getXpLevelInfo(reward.totalXp);

    return (
      <main className="flex flex-1 flex-col items-center justify-between p-6">
        <div className="flex w-full flex-1 flex-col items-center justify-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-b-4 border-[#16A34A] bg-[#22C55E] text-white shadow-sm">
            <Trophy className="h-10 w-10" />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
            Lesson Complete!
          </h1>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            {title} · {finalScore}% accuracy
          </p>

          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <Card className="flex flex-col items-center border-2 border-amber-200 bg-amber-50/40 p-4">
              <div className="flex items-center gap-1.5">
                <XpBoltIcon className="h-6 w-5" />
                <span className="text-xl font-extrabold tabular-nums text-[#E68A00]">
                  +{reward.xpEarned} XP
                </span>
              </div>
              <span className="mt-1 text-xs font-semibold text-muted-foreground">
                Total: {reward.totalXp} XP
              </span>
            </Card>

            <Card className="flex flex-col items-center border-2 border-orange-200 bg-orange-50/40 p-4">
              <div className="flex items-center gap-1.5">
                <StreakFlameIcon active className="h-6 w-5" />
                <span className="text-xl font-extrabold tabular-nums text-[#FF6200]">
                  {reward.currentStreak}
                </span>
              </div>
              <span className="mt-1 text-xs font-semibold text-muted-foreground">
                {reward.streakIncremented ? "Streak +1 today!" : "Day streak"}
              </span>
            </Card>
          </div>

          <Card className="mt-3 w-full border-2 p-4 text-left">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>
                Level {levelInfo.level} · {levelInfo.title}
              </span>
              <span className="tabular-nums text-[#E68A00]">
                {levelInfo.xpIntoLevel}/{levelInfo.xpForNextLevel} XP
              </span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-secondary p-0.5">
              <div
                className="h-full rounded-full bg-[#FFC800] transition-all"
                style={{ width: `${Math.max(8, levelInfo.progressPercent)}%` }}
              />
            </div>
          </Card>
        </div>

        <Button asChild size="lg" className="w-full">
          <Link href="/">Continue</Link>
        </Button>
      </main>
    );
  }

  // ==========================================
  // SCREEN 1: LEARN / LECTURE PHASE (VIDEO + STUDY CARDS + NATIVE AUDIO)
  // ==========================================
  if (phase === "learn") {
    const learnProgress = Math.round(
      ((learnIndex + 1) / flashcards.length) * 100
    );
    const isLastStudyCard = learnIndex === flashcards.length - 1;
    const pronunciationLabel =
      language === "chinese"
        ? studyCard.pinyin ?? studyCard.hint
        : studyCard.pronunciation ?? studyCard.hint;

    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-3 px-4 py-3.5">
          <Link
            href="/"
            aria-label="Exit lesson"
            onClick={() => stopSpeaking()}
            className="rounded-xl p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </Link>

          <Progress value={learnProgress} className="flex-1" />

          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#16A34A]">
            Learn {learnIndex + 1}/{flashcards.length}
          </span>
        </header>

        <main className="flex flex-1 flex-col justify-between gap-4 p-4 pt-1">
          <div className="flex flex-col gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {level} • {title}
              </span>
              <h1 className="mt-0.5 text-base font-extrabold text-foreground">
                Watch &amp; Study Before Quizzing
              </h1>
            </div>

            <YouTubeClip
              videoId={youtubeVideoId}
              startSec={clipStartSec}
              endSec={clipEndSec}
            />

            <Card className="flex flex-col gap-4 border-2 p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5 text-[#22C55E]" />
                  Phrase {learnIndex + 1} of {flashcards.length}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Tap audio to hear
                </span>
              </div>

              <div className="py-1 text-center">
                <p className="text-3xl font-extrabold tracking-tight text-foreground">
                  {studyCard.answer}
                </p>

                {pronunciationLabel && (
                  <p className="mt-1.5 text-base font-semibold text-[#16A34A]">
                    {pronunciationLabel}
                  </p>
                )}

                {/* Tactile Duolingo-style Normal + Slow native audio buttons */}
                <div className="mt-4 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSpeakTarget(studyCard.answer, false)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 px-4 py-2 text-xs font-extrabold transition-all active:translate-y-[2px] active:border-b-2",
                      speakingMode === "normal"
                        ? "border-[#0284C7] bg-[#0EA5E9] text-white"
                        : "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100/80"
                    )}
                  >
                    <Volume2
                      className={cn(
                        "h-4 w-4",
                        speakingMode === "normal" && "animate-pulse"
                      )}
                    />
                    <span>
                      {speakingMode === "normal" ? "Playing..." : "Listen"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSpeakTarget(studyCard.answer, true)}
                    title="Listen at slow beginner speed"
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3.5 py-2 text-xs font-extrabold transition-all active:translate-y-[2px] active:border-b-2",
                      speakingMode === "slow"
                        ? "border-[#0284C7] bg-[#0EA5E9] text-white"
                        : "border-border bg-card text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    )}
                  >
                    <SlowTurtleIcon
                      className={cn(
                        "h-4 w-4",
                        speakingMode === "slow" && "animate-pulse"
                      )}
                    />
                    <span>Slow</span>
                  </button>
                </div>

                <div className="my-4 border-t border-border/70" />

                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Meaning
                </p>
                <p className="mt-0.5 text-lg font-bold text-foreground">
                  {studyCard.prompt}
                </p>
              </div>

              {studyCard.tip && (
                <div className="flex items-start gap-2.5 rounded-xl bg-secondary/70 p-3 text-xs leading-relaxed text-muted-foreground">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <p>{studyCard.tip}</p>
                </div>
              )}
            </Card>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handlePrevStudyCard}
                disabled={learnIndex === 0}
                className="px-4"
                aria-label="Previous study card"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>

              {!isLastStudyCard ? (
                <Button
                  type="button"
                  size="lg"
                  variant={hasReviewedAll ? "outline" : "default"}
                  onClick={handleNextStudyCard}
                  className="flex-1"
                >
                  Next Card
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  onClick={handleStartQuiz}
                  className="flex-1"
                >
                  Start Quiz
                </Button>
              )}
            </div>

            {hasReviewedAll && !isLastStudyCard && (
              <Button
                type="button"
                size="lg"
                onClick={handleStartQuiz}
                className="w-full"
              >
                Start Quiz
              </Button>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: QUIZ PHASE (SMART MATCHING + DOCKED DUOLINGO VOICE MIC)
  // ==========================================
  const answeredSteps =
    currentIndex +
    (status === "correct" || status === "wrong" || status === "completing"
      ? 1
      : 0);
  const progressPercent = Math.round((answeredSteps / flashcards.length) * 100);
  const isFinalCard = currentIndex === flashcards.length - 1;
  const inputPlaceholder =
    language === "chinese"
      ? "Type Hanzi (你好) or Pinyin (ni hao)..."
      : "Type in French (accents optional)...";

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center gap-3 px-4 py-4">
        <Link
          href="/"
          aria-label="Exit lesson"
          onClick={() => {
            stopSpeaking();
            stopMicListening();
          }}
          className="rounded-xl p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </Link>

        <Progress value={progressPercent} className="flex-1" />

        <button
          type="button"
          onClick={() => {
            stopMicListening();
            setPhase("learn");
          }}
          className="rounded-xl bg-secondary px-2.5 py-1 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          Study
        </button>

        <span className="min-w-[2.5rem] text-right text-xs font-bold tabular-nums text-muted-foreground">
          {currentIndex + 1}/{flashcards.length}
        </span>
      </header>

      <form
        onSubmit={handleFormSubmit}
        className="flex flex-1 flex-col justify-between gap-6 p-4 pt-2"
      >
        <div className="flex flex-col gap-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {level} • {title}
            </span>
            <p className="mt-1 text-sm font-medium text-muted-foreground">
              {hasOptions
                ? "Select the correct translation"
                : `Translate into ${language === "chinese" ? "Chinese" : "French"}`}
            </p>
          </div>

          <Card className="flex min-h-[8.5rem] flex-col items-center justify-center border-2 p-6 text-center">
            <p className="text-2xl font-extrabold tracking-tight text-foreground">
              {currentCard.prompt}
            </p>
          </Card>

          {hasOptions ? (
            <div className="flex flex-col gap-2.5">
              {currentCard.options!.map((option, optIdx) => {
                const isSelected = userAnswer === option;
                const isOptionCorrect = evaluateAnswer(
                  option,
                  currentCard,
                  language,
                  true
                ).isCorrect;

                return (
                  <button
                    key={`${optIdx}-${option}`}
                    type="button"
                    disabled={status !== "answering"}
                    onClick={() => setUserAnswer(option)}
                    className={cn(
                      "w-full rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-base font-semibold transition-all",
                      status === "answering" &&
                        (isSelected
                          ? "border-[#22C55E] bg-emerald-50/70 text-foreground"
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
            <div className="flex flex-col gap-2.5">
              <div className="relative">
                <Input
                  ref={inputRef}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={status !== "answering"}
                  placeholder={
                    isListening
                      ? `Listening in ${language === "chinese" ? "Chinese" : "French"}...`
                      : inputPlaceholder
                  }
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className={cn(
                    "h-14 rounded-2xl border-2 text-base font-medium",
                    micAvailable && "pr-14",
                    isListening &&
                      "border-[#0EA5E9] bg-sky-50/30 ring-2 ring-[#0EA5E9]/20"
                  )}
                />

                {micAvailable && status === "answering" && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={
                      isListening
                        ? "Stop voice input"
                        : `Speak in ${language === "chinese" ? "Chinese" : "French"}`
                    }
                    title={
                      isListening
                        ? "Tap to stop listening"
                        : `Speak in ${language === "chinese" ? "Chinese" : "French"}`
                    }
                    className={cn(
                      "absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl transition-all",
                      isListening
                        ? "animate-pulse bg-[#EF4444] text-white shadow-sm"
                        : "bg-sky-50 text-[#0284C7] hover:bg-sky-100"
                    )}
                  >
                    {isListening ? (
                      <Square className="h-4 w-4 fill-current" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </button>
                )}
              </div>

              {isListening && (
                <p className="flex items-center gap-2 px-1 text-xs font-semibold text-[#0284C7]">
                  <span className="h-2 w-2 animate-ping rounded-full bg-[#0EA5E9]" />
                  Speak now in {language === "chinese" ? "Mandarin" : "French"}{" "}
                  — tap stop when finished
                </p>
              )}

              {micMessage && (
                <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-950">
                  <p className="leading-relaxed">{micMessage.text}</p>
                  {micMessage.needsExternalBrowser && (
                    <button
                      type="button"
                      onClick={() => void handleCopyAppLink()}
                      className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-card px-2.5 py-1.5 font-bold text-amber-900 shadow-sm transition-colors hover:bg-amber-100/60"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                          <span>Link copied! Paste in Chrome / Edge</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy link for Chrome / Edge</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {status === "correct" && (
            <div
              role="status"
              className="flex items-start justify-between gap-2.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                <div className="text-sm">
                  <p className="font-extrabold text-emerald-800">Correct!</p>
                  {gentleTip && (
                    <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                      {gentleTip}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSpeakTarget(currentCard.answer, false)}
                aria-label="Listen to pronunciation"
                className="rounded-xl bg-emerald-100/80 p-2 text-emerald-800 transition-colors hover:bg-emerald-200/70"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          )}

          {status === "wrong" && (
            <div
              role="alert"
              className="flex items-start justify-between gap-2.5 rounded-2xl border-2 border-red-200 bg-red-50 p-3.5 text-red-700"
            >
              <div className="flex items-start gap-2.5">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div className="text-sm">
                  <p className="font-extrabold text-red-700">Incorrect</p>
                  <p className="mt-0.5 text-red-600">
                    Correct answer:{" "}
                    <span className="font-extrabold text-red-700">
                      {currentCard.answer}
                      {currentCard.pinyin ? ` (${currentCard.pinyin})` : ""}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSpeakTarget(currentCard.answer, false)}
                aria-label="Listen to correct pronunciation"
                className="rounded-xl bg-red-100/80 p-2 text-red-700 transition-colors hover:bg-red-200/70"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          )}

          {errorMsg && (
            <p className="text-center text-xs font-semibold text-red-600">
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
