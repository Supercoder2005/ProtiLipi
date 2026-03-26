import { NextRequest, NextResponse } from "next/server";
import { updatePage, deletePage } from "@/lib/db/queries";

type Params = { params: Promise<{ pageId: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { pageId } = await params;
    const body = await req.json();
    const page = await updatePage(pageId, {
      extractedText: body.extractedText,
      imageUrl: body.imageUrl,
      pageNumber: body.pageNumber,
    });
    return NextResponse.json(page);
  } catch (err: any) {
    console.error("[PATCH /api/pages/:pageId]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { pageId } = await params;
    await deletePage(pageId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[DELETE /api/pages/:pageId]", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
