import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { createPage } from "@/lib/db/queries";
import mammoth from "mammoth";

export async function POST(req: NextRequest) {
  try {
    const { base64Image, mimeType, bookId, pageNumber } = await req.json();

    let extractedText = "";

    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // ── Handle DOCX Extraction ─────────────────────────────────────────────
      const buffer = Buffer.from(base64Image.split(",")[1] || base64Image, 'base64');
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value.trim();
    } else {
      // ── Handle OCR (Images/PDFs) ──────────────────────────────────────────
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return NextResponse.json(
          { message: "Server configuration error: GEMINI_API_KEY is not set. Add it to your .env.local file." },
          { status: 500 }
        );
      }

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        Extract all Bengali text from this image exactly as it appears.
        Rule 1: Accuracy Lock - Do not summarize, rephrase, translate, or explain.
        Rule 2: Transcription Only - Provide only the transcribed Bengali text.
        Rule 3: Structural Integrity - Maintain original paragraph structure, line breaks, and spacing.
        Rule 4: Ignore non-text elements like decorative borders or images.
      `;

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: base64Image.split(",")[1] || base64Image,
        },
      };

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts: [imagePart, { text: prompt }] },
      });

      const rawText = response.text || "";
      extractedText = rawText.trim();
    }
    
    if (!extractedText) {
      return NextResponse.json(
        { message: "No Bengali text was found in the image." },
        { status: 422 }
      );
    }

    // ── Auto-save to DB if a bookId was provided ──────────────────────────────
    let savedPage = null;
    if (bookId) {
      savedPage = await createPage({
        bookId,
        imageUrl: null,          // store URL separately if uploaded to object storage
        extractedText,
        pageNumber: pageNumber ?? 1,
      });
    }

    return NextResponse.json({
      text: extractedText,
      page: savedPage ?? null,
    });
  } catch (error: any) {
    console.error("OCR API Error:", error);

    if (error.message?.includes("API key not valid")) {
      return NextResponse.json(
        { message: "The Gemini API Key is invalid. Please check your GEMINI_API_KEY in .env.local." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { message: "Failed to extract text. Please ensure the image is clear and contains Bengali text." },
      { status: 500 }
    );
  }
}
