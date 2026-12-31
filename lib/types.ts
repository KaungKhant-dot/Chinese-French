export type TargetLanguage = "chinese" | "french";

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
  answer: string;
  hint?: string;
  options?: string[];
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
 * Normalizes flexible flashcards JSONB shapes into a consistent Flashcard array.
 * Supports common keys such as question/prompt/front/word/phrase/chinese/french
 * and answer/correct_answer/back/translation/meaning/english + optional options/choices.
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

    const prompt =
      asNonEmptyString(item.question) ??
      asNonEmptyString(item.prompt) ??
      asNonEmptyString(item.front) ??
      asNonEmptyString(item.word_or_phrase) ??
      asNonEmptyString(item.word) ??
      asNonEmptyString(item.phrase) ??
      asNonEmptyString(item.chinese) ??
      asNonEmptyString(item.hanzi) ??
      asNonEmptyString(item.french) ??
      asNonEmptyString(item.target) ??
      asNonEmptyString(item.term);

    let answer =
      asNonEmptyString(item.answer) ??
      asNonEmptyString(item.correct_answer) ??
      asNonEmptyString(item.correctAnswer) ??
      asNonEmptyString(item.back) ??
      asNonEmptyString(item.translation) ??
      asNonEmptyString(item.meaning) ??
      asNonEmptyString(item.english) ??
      asNonEmptyString(item.native) ??
      asNonEmptyString(item.definition);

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

    const hint =
      asNonEmptyString(item.pinyin) ??
      asNonEmptyString(item.pronunciation) ??
      asNonEmptyString(item.romanization) ??
      asNonEmptyString(item.hint) ??
      asNonEmptyString(item.notes);

    const wordOrPhrase =
      asNonEmptyString(item.word_or_phrase) ??
      asNonEmptyString(item.word) ??
      asNonEmptyString(item.phrase) ??
      asNonEmptyString(item.chinese) ??
      asNonEmptyString(item.hanzi) ??
      asNonEmptyString(item.french) ??
      asNonEmptyString(item.front) ??
      prompt;

    const errorType =
      asNonEmptyString(item.error_type) ??
      asNonEmptyString(item.errorType) ??
      asNonEmptyString(item.category) ??
      asNonEmptyString(item.type) ??
      "vocabulary";

    cards.push({
      prompt,
      answer,
      hint,
      options: options && options.length > 0 ? options : undefined,
      wordOrPhrase,
      errorType,
    });
  }

  return cards;
}
