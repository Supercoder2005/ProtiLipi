import { NextRequest, NextResponse } from "next/server";
import { getBookById, updateBook, deleteBook } from "@/lib/db/queries";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const book = await getBookById(id);
    if (!book) return NextResponse.json({ message: "Book not found" }, { status: 404 });
    return NextResponse.json(book);
  } catch (err: any) {
    console.error("[GET /api/books/:id]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { title } = await req.json();
    const book = await updateBook(id, { title });
    return NextResponse.json(book);
  } catch (err: any) {
    console.error("[PATCH /api/books/:id]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    await deleteBook(id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[DELETE /api/books/:id]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
