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

  function handleReplay() {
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
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="relative aspect-video w-full bg-neutral-950">
        <YouTube
          key={`${cleanVideoId}-${playerKey}`}
          videoId={cleanVideoId}
          className="h-full w-full"
          iframeClassName="h-full w-full border-0"
          onReady={handleReady}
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
      </div>

      <div className="flex items-center justify-between bg-secondary/40 px-3.5 py-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Play className="h-3.5 w-3.5 text-primary" />
          Native clip ({formatSeconds(safeStart)} – {formatSeconds(safeEnd)})
        </span>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReplay}
          className="h-7 gap-1.5 px-2.5 text-xs font-semibold"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay Clip
        </Button>
      </div>
    </div>
  );
}
