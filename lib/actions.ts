"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getDb, getTestUser } from "@/lib/db";
import {
  isSupportedTargetLanguage,
  type MotherLanguage,
  type TargetLanguage,
} from "@/lib/languages";

export async function setTargetLanguage(language: TargetLanguage): Promise<void> {
  if (!isSupportedTargetLanguage(language)) {
    throw new Error("Invalid target language.");
  }

  const sql = getDb();
  const user = await getTestUser();

  await sql`
    UPDATE users
    SET target_language = ${language}
    WHERE id = ${user.id}
  `;

  revalidatePath("/");
}

export async function setMotherLanguage(mode: MotherLanguage): Promise<void> {
  if (mode !== "both" && mode !== "en" && mode !== "my") {
    throw new Error("Invalid mother language preference.");
  }

  const cookieStore = await cookies();
  cookieStore.set("dailyspeak_mother_lang", mode, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  revalidatePath("/");
}

export interface LogMistakeInput {
  language: TargetLanguage;
  wordOrPhrase: string;
  errorType: string;
  userAnswer: string;
  correctAnswer: string;
}

export async function logMistake(input: LogMistakeInput): Promise<void> {
  if (!isSupportedTargetLanguage(input.language)) {
    throw new Error("Invalid language.");
  }

  const sql = getDb();
  const user = await getTestUser();

  await sql`
    INSERT INTO mistakes (
      user_id,
      language,
      word_or_phrase,
      error_type,
      user_answer,
      correct_answer
    )
    VALUES (
      ${user.id},
      ${input.language},
      ${input.wordOrPhrase},
      ${input.errorType || "vocabulary"},
      ${input.userAnswer},
      ${input.correctAnswer}
    )
  `;
}

export interface CompleteLessonResult {
  xpEarned: number;
  totalXp: number;
  currentStreak: number;
  streakIncremented: boolean;
}

export async function completeLesson(
  lessonId: number,
  score: number
): Promise<CompleteLessonResult> {
  const safeLessonId = Number(lessonId);
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));

  if (!Number.isInteger(safeLessonId) || safeLessonId <= 0) {
    throw new Error("Invalid lesson ID.");
  }

  const sql = getDb();
  const user = await getTestUser();

  const rows = await sql<
    {
      current_streak: number;
      total_xp: number;
      streak_incremented: boolean;
    }[]
  >`
    WITH prior_user AS (
      SELECT
        (last_active_date IS DISTINCT FROM CURRENT_DATE) AS should_increment
      FROM users
      WHERE id = ${user.id}
    ),
    upserted_progress AS (
      INSERT INTO progress (user_id, lesson_id, score, completed_at)
      VALUES (${user.id}, ${safeLessonId}, ${safeScore}, NOW())
      ON CONFLICT (user_id, lesson_id)
      DO UPDATE SET
        score = EXCLUDED.score,
        completed_at = NOW()
      RETURNING id
    ),
    updated_user AS (
      UPDATE users u
      SET
        total_xp = COALESCE(u.total_xp, 0) + 10,
        current_streak = CASE
          WHEN u.last_active_date IS DISTINCT FROM CURRENT_DATE
            THEN COALESCE(u.current_streak, 0) + 1
          ELSE COALESCE(u.current_streak, 0)
        END,
        last_active_date = CURRENT_DATE
      WHERE u.id = ${user.id}
      RETURNING
        COALESCE(u.current_streak, 0) AS current_streak,
        COALESCE(u.total_xp, 0) AS total_xp
    )
    SELECT
      updated_user.current_streak,
      updated_user.total_xp,
      prior_user.should_increment AS streak_incremented
    FROM updated_user, prior_user
  `;

  revalidatePath("/");
  revalidatePath(`/lessons/${safeLessonId}`);

  const updated = rows[0];

  return {
    xpEarned: 10,
    totalXp: updated?.total_xp ?? user.total_xp + 10,
    currentStreak: updated?.current_streak ?? user.current_streak + 1,
    streakIncremented: Boolean(updated?.streak_incremented),
  };
}
