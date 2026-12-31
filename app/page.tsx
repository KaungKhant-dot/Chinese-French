import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { HeaderStats } from "@/components/header-stats";
import { LanguageToggle } from "@/components/language-toggle";
import { Card } from "@/components/ui/card";
import { getDb, getTestUser, isDatabaseConfigured } from "@/lib/db";
import {
  normalizeFlashcards,
  type LessonListItem,
  type TargetLanguage,
} from "@/lib/types";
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

  const sql = getDb();
  const user = await getTestUser();
  const activeLanguage: TargetLanguage =
    user.target_language === "french" ? "french" : "chinese";

  const rows = await sql<RawLessonWithProgress[]>`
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
  `;

  const lessons: LessonListItem[] = rows.map((row) => ({
    id: row.id,
    language: row.language,
    level: row.level,
    order_index: row.order_index,
    title: row.title,
    cardCount: normalizeFlashcards(row.flashcards).length,
    completedScore: row.completed_score,
  }));

  return (
    <div className="flex flex-1 flex-col">
      <HeaderStats
        currentStreak={user.current_streak}
        totalXp={user.total_xp}
      />

      <main className="flex flex-1 flex-col gap-5 p-4">
        <LanguageToggle currentLanguage={activeLanguage} />

        <section aria-label="Lessons" className="flex flex-col gap-3">
          {lessons.length === 0 ? (
            <Card className="p-6 text-center text-sm text-muted-foreground">
              No {activeLanguage === "chinese" ? "Chinese" : "French"} lessons
              found in the database yet.
            </Card>
          ) : (
            lessons.map((lesson, idx) => {
              const isCompleted = lesson.completedScore !== null;

              return (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}`}
                  className="group block focus:outline-none"
                >
                  <Card className="flex items-center gap-4 p-4 transition-colors group-hover:border-primary/50 group-focus-visible:ring-2 group-focus-visible:ring-ring">
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                        isCompleted
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-foreground"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5 stroke-[2.5]" />
                      ) : (
                        idx + 1
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          {lesson.level}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {lesson.cardCount}{" "}
                          {lesson.cardCount === 1 ? "card" : "cards"}
                        </span>
                      </div>

                      <h2 className="mt-1 truncate text-base font-semibold text-foreground">
                        {lesson.title}
                      </h2>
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
