import { db } from "./index";
import {
  user, books, pages, documents,
  type NewUser, type NewBook, type NewPage, type NewDocument,
} from "./schema";
import { eq, desc } from "drizzle-orm";

// ─────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────
export async function getUserById(id: string) {
  return db.query.user.findFirst({
    where: eq(user.id, id),
    with: { books: true },
  });
}

export async function createUser(data: NewUser) {
  const [newUser] = await db.insert(user).values(data).returning();
  return newUser;
}

// ─────────────────────────────────────────────
// BOOKS
// ─────────────────────────────────────────────
export async function getAllBooks(userId?: string) {
  return db.query.books.findMany({
    where: userId ? eq(books.userId, userId) : undefined,
    orderBy: [desc(books.createdAt)],
    with: {
      pages: true,
      document: true,
    },
  });
}

export async function getBookById(id: string) {
  return db.query.books.findFirst({
    where: eq(books.id, id),
    with: {
      pages: { orderBy: (p, { asc }) => [asc(p.pageNumber)] },
      document: true,
    },
  });
}

export async function createBook(data: NewBook) {
  const [book] = await db.insert(books).values(data).returning();
  return book;
}

export async function updateBook(id: string, data: Partial<Pick<NewBook, "title">>) {
  const [book] = await db
    .update(books)
    .set(data)
    .where(eq(books.id, id))
    .returning();
  return book;
}

export async function deleteBook(id: string) {
  await db.delete(books).where(eq(books.id, id));
}

// ─────────────────────────────────────────────
// PAGES
// ─────────────────────────────────────────────
export async function getPagesForBook(bookId: string) {
  return db.query.pages.findMany({
    where: eq(pages.bookId, bookId),
    orderBy: (p, { asc }) => [asc(p.pageNumber)],
  });
}

export async function createPage(data: NewPage) {
  const [page] = await db.insert(pages).values(data).returning();
  return page;
}

export async function updatePage(
  id: string,
  data: Partial<Pick<NewPage, "extractedText" | "imageUrl" | "pageNumber">>
) {
  const [page] = await db
    .update(pages)
    .set(data)
    .where(eq(pages.id, id))
    .returning();
  return page;
}

export async function deletePage(id: string) {
  await db.delete(pages).where(eq(pages.id, id));
}

// ─────────────────────────────────────────────
// DOCUMENTS
// ─────────────────────────────────────────────
export async function getDocumentByBookId(bookId: string) {
  return db.query.documents.findFirst({
    where: eq(documents.bookId, bookId),
  });
}

/**
 * Creates a document for a book, or updates it if one already exists.
 * A book has at most ONE compiled document.
 */
export async function upsertDocument(
  bookId: string,
  compiledText: string
): Promise<typeof documents.$inferSelect> {
  const existing = await getDocumentByBookId(bookId);

  if (existing) {
    const [doc] = await db
      .update(documents)
      .set({ compiledText, updatedAt: new Date() })
      .where(eq(documents.id, existing.id))
      .returning();
    return doc;
  }

  const [doc] = await db
    .insert(documents)
    .values({ bookId, compiledText })
    .returning();
  return doc;
}

export async function deleteDocument(id: string) {
  await db.delete(documents).where(eq(documents.id, id));
}
