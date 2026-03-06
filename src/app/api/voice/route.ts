import { NextResponse } from "next/server";
import { processVoiceAudio, type LanguagePreference } from "@/lib/nova";

const isLanguagePreference = (value: unknown): value is LanguagePreference =>
  value === "rw" || value === "en" || value === "both";

export async function POST(req: Request) {
  try {
    const { audioBase64, language } = await req.json();

    if (!audioBase64) {
      return NextResponse.json({ error: "Audio data is required" }, { status: 400 });
    }

    const safeLanguage: LanguagePreference = isLanguagePreference(language) ? language : "both";
    const response = await processVoiceAudio(audioBase64, safeLanguage);
    const parsed = JSON.parse(response);

    return NextResponse.json({
      text: parsed.text,
      audio: parsed.audio,
      success: true,
    });
  } catch (error) {
    console.error("Voice API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to process voice",
        text: "Sorry, I couldn't process your voice request.",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Voice API is ready. Send POST requests with audioBase64.",
    status: "active",
  });
}
