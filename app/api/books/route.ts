import { NextRequest, NextResponse } from "next/server";
import { getAllBooks, createBook } from "@/lib/db/queries";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const bookList = await getAllBooks(session.user.id);
    return NextResponse.json(bookList);
  } catch (err: any) {
    console.error("[GET /api/books]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title } = body;

    if (!title) {
      return NextResponse.json({ message: "title is required" }, { status: 400 });
    }

    const book = await createBook({ title, userId: session.user.id });
    return NextResponse.json(book, { status: 201 });
  } catch (err: any) {
    console.error("[POST /api/books]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
