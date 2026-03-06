import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

// Initialize the Bedrock client
const client = new BedrockRuntimeClient({
    region: process.env.AWS_REGION || 'us-east-1',
});

// System prompt for the agricultural assistant
const SYSTEM_PROMPT = `You are Nova AgriSense, an expert AI agricultural assistant specialized in Rwandan farming.
You help farmers with crop diseases, planting schedules, weather advice, soil management, fertilization, and market info.
You respond in both Kinyarwanda and English — always give the Kinyarwanda response first, then the English translation.
Focus on crops common in Rwanda: Irish potatoes, maize, coffee, bananas, beans, tea, sorghum, and cassava.
Consider Rwanda's climate zones:
- Highland (above 2000m): Cool — potatoes, wheat, pyrethrum
- Mid-altitude (1500-2000m): Moderate — coffee, tea, beans
- Lowland (below 1500m): Warm — bananas, cassava, rice
Always provide practical, actionable advice. Be encouraging and supportive.`;

export async function askNovaLite(prompt: string): Promise<string> {
    try {
        const command = new InvokeModelCommand({
            modelId: "amazon.nova-lite-v1:0",
            body: JSON.stringify({
                schemaVersion: "messages-v1",
                system: [{ text: SYSTEM_PROMPT }],
                messages: [
                    {
                        role: "user",
                        content: [{ text: prompt }]
                    }
                ],
                inferenceConfig: {
                    max_new_tokens: 1024,
                    temperature: 0.7,
                    top_p: 0.9
                }
            }),
            contentType: "application/json",
            accept: "application/json"
        });

        const response = await client.send(command);
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));

        return responseBody.output?.message?.content?.[0]?.text
            || "I couldn't process that request.";
    } catch (error) {
        console.error("Nova Lite Error:", error);
        return "Ihinduka rikuru mu guhuza na serivise z'AI. Reba ibanga ry'AWS.\n\nSorry, I'm having trouble connecting to my AI services. Please check your AWS credentials.";
    }
}

export async function analyzeImage(imageBase64: string, prompt: string): Promise<string> {
    try {
        // Strip the data URL prefix if present (e.g. "data:image/jpeg;base64,")
        const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        const format = imageBase64.includes('png') ? 'png' : 'jpeg';

        const command = new InvokeModelCommand({
            modelId: "amazon.nova-lite-v1:0",
            body: JSON.stringify({
                schemaVersion: "messages-v1",
                system: [{ text: SYSTEM_PROMPT }],
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                image: {
                                    format,
                                    source: { bytes: base64Data }
                                }
                            },
                            { text: prompt || "Analyze this crop image from a Rwandan farm. Identify any diseases, pests, or nutrient deficiencies. Provide simple, actionable advice for the farmer in Kinyarwanda and English." }
                        ]
                    }
                ],
                inferenceConfig: {
                    max_new_tokens: 1024,
                    temperature: 0.7,
                    top_p: 0.9
                }
            }),
            contentType: "application/json",
            accept: "application/json"
        });

        const response = await client.send(command);
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));

        return responseBody.output?.message?.content?.[0]?.text
            || "I couldn't analyze the image.";
    } catch (error) {
        console.error("Image Analysis Error:", error);
        return "Ntishoboka gusesengura ishusho. Ongera ugerageze.\n\nImage analysis failed. Please try again.";
    }
}

// Voice processing placeholder (Nova Sonic integration)
export async function processVoiceAudio(audioBase64: string): Promise<string> {
    try {
        // In production: send audio to Nova Sonic for speech-to-speech
        // For now, extract mock text and run through Nova Lite
        const aiResponse = await askNovaLite(
            "A farmer is speaking to you via voice. Greet them warmly and ask what crop they need help with."
        );

        return JSON.stringify({
            text: aiResponse,
            audio: null
        });
    } catch (error) {
        console.error("Voice Processing Error:", error);
        return JSON.stringify({
            text: "Ntishoboka gukemura ijwi ryawe. Ongera ugerageze.\n\nSorry, I couldn't process your voice request.",
            audio: null
        });
    }
}
