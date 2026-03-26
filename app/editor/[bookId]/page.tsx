import { getBookById } from "@/lib/db/queries";
import { notFound } from "next/navigation";
import RichEditor from "@/app/components/Editor/RichEditor";

export const dynamic = "force-dynamic";


export default async function EditorPage({ 
  params,
  searchParams
}: { 
  params: Promise<{ bookId: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { bookId } = await params;
  const { mode } = await searchParams;
  const book = await getBookById(bookId);
  if (!book) notFound();

  return (
    <RichEditor
      bookId={bookId}
      bookTitle={book.title}
      initialText={book.document?.compiledText ?? ''}
      initialMode={mode === 'read'}
    />
  );
}
