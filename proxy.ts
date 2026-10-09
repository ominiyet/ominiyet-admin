import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static assets, images, API routes, and auth callback
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/auth/callback") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("ominiyet_access_token")?.value;
  const rolesRaw = request.cookies.get("ominiyet_user_roles")?.value;

  const AUTH_URL =
    process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/$/, "") || "http://localhost:3001";

  // If no token exists at all, redirect to auth login
  if (!token) {
    const returnPath = pathname + request.nextUrl.search;
    const loginUrl = new URL(`${AUTH_URL}/auth/login`);
    loginUrl.searchParams.set("app", "admin");
    loginUrl.searchParams.set("returnPath", returnPath);
    return NextResponse.redirect(loginUrl);
  }

  // If roles cookie exists and definitely doesn't include HOST or ADMIN, we can let HostGuard show the restricted UI
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files with extensions
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
