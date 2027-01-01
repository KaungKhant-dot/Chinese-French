export const XP_PER_LESSON = 10;
export const XP_PER_LEVEL = 50;

const LEVEL_TITLES = [
  "Starter",
  "Explorer",
  "Phrase Builder",
  "Conversationalist",
  "Daily Speaker",
];

export interface XpLevelInfo {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  xpRemaining: number;
  progressPercent: number;
}

export function getXpLevelInfo(totalXp: number): XpLevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = safeXp % XP_PER_LEVEL;
  const xpRemaining = XP_PER_LEVEL - xpIntoLevel;
  const progressPercent = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);
  const title =
    LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] ??
    "Daily Speaker";

  return {
    level,
    title,
    xpIntoLevel,
    xpForNextLevel: XP_PER_LEVEL,
    xpRemaining,
    progressPercent,
  };
}
