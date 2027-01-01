/**
 * Central Language & Mother-Tongue Registry.
 * Designed so adding new target languages (Japanese, Korean, Spanish, Thai, etc.)
 * only requires adding an entry here and widening the SQL CHECK constraint.
 */

export const ACTIVE_TARGET_LANGUAGES = ["chinese", "french"] as const;
export type TargetLanguage = (typeof ACTIVE_TARGET_LANGUAGES)[number];

// Mother / Helper language modes: English only, Burmese only, or Bilingual (Both)
export type MotherLanguage = "both" | "en" | "my";

export type MatcherStrategy = "pinyin-cjk" | "latin-diacritics";
export type TileTokenStrategy = "char" | "word";

export interface TargetLanguageConfig {
  code: TargetLanguage;
  labelEn: string;
  labelMy: string;
  nativeName: string;
  shortBadge: string;
  bcp47: string;
  matcherStrategy: MatcherStrategy;
  tileStrategy: TileTokenStrategy;
  inputPlaceholderEn: string;
  inputPlaceholderMy: string;
}

export interface UpcomingLanguagePreview {
  code: string;
  labelEn: string;
  labelMy: string;
  nativeName: string;
}

export const LANGUAGE_REGISTRY: Record<TargetLanguage, TargetLanguageConfig> = {
  chinese: {
    code: "chinese",
    labelEn: "Chinese",
    labelMy: "တရုတ်",
    nativeName: "中文",
    shortBadge: "ZH",
    bcp47: "zh-CN",
    matcherStrategy: "pinyin-cjk",
    tileStrategy: "char",
    inputPlaceholderEn: "Type Hanzi (你好) or Pinyin (ni hao)...",
    inputPlaceholderMy: "တရုတ်စာလုံး (你好) သို့မဟုတ် Pinyin (ni hao) ရိုက်ပါ...",
  },
  french: {
    code: "french",
    labelEn: "French",
    labelMy: "ပြင်သစ်",
    nativeName: "Français",
    shortBadge: "FR",
    bcp47: "fr-FR",
    matcherStrategy: "latin-diacritics",
    tileStrategy: "word",
    inputPlaceholderEn: "Type in French (accents optional)...",
    inputPlaceholderMy: "ပြင်သစ်လို ရိုက်ထည့်ပါ (accent မပါလည်း ရသည်)...",
  },
};

export const UPCOMING_LANGUAGES: UpcomingLanguagePreview[] = [
  { code: "japanese", labelEn: "Japanese", labelMy: "ဂျပန်", nativeName: "日本語" },
  { code: "korean", labelEn: "Korean", labelMy: "ကိုရီးယား", nativeName: "한국어" },
  { code: "spanish", labelEn: "Spanish", labelMy: "စပိန်", nativeName: "Español" },
  { code: "thai", labelEn: "Thai", labelMy: "ထိုင်း", nativeName: "ไทย" },
];

export function isSupportedTargetLanguage(
  value: string
): value is TargetLanguage {
  return Object.prototype.hasOwnProperty.call(LANGUAGE_REGISTRY, value);
}

export function getLanguageConfig(
  language: TargetLanguage
): TargetLanguageConfig {
  return LANGUAGE_REGISTRY[language] ?? LANGUAGE_REGISTRY.chinese;
}

export function getAllowedTtsLocales(): Set<string> {
  return new Set(
    Object.values(LANGUAGE_REGISTRY).map((cfg) => cfg.bcp47)
  );
}

export const LESSON_TITLES_MY: Record<string, string> = {
  "Basic Greetings": "အခြေခံ နှုတ်ဆက်စကားများ",
  "Introducing Yourself": "မိမိကိုယ်ကို မိတ်ဆက်ခြင်း",
  "Numbers & Counting": "ကိန်းဂဏန်းနှင့် ရေတွက်ပုံ",
  "Ordering Food & Drinks": "အစားအသောက် မှာယူခြင်း",
  "Everyday Polite Phrases": "နေ့စဉ်သုံး ယဉ်ကျေးမှုစကားများ",
};

export const MOTHER_LANGUAGE_OPTIONS: {
  value: MotherLanguage;
  label: string;
}[] = [
  { value: "both", label: "EN + မြန်မာ" },
  { value: "en", label: "English" },
  { value: "my", label: "မြန်မာ" },
];
