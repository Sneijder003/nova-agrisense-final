import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

// Initialize the Bedrock client
const client = new BedrockRuntimeClient({
    region: process.env.AWS_REGION || "us-east-1",
});

export type LanguagePreference = "rw" | "en" | "both";

// Base system prompt for the agricultural assistant
const BASE_SYSTEM_PROMPT = `You are Nova AgriSense, an expert AI agricultural assistant specialized in Rwandan farming.
You help farmers with crop diseases, planting schedules, weather advice, soil management, fertilization, and market info.
Focus on crops common in Rwanda: Irish potatoes, maize, coffee, bananas, beans, tea, sorghum, and cassava.
Consider Rwanda's climate zones:
- Highland (above 2000m): Cool - potatoes, wheat, pyrethrum
- Mid-altitude (1500-2000m): Moderate - coffee, tea, beans
- Lowland (below 1500m): Warm - bananas, cassava, rice
Always provide practical, actionable advice. Be encouraging and supportive.`;

const LANGUAGE_INSTRUCTIONS: Record<LanguagePreference, string> = {
    rw: "Respond only in Kinyarwanda.",
    en: "Respond only in English.",
    both: "Respond in both Kinyarwanda and English. Always write Kinyarwanda first, then English.",
};

function buildSystemPrompt(language: LanguagePreference): string {
    return `${BASE_SYSTEM_PROMPT}\n${LANGUAGE_INSTRUCTIONS[language]}`;
}

function getConnectionError(language: LanguagePreference): string {
    if (language === "rw") {
        return "Hari ikibazo mu guhuza na serivisi za AI. Reba amakuru ya AWS.";
    }

    if (language === "en") {
        return "I'm having trouble connecting to AI services. Please check your AWS credentials.";
    }

    return "Hari ikibazo mu guhuza na serivisi za AI. Reba amakuru ya AWS.\n\nSorry, I'm having trouble connecting to AI services. Please check your AWS credentials.";
}

function getImageError(language: LanguagePreference): string {
    if (language === "rw") {
        return "Ntibyakunze gusesengura ifoto. Ongera ugerageze.";
    }

    if (language === "en") {
        return "Image analysis failed. Please try again.";
    }

    return "Ntibyakunze gusesengura ifoto. Ongera ugerageze.\n\nImage analysis failed. Please try again.";
}

export async function askNovaLite(prompt: string, language: LanguagePreference = "both"): Promise<string> {
    try {
        const command = new InvokeModelCommand({
            modelId: "amazon.nova-lite-v1:0",
            body: JSON.stringify({
                schemaVersion: "messages-v1",
                system: [{ text: buildSystemPrompt(language) }],
                messages: [
                    {
                        role: "user",
                        content: [{ text: prompt }],
                    },
                ],
                inferenceConfig: {
                    max_new_tokens: 1024,
                    temperature: 0.7,
                    top_p: 0.9,
                },
            }),
            contentType: "application/json",
            accept: "application/json",
        });

        const response = await client.send(command);
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));

        return responseBody.output?.message?.content?.[0]?.text || "I couldn't process that request.";
    } catch (error) {
        console.error("Nova Lite Error:", error);
        return getConnectionError(language);
    }
}

export async function analyzeImage(
    imageBase64: string,
    prompt: string,
    language: LanguagePreference = "both"
): Promise<string> {
    try {
        // Strip the data URL prefix if present (e.g. "data:image/jpeg;base64,")
        const base64Data = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
        const format = imageBase64.includes("png") ? "png" : "jpeg";
        const finalPrompt =
            prompt ||
            "Analyze this crop image from a Rwandan farm. Identify diseases, pests, or nutrient deficiencies and provide practical, actionable advice.";

        const command = new InvokeModelCommand({
            modelId: "amazon.nova-lite-v1:0",
            body: JSON.stringify({
                schemaVersion: "messages-v1",
                system: [{ text: buildSystemPrompt(language) }],
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                image: {
                                    format,
                                    source: { bytes: base64Data },
                                },
                            },
                            { text: finalPrompt },
                        ],
                    },
                ],
                inferenceConfig: {
                    max_new_tokens: 1024,
                    temperature: 0.7,
                    top_p: 0.9,
                },
            }),
            contentType: "application/json",
            accept: "application/json",
        });

        const response = await client.send(command);
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));

        return responseBody.output?.message?.content?.[0]?.text || "I couldn't analyze the image.";
    } catch (error) {
        console.error("Image Analysis Error:", error);
        return getImageError(language);
    }
}

// Voice processing placeholder (Nova Sonic integration)
export async function processVoiceAudio(audioBase64: string, language: LanguagePreference = "both"): Promise<string> {
    try {
        // In production: send audio to Nova Sonic for speech-to-speech
        // For now, extract mock text and run through Nova Lite
        const aiResponse = await askNovaLite(
            "A farmer is speaking to you via voice. Greet them warmly and ask what crop they need help with.",
            language
        );

        return JSON.stringify({
            text: aiResponse,
            audio: null,
        });
    } catch (error) {
        console.error("Voice Processing Error:", error);
        return JSON.stringify({
            text: "Ntibyakunze gukemura ijwi ryawe. Ongera ugerageze.\n\nSorry, I couldn't process your voice request.",
            audio: null,
        });
    }
}
