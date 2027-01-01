import type { TargetLanguage } from "@/lib/types";

export function getBcp47Locale(language: TargetLanguage): "zh-CN" | "fr-FR" {
  return language === "chinese" ? "zh-CN" : "fr-FR";
}

let activeAudio: HTMLAudioElement | null = null;

/**
 * Stops any active HTML5 TTS audio playback and (only if currently active)
 * cancels browser speechSynthesis without disrupting microphone audio sessions.
 */
export function stopSpeaking(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
    activeAudio = null;
  }

  if (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    (window.speechSynthesis.speaking || window.speechSynthesis.pending)
  ) {
    window.speechSynthesis.cancel();
  }
}

function fallbackBrowserSpeak(
  text: string,
  locale: "zh-CN" | "fr-FR",
  slow: boolean,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    callbacks?.onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;
  if (synth.speaking || synth.pending) {
    synth.cancel();
  }

  window.setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = slow ? 0.65 : 0.92;

    const langPrefix = locale.startsWith("zh") ? "zh" : "fr";
    const voices = synth.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => callbacks?.onEnd?.();

    synth.speak(utterance);
  }, 40);
}

/**
 * Plays crystal-clear native Mandarin (zh-CN) or French (fr-FR) pronunciation
 * via our cached `/api/tts` audio endpoint so it works reliably on the very first tap
 * across all OSes and browsers (even when Windows lacks Chinese/French OS voice packs),
 * with automatic fallback to `window.speechSynthesis` if offline.
 */
export function speakPhrase(
  text: string,
  language: TargetLanguage,
  options?: {
    slow?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  }
): void {
  const cleanText = text.trim();
  if (typeof window === "undefined" || !cleanText) {
    options?.onEnd?.();
    return;
  }

  stopSpeaking();

  const locale = getBcp47Locale(language);
  const slow = Boolean(options?.slow);
  const url = `/api/tts?lang=${encodeURIComponent(
    locale
  )}&text=${encodeURIComponent(cleanText)}`;

  try {
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.playbackRate = slow ? 0.68 : 1.0;
    activeAudio = audio;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (activeAudio === audio) {
        activeAudio = null;
      }
      options?.onEnd?.();
    };

    audio.onplay = () => {
      audio.playbackRate = slow ? 0.68 : 1.0;
      options?.onStart?.();
    };
    audio.onended = finish;
    audio.onerror = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      fallbackBrowserSpeak(cleanText, locale, slow, {
        onStart: options?.onStart,
        onEnd: finish,
      });
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        fallbackBrowserSpeak(cleanText, locale, slow, {
          onStart: options?.onStart,
          onEnd: finish,
        });
      });
    }
  } catch {
    fallbackBrowserSpeak(cleanText, locale, slow, options);
  }
}

// Strict TypeScript contracts for browser Web Speech Recognition API
export interface BrowserSpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

export interface BrowserSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

export interface BrowserSpeechRecognitionResultList {
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionResult;
}

export interface BrowserSpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: BrowserSpeechRecognitionResultList;
}

export interface BrowserSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

export interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type BrowserSpeechRecognitionConstructor =
  new () => BrowserSpeechRecognition;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: BrowserSpeechRecognitionConstructor;
  webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
}

export function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as unknown as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}
