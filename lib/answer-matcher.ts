import { getLanguageConfig, type TargetLanguage } from "@/lib/languages";
import type { Flashcard } from "@/lib/types";

export interface AnswerEvaluation {
  isCorrect: boolean;
  gentleTip?: string;
}

const PUNCTUATION_RE = /[.,!?;:"“”¡¿。！？，、·()（）[\]{}]/g;

function collapseSpaces(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function removeSpaces(value: string): string {
  return value.replace(/\s+/g, "");
}

function cleanGeneralText(value: string): string {
  return collapseSpaces(
    value
      .trim()
      .toLowerCase()
      .replace(/[’‘ʼ]/g, "'")
      .replace(/-/g, " ")
      .replace(PUNCTUATION_RE, "")
  );
}

function toPlainPinyinVariants(value: string): { uForm: string; vForm: string } {
  const cleaned = cleanGeneralText(value).replace(/'/g, "");

  const withV = cleaned
    .replace(/[üǖǘǚǜ]/g, "v")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const withU = cleaned
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return {
    uForm: collapseSpaces(withU),
    vForm: collapseSpaces(withV),
  };
}

function normalizeTonedPinyin(value: string): string {
  return collapseSpaces(cleanGeneralText(value).replace(/'/g, "").normalize("NFC"));
}

function normalizeLatinWithAccents(value: string): string {
  return cleanGeneralText(value).normalize("NFC");
}

function stripLatinDiacritics(value: string): string {
  return normalizeLatinWithAccents(value)
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function evaluatePinyinCjkAnswer(
  userInput: string,
  card: Flashcard
): AnswerEvaluation {
  const cleanUser = cleanGeneralText(userInput);
  if (!cleanUser) return { isCorrect: false };

  const cleanHanzi = cleanGeneralText(card.answer);

  if (removeSpaces(cleanUser) === removeSpaces(cleanHanzi)) {
    return {
      isCorrect: true,
      gentleTip: card.pinyin ? `Pinyin: ${card.pinyin}` : undefined,
    };
  }

  if (card.pinyin) {
    const userToned = normalizeTonedPinyin(userInput);
    const expectedToned = normalizeTonedPinyin(card.pinyin);

    if (
      userToned === expectedToned ||
      removeSpaces(userToned) === removeSpaces(expectedToned)
    ) {
      return {
        isCorrect: true,
        gentleTip: `Characters: ${card.answer} (${card.pinyin})`,
      };
    }

    const userPlain = toPlainPinyinVariants(userInput);
    const expectedPlain = toPlainPinyinVariants(card.pinyin);

    const plainMatched =
      userPlain.uForm === expectedPlain.uForm ||
      removeSpaces(userPlain.uForm) === removeSpaces(expectedPlain.uForm) ||
      userPlain.uForm === expectedPlain.vForm ||
      removeSpaces(userPlain.uForm) === removeSpaces(expectedPlain.vForm);

    if (plainMatched) {
      return {
        isCorrect: true,
        gentleTip: `Characters & tones: ${card.answer} (${card.pinyin})`,
      };
    }
  }

  if (card.acceptedAnswers) {
    for (const alt of card.acceptedAnswers) {
      if (removeSpaces(cleanUser) === removeSpaces(cleanGeneralText(alt))) {
        return {
          isCorrect: true,
          gentleTip: card.pinyin
            ? `Characters & tones: ${card.answer} (${card.pinyin})`
            : `Characters: ${card.answer}`,
        };
      }
    }
  }

  return { isCorrect: false };
}

function evaluateLatinDiacriticsAnswer(
  userInput: string,
  card: Flashcard
): AnswerEvaluation {
  const userAccented = normalizeLatinWithAccents(userInput);
  if (!userAccented) return { isCorrect: false };

  const expectedAccented = normalizeLatinWithAccents(card.answer);

  if (userAccented === expectedAccented) {
    return { isCorrect: true };
  }

  const userPlain = stripLatinDiacritics(userInput);
  const expectedPlain = stripLatinDiacritics(card.answer);

  if (
    userPlain === expectedPlain ||
    userPlain.replace(/'/g, "") === expectedPlain.replace(/'/g, "")
  ) {
    return {
      isCorrect: true,
      gentleTip: `Proper accented spelling: ${card.answer}`,
    };
  }

  if (card.acceptedAnswers) {
    for (const alt of card.acceptedAnswers) {
      const altAccented = normalizeLatinWithAccents(alt);
      if (userAccented === altAccented) {
        return { isCorrect: true };
      }

      const altPlain = stripLatinDiacritics(alt);
      if (
        userPlain === altPlain ||
        userPlain.replace(/'/g, "") === altPlain.replace(/'/g, "")
      ) {
        const displaySpelling = /[a-zA-ZÀ-ÿ]/.test(alt) ? alt : card.answer;
        return {
          isCorrect: true,
          gentleTip: `Proper accented spelling: ${displaySpelling}`,
        };
      }
    }
  }

  return { isCorrect: false };
}

export function evaluateAnswer(
  userInput: string,
  card: Flashcard,
  language: TargetLanguage,
  isMultipleChoice: boolean
): AnswerEvaluation {
  if (!userInput.trim()) {
    return { isCorrect: false };
  }

  if (isMultipleChoice) {
    return {
      isCorrect:
        cleanGeneralText(userInput) === cleanGeneralText(card.answer),
    };
  }

  const config = getLanguageConfig(language);

  if (config.matcherStrategy === "pinyin-cjk") {
    return evaluatePinyinCjkAnswer(userInput, card);
  }

  return evaluateLatinDiacriticsAnswer(userInput, card);
}

/**
 * Generates deterministic Duolingo-style Word/Character Bank tiles for a quiz card,
 * blending the answer tokens with 3 distractor tokens drawn from sibling cards in the lesson.
 */
export function buildWordBankTiles(
  card: Flashcard,
  allCards: Flashcard[],
  language: TargetLanguage,
  cardSeed: number
): string[] {
  const config = getLanguageConfig(language);

  const tokenize = (phrase: string): string[] => {
    const cleaned = phrase
      .trim()
      .replace(/[.,!?;:"“”¡¿。！？，、()（）]/g, "")
      .trim();

    if (config.tileStrategy === "char") {
      return Array.from(cleaned).filter((ch) => ch.trim().length > 0);
    }

    return cleaned.split(/\s+/).filter(Boolean);
  };

  const targetTokens = tokenize(card.answer);
  const distractorPool: string[] = [];

  for (const sibling of allCards) {
    if (sibling.answer === card.answer) continue;
    for (const tok of tokenize(sibling.answer)) {
      if (!targetTokens.includes(tok) && !distractorPool.includes(tok)) {
        distractorPool.push(tok);
      }
    }
  }

  // Pick up to 3 distractors deterministically
  const distractors: string[] = [];
  for (let i = 0; i < distractorPool.length && distractors.length < 3; i++) {
    const idx = (cardSeed * 3 + i * 5) % distractorPool.length;
    const candidate = distractorPool[idx];
    if (!distractors.includes(candidate)) {
      distractors.push(candidate);
    }
  }

  const combined = [...targetTokens, ...distractors];

  // Deterministic Fisher-Yates shuffle seeded by cardSeed + answer length
  let state = cardSeed * 9301 + combined.length * 49297 + 233280;
  const shuffled = [...combined];
  for (let i = shuffled.length - 1; i > 0; i--) {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    const j = state % (i + 1);
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  return shuffled;
}
