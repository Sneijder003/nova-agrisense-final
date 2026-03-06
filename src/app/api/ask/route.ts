import { NextResponse } from 'next/server';
import { askNovaLite } from '@/lib/nova';

export async function POST(req: Request) {
    try {
        const { question, message } = await req.json();
        const userText = (question || message || '').toString().trim();

        if (!userText) {
            return NextResponse.json(
                { error: "Question is required" },
                { status: 400 }
            );
        }

        const reply = await askNovaLite(userText);

        return NextResponse.json({
            reply,
            success: true
        });
    } catch (error) {
        console.error("Ask API Error:", error);
        return NextResponse.json(
            {
                error: "Failed to process question",
                reply: "Ihinduka rikuru. Ongera ugerageze.\n\nSorry, I couldn't process that question. Please try again."
            },
            { status: 500 }
        );
    }
}
