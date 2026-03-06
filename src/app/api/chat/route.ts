import { NextResponse } from "next/server";
import { askNovaLite, type LanguagePreference } from "@/lib/nova";

const isLanguagePreference = (value: unknown): value is LanguagePreference =>
  value === "rw" || value === "en" || value === "both";

export async function POST(req: Request) {
  try {
    const { message, language } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const safeLanguage: LanguagePreference = isLanguagePreference(language) ? language : "both";
    const reply = await askNovaLite(message, safeLanguage);

    return NextResponse.json({ reply, success: true });
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to process message",
        reply: "Hari ikibazo cyabayeho. Ongera ugerageze.\n\nSorry, something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
