import type { Flashcard, TargetLanguage } from "@/lib/types";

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

/**
 * Strips Mandarin Pinyin tone marks, returning both `u` and `v` representations
 * for `ü` (ǖ, ǘ, ǚ, ǜ, ü) so learners can type either `nu`/`lu` or `nv`/`lv`.
 */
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

function normalizeFrenchWithAccents(value: string): string {
  return cleanGeneralText(value).normalize("NFC");
}

function stripFrenchDiacritics(value: string): string {
  return normalizeFrenchWithAccents(value)
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function evaluateChineseAnswer(
  userInput: string,
  card: Flashcard
): AnswerEvaluation {
  const cleanUser = cleanGeneralText(userInput);
  if (!cleanUser) return { isCorrect: false };

  const cleanHanzi = cleanGeneralText(card.answer);

  // 1. Direct Hanzi match (ignoring spaces/punctuation, e.g. "你好" or "你好！")
  if (removeSpaces(cleanUser) === removeSpaces(cleanHanzi)) {
    return {
      isCorrect: true,
      gentleTip: card.pinyin ? `Pinyin: ${card.pinyin}` : undefined,
    };
  }

  // 2. Pinyin match: with tone marks (nǐ hǎo) OR plain without tones/spaces (ni hao / nihao)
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

  // 3. Accepted alternatives (e.g. spoken number digits "3" -> "三")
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

function evaluateFrenchAnswer(
  userInput: string,
  card: Flashcard
): AnswerEvaluation {
  const userAccented = normalizeFrenchWithAccents(userInput);
  if (!userAccented) return { isCorrect: false };

  const expectedAccented = normalizeFrenchWithAccents(card.answer);

  // 1. Case-insensitive match with proper French accents intact
  if (userAccented === expectedAccented) {
    return { isCorrect: true };
  }

  // 2. Forgiving match when accents (or apostrophes) are omitted, e.g. "ca va" -> "Ça va"
  const userPlain = stripFrenchDiacritics(userInput);
  const expectedPlain = stripFrenchDiacritics(card.answer);

  if (
    userPlain === expectedPlain ||
    userPlain.replace(/'/g, "") === expectedPlain.replace(/'/g, "")
  ) {
    return {
      isCorrect: true,
      gentleTip: `Proper accented spelling: ${card.answer}`,
    };
  }

  // 3. Accepted alternatives (e.g. "Enchantée", or spoken number digits "3" -> "Trois")
  if (card.acceptedAnswers) {
    for (const alt of card.acceptedAnswers) {
      const altAccented = normalizeFrenchWithAccents(alt);
      if (userAccented === altAccented) {
        return { isCorrect: true };
      }

      const altPlain = stripFrenchDiacritics(alt);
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

  if (language === "chinese") {
    return evaluateChineseAnswer(userInput, card);
  }

  return evaluateFrenchAnswer(userInput, card);
}
