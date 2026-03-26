import { NextRequest, NextResponse } from "next/server";
import { getDocumentByBookId, upsertDocument } from "@/lib/db/queries";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id: bookId } = await params;
    const doc = await getDocumentByBookId(bookId);
    if (!doc) return NextResponse.json({ message: "No document found for this book" }, { status: 404 });
    return NextResponse.json(doc);
  } catch (err: any) {
    console.error("[GET /api/books/:id/document]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const { id: bookId } = await params;
    const { compiledText } = await req.json();

    if (compiledText === undefined) {
      return NextResponse.json({ message: "compiledText is required" }, { status: 400 });
    }

    const doc = await upsertDocument(bookId, compiledText);
    return NextResponse.json(doc);
  } catch (err: any) {
    console.error("[PUT /api/books/:id/document]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
