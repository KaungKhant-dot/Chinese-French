import { cookies } from "next/headers";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { StreakFlameIcon, XpBoltIcon } from "@/components/brand-icons";
import { HeaderStats } from "@/components/header-stats";
import { LanguageToggle } from "@/components/language-toggle";
import { MotherLanguageToggle } from "@/components/mother-language-toggle";
import { Card } from "@/components/ui/card";
import { getDb, getTestUser, isDatabaseConfigured } from "@/lib/db";
import {
  isSupportedTargetLanguage,
  LESSON_TITLES_MY,
  type MotherLanguage,
  type TargetLanguage,
} from "@/lib/languages";
import { normalizeFlashcards, type LessonListItem } from "@/lib/types";
import { getXpLevelInfo, XP_PER_LESSON } from "@/lib/xp";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface RawLessonWithProgress {
  id: number;
  language: TargetLanguage;
  level: string;
  order_index: number;
  title: string;
  flashcards: unknown;
  completed_score: number | null;
}

function parseMotherLanguage(raw: string | undefined): MotherLanguage {
  if (raw === "en" || raw === "my" || raw === "both") {
    return raw;
  }
  return "both";
}

export default async function HomePage() {
  if (!isDatabaseConfigured()) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <Card className="w-full p-6">
          <h1 className="text-lg font-bold">Database Not Configured</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your Neon PostgreSQL connection string as{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
              DATABASE_URL
            </code>{" "}
            in{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
              .env.local
            </code>{" "}
            and refresh this page.
          </p>
        </Card>
      </main>
    );
  }

  const cookieStore = await cookies();
  const motherLanguage = parseMotherLanguage(
    cookieStore.get("dailyspeak_mother_lang")?.value
  );

  const sql = getDb();
  const user = await getTestUser();
  const activeLanguage: TargetLanguage = isSupportedTargetLanguage(
    user.target_language
  )
    ? user.target_language
    : "chinese";

  const [rows, dateRows] = await Promise.all([
    sql<RawLessonWithProgress[]>`
      SELECT
        l.id,
        l.language,
        l.level,
        l.order_index,
        l.title,
        l.flashcards,
        p.score AS completed_score
      FROM lessons l
      LEFT JOIN progress p
        ON p.lesson_id = l.id
        AND p.user_id = ${user.id}
      WHERE l.language = ${activeLanguage}
      ORDER BY l.order_index ASC, l.id ASC
    `,
    sql<{ practiced_today: boolean }[]>`
      SELECT (last_active_date = CURRENT_DATE) AS practiced_today
      FROM users
      WHERE id = ${user.id}
      LIMIT 1
    `,
  ]);

  const practicedToday = Boolean(dateRows[0]?.practiced_today);

  const lessons: LessonListItem[] = rows.map((row) => ({
    id: row.id,
    language: row.language,
    level: row.level,
    order_index: row.order_index,
    title: row.title,
    cardCount: normalizeFlashcards(row.flashcards).length,
    completedScore: row.completed_score,
  }));

  const completedCount = lessons.filter((l) => l.completedScore !== null).length;
  const levelInfo = getXpLevelInfo(user.total_xp);
  const showEnglish = motherLanguage === "en" || motherLanguage === "both";
  const showBurmese = motherLanguage === "my" || motherLanguage === "both";

  return (
    <div className="flex flex-1 flex-col">
      <HeaderStats
        currentStreak={user.current_streak}
        totalXp={user.total_xp}
      />

      <main className="flex flex-1 flex-col gap-3.5 p-4">
        <LanguageToggle
          currentLanguage={activeLanguage}
          motherLanguage={motherLanguage}
        />

        <MotherLanguageToggle currentMode={motherLanguage} />

        <Card className="border-2 border-border/90 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50">
                <XpBoltIcon className="h-[18px] w-[16px]" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Level {levelInfo.level} · {levelInfo.title}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {levelInfo.xpRemaining} XP to Level {levelInfo.level + 1}{" "}
                  <span className="text-foreground/70">
                    (+{XP_PER_LESSON} XP / lesson)
                  </span>
                </p>
              </div>
            </div>

            <span className="text-xs font-extrabold tabular-nums text-[#E68A00]">
              {levelInfo.xpIntoLevel}/{levelInfo.xpForNextLevel} XP
            </span>
          </div>

          <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-secondary p-0.5">
            <div
              className="relative h-full rounded-full bg-[#FFC800] transition-all duration-500"
              style={{ width: `${Math.max(6, levelInfo.progressPercent)}%` }}
            >
              <div className="mx-1.5 mt-0.5 h-1 rounded-full bg-white/45" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 text-xs">
            <div className="flex items-center gap-1.5">
              <StreakFlameIcon
                active={user.current_streak > 0}
                className="h-4 w-3.5"
              />
              <span className="font-semibold leading-relaxed text-foreground/85">
                {practicedToday
                  ? `${user.current_streak}-day streak lit today!`
                  : user.current_streak > 0
                    ? `${user.current_streak}-day streak — 1 lesson for Day ${user.current_streak + 1}`
                    : "Finish 1 lesson to start your streak"}
              </span>
            </div>

            <span className="font-semibold tabular-nums text-muted-foreground">
              {completedCount}/{lessons.length} done
            </span>
          </div>
        </Card>

        <section aria-label="Lessons" className="flex flex-col gap-3">
          {lessons.length === 0 ? (
            <Card className="p-6 text-center text-sm text-muted-foreground">
              No lessons found in the database yet.
            </Card>
          ) : (
            lessons.map((lesson, idx) => {
              const isCompleted = lesson.completedScore !== null;
              const burmeseTitle = LESSON_TITLES_MY[lesson.title];

              return (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}`}
                  className="group block focus:outline-none"
                >
                  <Card className="flex items-center gap-3.5 border-2 border-border border-b-4 p-4 transition-all group-hover:border-[#22C55E]/70 group-active:translate-y-[1px] group-focus-visible:ring-2 group-focus-visible:ring-ring">
                    <div
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-b-4 text-sm font-extrabold transition-colors",
                        isCompleted
                          ? "border-[#16A34A] bg-[#22C55E] text-white"
                          : "border-border bg-secondary text-foreground"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5 stroke-[3]" />
                      ) : (
                        idx + 1
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                          {lesson.level}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {lesson.cardCount}{" "}
                          {lesson.cardCount === 1 ? "phrase" : "phrases"}
                        </span>
                        {isCompleted && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#16A34A]">
                            {lesson.completedScore}%
                          </span>
                        )}
                      </div>

                      {showEnglish && (
                        <h2 className="mt-1 truncate text-[15px] font-bold text-foreground">
                          {lesson.title}
                        </h2>
                      )}

                      {showBurmese && burmeseTitle && (
                        <p
                          className={cn(
                            "truncate leading-relaxed",
                            showEnglish
                              ? "text-xs font-medium text-muted-foreground"
                              : "mt-1 text-[15px] font-bold text-foreground"
                          )}
                        >
                          {burmeseTitle}
                        </p>
                      )}
                    </div>

                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Card>
                </Link>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
