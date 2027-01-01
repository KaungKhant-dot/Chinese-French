import { NextRequest, NextResponse } from "next/server";
import { getAllowedTtsLocales } from "@/lib/languages";

export async function GET(request: NextRequest) {
  const allowedLocales = getAllowedTtsLocales();
  const { searchParams } = request.nextUrl;
  const lang = searchParams.get("lang") ?? "";
  const text = (searchParams.get("text") ?? "").trim();

  if (!allowedLocales.has(lang)) {
    return NextResponse.json(
      { error: "Unsupported language locale." },
      { status: 400 }
    );
  }

  if (!text || text.length > 140) {
    return NextResponse.json(
      { error: "Text must be between 1 and 140 characters." },
      { status: 400 }
    );
  }

  const upstreamUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
    lang
  )}&q=${encodeURIComponent(text)}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      next: { revalidate: 86400 },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Upstream TTS unavailable." },
        { status: 502 }
      );
    }

    const audioBuffer = await upstream.arrayBuffer();

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=86400, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch TTS audio." },
      { status: 502 }
    );
  }
}
