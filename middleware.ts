import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Protect specific routes from unauthenticated authors
  const protectedRoutes = ['/scan', '/editor'];
  const isProtected = protectedRoutes.some(p => pathname.startsWith(p));
  
  // Also redirect logged-in users away from /login and /register
  const authRoutes = ['/login', '/register'];
  const isAuthRoute = authRoutes.some(p => pathname.startsWith(p));

  const sessionToken = request.cookies.get("better-auth.session_token")?.value 
    || request.cookies.get("__Secure-better-auth.session_token")?.value;

  if (isProtected && !sessionToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthRoute && sessionToken) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|logo.png|manifest.json).*)"],
};
