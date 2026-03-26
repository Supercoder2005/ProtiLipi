import { NextRequest, NextResponse } from "next/server";
import { getPagesForBook, createPage } from "@/lib/db/queries";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id: bookId } = await params;
    const pageList = await getPagesForBook(bookId);
    return NextResponse.json(pageList);
  } catch (err: any) {
    console.error("[GET /api/books/:id/pages]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const { id: bookId } = await params;
    const body = await req.json();
    const { imageUrl, extractedText, pageNumber } = body;

    const page = await createPage({
      bookId,
      imageUrl: imageUrl ?? null,
      extractedText: extractedText ?? null,
      pageNumber: pageNumber ?? 1,
    });

    return NextResponse.json(page, { status: 201 });
  } catch (err: any) {
    console.error("[POST /api/books/:id/pages]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
