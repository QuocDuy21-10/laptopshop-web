import { NextResponse, type NextRequest } from "next/server";

import { env } from "@/lib/env";

// The API sits behind the /api/v1 rewrite and only sees rotating Vercel egress IPs, so pass it
// the client IP (x-real-ip, set by Vercel) with the shared secret it checks before trusting it.
function forwardClientIp(request: NextRequest) {
  const ip = request.headers.get("x-real-ip");
  if (!env.API_PROXY_SECRET || !ip) return NextResponse.next();
  const headers = new Headers(request.headers);
  headers.set("x-client-ip", ip);
  headers.set("x-proxy-secret", env.API_PROXY_SECRET);
  return NextResponse.next({ request: { headers } });
}

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/v1/")) return forwardClientIp(request);
  if (request.cookies.has("access_token")) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

// literal list required by Next; the page entries mirror GUARDED_PREFIXES in src/lib/guarded-routes.ts
export const config = {
  matcher: [
    "/cart",
    "/checkout",
    "/wishlist",
    "/account/:path*",
    "/admin/:path*",
    "/api/v1/:path*",
  ],
};
