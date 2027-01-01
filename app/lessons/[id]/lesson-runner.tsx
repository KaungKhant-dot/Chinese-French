"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Lightbulb,
  Mic,
  MicOff,
  Sparkles,
  Trophy,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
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
  isSpeechSynthesisSupported,
  speakPhrase,
  stopSpeaking,
  type BrowserSpeechRecognition,
} from "@/lib/speech";
import type { Flashcard, TargetLanguage } from "@/lib/types";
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

  // Browser Web Speech API states (TTS + SpeechRecognition)
  const [ttsAvailable, setTtsAvailable] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [micAvailable, setMicAvailable] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micHint, setMicHint] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const continueBtnRef = useRef<HTMLButtonElement>(null);

  const currentCard = flashcards[currentIndex];
  const studyCard = flashcards[learnIndex];
  const hasOptions = Boolean(
    currentCard?.options && currentCard.options.length > 0
  );

  useEffect(() => {
    setTtsAvailable(isSpeechSynthesisSupported());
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
      try {
        recognitionRef.current.stop();
      } catch {
        recognitionRef.current.abort();
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }

  function handleSpeakTarget(text: string) {
    stopMicListening();
    speakPhrase(text, language, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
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

    stopSpeaking();
    setMicHint(null);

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
          .replace(/[。！？.!?]+$/g, "")
          .trim();
        if (cleaned) {
          setUserAnswer(cleaned);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed") {
          setMicHint("Microphone permission was blocked by the browser.");
        } else if (event.error !== "aborted" && event.error !== "no-speech") {
          setMicHint("Could not catch that—try speaking again or typing.");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }

  function handleNextStudyCard() {
    stopSpeaking();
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
    if (learnIndex > 0) {
      setLearnIndex((prev) => prev - 1);
    }
  }

  function handleStartQuiz() {
    stopSpeaking();
    setPhase("quiz");
  }

  function handleCheck() {
    if (status !== "answering" || !userAnswer.trim()) return;

    stopMicListening();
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
    stopMicListening();
    setMicHint(null);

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

  // ==========================================
  // SCREEN 1: LEARN / LECTURE PHASE (VIDEO + STUDY CARDS + TTS)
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
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </Link>

          <Progress value={learnProgress} className="flex-1" />

          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Learn {learnIndex + 1}/{flashcards.length}
          </span>
        </header>

        <main className="flex flex-1 flex-col justify-between gap-4 p-4 pt-1">
          <div className="flex flex-col gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {level} • {title}
              </span>
              <h1 className="mt-0.5 text-base font-bold text-foreground">
                Watch &amp; Study Before Quizzing
              </h1>
            </div>

            <YouTubeClip
              videoId={youtubeVideoId}
              startSec={clipStartSec}
              endSec={clipEndSec}
            />

            <Card className="flex flex-col gap-4 p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5 text-primary" />
                  Phrase {learnIndex + 1} of {flashcards.length}
                </span>

                {ttsAvailable && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSpeakTarget(studyCard.answer)}
                    className={cn(
                      "gap-1.5 rounded-full px-3",
                      isSpeaking && "bg-emerald-100 text-emerald-800"
                    )}
                  >
                    <Volume2
                      className={cn(
                        "h-4 w-4 text-primary",
                        isSpeaking && "animate-pulse"
                      )}
                    />
                    <span>{isSpeaking ? "Playing..." : "Listen"}</span>
                  </Button>
                )}
              </div>

              <div className="py-1 text-center">
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {studyCard.answer}
                </p>

                {pronunciationLabel && (
                  <p className="mt-1.5 text-base font-medium text-primary">
                    {pronunciationLabel}
                  </p>
                )}

                <div className="my-3.5 border-t border-border/70" />

                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Meaning
                </p>
                <p className="mt-0.5 text-lg font-semibold text-foreground">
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
                  variant={hasReviewedAll ? "secondary" : "default"}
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
  // SCREEN 2: QUIZ PHASE (SMART MATCHING + MIC SPEAK BUTTON)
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
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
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
          className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          Study
        </button>

        <span className="min-w-[2.5rem] text-right text-xs font-semibold text-muted-foreground">
          {currentIndex + 1}/{flashcards.length}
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
                ? "Select the correct translation"
                : `Translate into ${language === "chinese" ? "Chinese" : "French"}`}
            </p>
          </div>

          <Card className="flex min-h-[8.5rem] flex-col items-center justify-center p-6 text-center">
            <p className="text-2xl font-bold tracking-tight text-foreground">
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
            <div className="flex flex-col gap-2.5">
              <Input
                ref={inputRef}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={status !== "answering"}
                placeholder={inputPlaceholder}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />

              {micAvailable && status === "answering" && (
                <div className="flex flex-col items-center gap-1.5">
                  <Button
                    type="button"
                    variant={isListening ? "destructive" : "outline"}
                    size="sm"
                    onClick={handleToggleMic}
                    className="w-full gap-2 rounded-xl"
                  >
                    {isListening ? (
                      <>
                        <MicOff className="h-4 w-4 animate-pulse" />
                        <span>Listening... Tap to stop</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 text-primary" />
                        <span>
                          Speak in{" "}
                          {language === "chinese" ? "Chinese" : "French"}
                        </span>
                      </>
                    )}
                  </Button>

                  {micHint && (
                    <p className="text-xs text-muted-foreground">{micHint}</p>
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
              className="flex items-start justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div className="text-sm">
                  <p className="font-semibold text-emerald-800">Correct!</p>
                  {gentleTip && (
                    <p className="mt-0.5 text-xs font-medium text-emerald-700">
                      {gentleTip}
                    </p>
                  )}
                </div>
              </div>

              {ttsAvailable && (
                <button
                  type="button"
                  onClick={() => handleSpeakTarget(currentCard.answer)}
                  aria-label="Listen to pronunciation"
                  className="rounded-full p-1.5 text-emerald-700 transition-colors hover:bg-emerald-100"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {status === "wrong" && (
            <div
              role="alert"
              className="flex items-start justify-between gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-red-700"
            >
              <div className="flex items-start gap-2.5">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div className="text-sm">
                  <p className="font-semibold text-red-700">Incorrect</p>
                  <p className="mt-0.5 text-red-600">
                    Correct answer:{" "}
                    <span className="font-bold text-red-700">
                      {currentCard.answer}
                      {currentCard.pinyin ? ` (${currentCard.pinyin})` : ""}
                    </span>
                  </p>
                </div>
              </div>

              {ttsAvailable && (
                <button
                  type="button"
                  onClick={() => handleSpeakTarget(currentCard.answer)}
                  aria-label="Listen to correct pronunciation"
                  className="rounded-full p-1.5 text-red-700 transition-colors hover:bg-red-100"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              )}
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
