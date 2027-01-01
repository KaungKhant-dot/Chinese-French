"use client";

import { useRef, useState } from "react";
import YouTube, { type YouTubeEvent, type YouTubePlayer } from "react-youtube";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface YouTubeClipProps {
  videoId: string | null;
  startSec: number | null;
  endSec: number | null;
}

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function YouTubeClip({ videoId, startSec, endSec }: YouTubeClipProps) {
  const cleanVideoId = videoId?.trim() ?? "";
  const playerRef = useRef<YouTubePlayer | null>(null);
  const [hasError, setHasError] = useState(false);
  const [clipEnded, setClipEnded] = useState(false);
  const [playerKey, setPlayerKey] = useState(0);

  if (!cleanVideoId || hasError) {
    return null;
  }

  const safeStart = Math.max(0, startSec ?? 0);
  const safeEnd =
    endSec !== null && endSec !== undefined && endSec > safeStart
      ? endSec
      : safeStart + 60;

  function handleReady(event: YouTubeEvent) {
    playerRef.current = event.target;
  }

  function handleStateChange(event: { data: number }) {
    // 0 = ENDED, 1 = PLAYING
    if (event.data === 0) {
      setClipEnded(true);
    } else if (event.data === 1) {
      setClipEnded(false);
    }
  }

  function handleReplay() {
    setClipEnded(false);
    const player = playerRef.current;
    if (player && typeof player.loadVideoById === "function") {
      try {
        player.loadVideoById({
          videoId: cleanVideoId,
          startSeconds: safeStart,
          endSeconds: safeEnd,
        });
        return;
      } catch {
        // Fall through to clean remount
      }
    }
    setPlayerKey((prev) => prev + 1);
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-border bg-card shadow-sm">
      <div className="relative aspect-video w-full bg-neutral-950">
        <YouTube
          key={`${cleanVideoId}-${playerKey}`}
          videoId={cleanVideoId}
          className="h-full w-full"
          iframeClassName="h-full w-full border-0"
          onReady={handleReady}
          onStateChange={handleStateChange}
          onError={() => setHasError(true)}
          opts={{
            width: "100%",
            height: "100%",
            playerVars: {
              start: safeStart,
              end: safeEnd,
              rel: 0,
              modestbranding: 1,
              playsinline: 1,
            },
          }}
        />

        {/* Blocks YouTube's unrelated end-screen grid with a focused replay prompt */}
        {clipEnded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-neutral-950/90 p-4 text-center text-white backdrop-blur-sm">
            <p className="text-sm font-bold">
              Lesson clip finished ({formatSeconds(safeStart)} –{" "}
              {formatSeconds(safeEnd)})
            </p>
            <Button type="button" size="sm" onClick={handleReplay}>
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Native Clip
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between bg-secondary/40 px-3.5 py-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Play className="h-3.5 w-3.5 text-[#16A34A]" />
          Native clip ({formatSeconds(safeStart)} – {formatSeconds(safeEnd)})
        </span>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReplay}
          className="h-7 gap-1.5 px-2.5 text-xs font-bold"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay Clip
        </Button>
      </div>
    </div>
  );
}
