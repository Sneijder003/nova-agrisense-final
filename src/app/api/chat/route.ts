import { NextResponse } from 'next/server';
import { askNovaLite } from '@/lib/nova';

export async function POST(req: Request) {
    try {
        const { message } = await req.json();

        if (!message || typeof message !== 'string') {
            return NextResponse.json(
                { error: "Message is required" },
                { status: 400 }
            );
        }

        const reply = await askNovaLite(message);

        return NextResponse.json({
            reply,
            success: true,
        });
    } catch (error) {
        console.error("Chat API Error:", error);
        return NextResponse.json(
            {
                error: "Failed to process message",
                reply: "Ihinduka rikuru. Ongera ugerageze.\n\nSorry, something went wrong. Please try again.",
            },
            { status: 500 }
        );
    }
}
