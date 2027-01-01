import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import type { MotherLanguage } from "@/lib/languages";
import { normalizeFlashcards, type LessonRow } from "@/lib/types";
import { LessonRunner } from "./lesson-runner";

export const dynamic = "force-dynamic";

interface LessonPageProps {
  params: Promise<{ id: string }>;
}

function parseMotherLanguage(raw: string | undefined): MotherLanguage {
  if (raw === "en" || raw === "my" || raw === "both") {
    return raw;
  }
  return "both";
}

export default async function LessonPage({ params }: LessonPageProps) {
  if (!isDatabaseConfigured()) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <Card className="w-full p-6">
          <p className="text-sm text-muted-foreground">
            Add <code className="font-mono">DATABASE_URL</code> to{" "}
            <code className="font-mono">.env.local</code> first.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href="/">Back Home</Link>
          </Button>
        </Card>
      </main>
    );
  }

  const { id } = await params;
  const lessonId = Number(id);

  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    notFound();
  }

  const cookieStore = await cookies();
  const initialMotherLanguage = parseMotherLanguage(
    cookieStore.get("dailyspeak_mother_lang")?.value
  );

  const sql = getDb();
  const rows = await sql<LessonRow[]>`
    SELECT
      id,
      language,
      level,
      order_index,
      title,
      youtube_video_id,
      clip_start_sec,
      clip_end_sec,
      flashcards
    FROM lessons
    WHERE id = ${lessonId}
    LIMIT 1
  `;

  const lesson = rows[0];
  if (!lesson) {
    notFound();
  }

  const flashcards = normalizeFlashcards(lesson.flashcards);

  if (flashcards.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <Card className="w-full p-6">
          <h1 className="text-base font-bold">{lesson.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This lesson does not have any flashcards yet.
          </p>
          <Button asChild className="mt-4 w-full" variant="outline">
            <Link href="/">Back to Home</Link>
          </Button>
        </Card>
      </main>
    );
  }

  return (
    <LessonRunner
      lessonId={lesson.id}
      language={lesson.language}
      initialMotherLanguage={initialMotherLanguage}
      level={lesson.level}
      title={lesson.title}
      youtubeVideoId={lesson.youtube_video_id}
      clipStartSec={lesson.clip_start_sec}
      clipEndSec={lesson.clip_end_sec}
      flashcards={flashcards}
    />
  );
}
