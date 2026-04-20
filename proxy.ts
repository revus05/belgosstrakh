/**
 * proxy.ts — Next.js 16 proxy (replaces middleware.ts)
 * Runs in Node.js runtime before every request.
 * Uses Web API (NextRequest / NextResponse).
 */
import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "./lib/auth";

const PROTECTED_PATHS = ["/policies", "/branches", "/about", "/profile"];
const AUTH_ONLY_PATHS = ["/login", "/register"];
const SETUP_PIN_PATH = "/setup-pin";
const SESSION_PIN_PATH = "/session-pin";

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Skip API routes and static assets
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("token")?.value;
  const payload = token ? await verifyJwt(token) : null;
  const hasSession = !!request.cookies.get("session")?.value;

  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p));
  const isSetupPin = pathname.startsWith(SETUP_PIN_PATH);
  const isSessionPin = pathname.startsWith(SESSION_PIN_PATH);

  if (!payload) {
    if (isProtected || isSetupPin || isSessionPin) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  if (!payload.pinSet) {
    if (isProtected) return NextResponse.redirect(new URL("/setup-pin", request.url));
    if (isAuthOnly) return NextResponse.redirect(new URL("/setup-pin", request.url));
    return NextResponse.next(); // allow /setup-pin
  }

  if (!hasSession) {
    // JWT valid + PIN configured, but session not verified
    if (isProtected) return NextResponse.redirect(new URL("/session-pin", request.url));
    if (isAuthOnly || isSetupPin) return NextResponse.redirect(new URL("/session-pin", request.url));
    return NextResponse.next(); // allow /session-pin
  }

  // Fully authenticated with active session
  if (isAuthOnly || isSetupPin || isSessionPin) {
    return NextResponse.redirect(new URL("/policies", request.url));
  }
  return NextResponse.next();
}
