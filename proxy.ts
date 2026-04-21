/**
 * proxy.ts — Next.js 16 proxy (replaces middleware.ts)
 * Runs in Node.js runtime before every request.
 * Single source of truth for all auth redirects.
 */
import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "./lib/auth";

const PROTECTED_PATHS = [
  "/policies",
  "/invoices",
  "/branches",
  "/about",
  "/profile",
  "/claims",
];
const AUTH_ONLY_PATHS = ["/login", "/register"];

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Skip API routes and static assets
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/logo") ||
    pathname.startsWith("/icons")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("token")?.value;
  const payload = token ? await verifyJwt(token) : null;
  const hasSession = !!request.cookies.get("session")?.value;

  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p));
  const isSetupPin = pathname.startsWith("/setup-pin");
  const isSessionPin = pathname.startsWith("/session-pin");

  // ── No valid JWT ──────────────────────────────────────────────────────────
  if (!payload) {
    if (isProtected || isSetupPin || isSessionPin) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  // ── PIN not set up yet ────────────────────────────────────────────────────
  if (!payload.pinSet) {
    if (isProtected) return NextResponse.redirect(new URL("/setup-pin", request.url));
    if (isAuthOnly) return NextResponse.redirect(new URL("/setup-pin", request.url));
    if (isSessionPin) return NextResponse.redirect(new URL("/setup-pin", request.url));
    return NextResponse.next(); // allow /setup-pin
  }

  // ── PIN set but session not verified ─────────────────────────────────────
  if (!hasSession) {
    if (isProtected) return NextResponse.redirect(new URL("/session-pin", request.url));
    if (isAuthOnly || isSetupPin) return NextResponse.redirect(new URL("/session-pin", request.url));
    return NextResponse.next(); // allow /session-pin
  }

  // ── Fully authenticated ───────────────────────────────────────────────────
  if (isAuthOnly || isSetupPin || isSessionPin) {
    return NextResponse.redirect(new URL("/policies", request.url));
  }
  return NextResponse.next();
}
