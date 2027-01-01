import type { TargetLanguage } from "@/lib/languages";

export type { TargetLanguage };

export interface User {
  id: string;
  name: string;
  email: string;
  target_language: TargetLanguage;
  current_streak: number;
  total_xp: number;
  last_active_date: string | null;
}

export interface Flashcard {
  prompt: string;
  promptMy?: string;
  answer: string;
  pinyin?: string;
  pronunciation?: string;
  hint?: string;
  tip?: string;
  tipMy?: string;
  options?: string[];
  acceptedAnswers?: string[];
  wordOrPhrase: string;
  errorType: string;
}

export interface LessonRow {
  id: number;
  language: TargetLanguage;
  level: string;
  order_index: number;
  title: string;
  youtube_video_id: string | null;
  clip_start_sec: number | null;
  clip_end_sec: number | null;
  flashcards: unknown;
}

export interface LessonListItem {
  id: number;
  language: TargetLanguage;
  level: string;
  order_index: number;
  title: string;
  cardCount: number;
  completedScore: number | null;
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  return undefined;
}

/**
 * Normalizes flexible flashcards JSONB shapes into a consistent Flashcard array
 * supporting English (`prompt`, `tip`) and Burmese (`prompt_my`, `tip_my`) mother languages.
 */
export function normalizeFlashcards(raw: unknown): Flashcard[] {
  let parsed: unknown = raw;

  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const cards: Flashcard[] = [];

  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;

    const rawOptions = Array.isArray(item.options)
      ? item.options
      : Array.isArray(item.choices)
        ? item.choices
        : undefined;

    const options = rawOptions
      ?.map((opt) => String(opt).trim())
      .filter((opt) => opt.length > 0);

    const rawAccepted = Array.isArray(item.accepted_answers)
      ? item.accepted_answers
      : Array.isArray(item.acceptedAnswers)
        ? item.acceptedAnswers
        : undefined;

    const acceptedAnswers = rawAccepted
      ?.map((ans) => String(ans).trim())
      .filter((ans) => ans.length > 0);

    const prompt =
      asNonEmptyString(item.question) ??
      asNonEmptyString(item.prompt) ??
      asNonEmptyString(item.english) ??
      asNonEmptyString(item.meaning) ??
      asNonEmptyString(item.front) ??
      asNonEmptyString(item.word_or_phrase) ??
      asNonEmptyString(item.word) ??
      asNonEmptyString(item.phrase);

    let answer =
      asNonEmptyString(item.answer) ??
      asNonEmptyString(item.target) ??
      asNonEmptyString(item.correct_answer) ??
      asNonEmptyString(item.correctAnswer) ??
      asNonEmptyString(item.chinese) ??
      asNonEmptyString(item.hanzi) ??
      asNonEmptyString(item.french) ??
      asNonEmptyString(item.back) ??
      asNonEmptyString(item.translation);

    const correctIndex =
      typeof item.correctIndex === "number"
        ? item.correctIndex
        : typeof item.correct_index === "number"
          ? item.correct_index
          : undefined;

    if (!answer && correctIndex !== undefined && options?.[correctIndex]) {
      answer = options[correctIndex];
    }

    if (!prompt || !answer) continue;

    const promptMy =
      asNonEmptyString(item.prompt_my) ??
      asNonEmptyString(item.burmese) ??
      asNonEmptyString(item.meaning_my);

    const pinyin = asNonEmptyString(item.pinyin);
    const pronunciation =
      asNonEmptyString(item.pronunciation) ??
      asNonEmptyString(item.romanization);

    const hint =
      pinyin ??
      pronunciation ??
      asNonEmptyString(item.hint) ??
      asNonEmptyString(item.notes);

    const tip =
      asNonEmptyString(item.tip) ??
      asNonEmptyString(item.explanation) ??
      asNonEmptyString(item.usage_tip);

    const tipMy =
      asNonEmptyString(item.tip_my) ??
      asNonEmptyString(item.explanation_my);

    const wordOrPhrase =
      asNonEmptyString(item.word_or_phrase) ??
      asNonEmptyString(item.target) ??
      asNonEmptyString(item.chinese) ??
      asNonEmptyString(item.hanzi) ??
      asNonEmptyString(item.french) ??
      answer;

    const errorType =
      asNonEmptyString(item.error_type) ??
      asNonEmptyString(item.errorType) ??
      asNonEmptyString(item.category) ??
      asNonEmptyString(item.type) ??
      "vocabulary";

    cards.push({
      prompt,
      promptMy,
      answer,
      pinyin,
      pronunciation,
      hint,
      tip,
      tipMy,
      options: options && options.length > 0 ? options : undefined,
      acceptedAnswers:
        acceptedAnswers && acceptedAnswers.length > 0
          ? acceptedAnswers
          : undefined,
      wordOrPhrase,
      errorType,
    });
  }

  return cards;
}
