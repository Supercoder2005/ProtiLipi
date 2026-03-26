import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text?.trim()) {
      return NextResponse.json({ message: "text is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ message: "GEMINI_API_KEY not set" }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are a Bengali language expert and editor.

Task: Correct the Bengali text below. Fix:
1. Spelling mistakes (বানান ভুল)
2. Missing punctuation (।, ?, !, ,)
3. Grammar issues
4. Sentence structure

Rules:
- Return ONLY the corrected Bengali text. No explanations, no English.
- Preserve the original paragraph and line breaks.
- If the text is already correct, return it as-is.
- Do not change the author's style or words — only fix errors.

Text to correct:
${text}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: { parts: [{ text: prompt }] },
    });

    const corrected = response.text?.trim();
    if (!corrected) {
      return NextResponse.json({ message: "Spell check returned empty result" }, { status: 422 });
    }

    return NextResponse.json({ correctedText: corrected });
  } catch (err: any) {
    console.error("[POST /api/spellcheck]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
