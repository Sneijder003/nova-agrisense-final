import { NextResponse } from "next/server";
import { analyzeImage, type LanguagePreference } from "@/lib/nova";

const isLanguagePreference = (value: unknown): value is LanguagePreference =>
  value === "rw" || value === "en" || value === "both";

export async function POST(req: Request) {
  try {
    const { imageBase64, question, language } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const safeLanguage: LanguagePreference = isLanguagePreference(language) ? language : "both";
    const prompt =
      question ||
      "Analyze this crop image from a Rwandan farm. Identify diseases, pests, or nutrient deficiencies and provide simple, actionable advice for the farmer.";

    const diagnosis = await analyzeImage(imageBase64, prompt, safeLanguage);

    return NextResponse.json({ diagnosis, success: true });
  } catch (error) {
    console.error("Image API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to analyze image",
        diagnosis: "Ntibyakunze gusesengura ifoto. Ongera ugerageze.\n\nSorry, I couldn't analyze the image. Please try again.",
      },
      { status: 500 }
    );
  }
}
