import type { IncomingMessage, ServerResponse } from "node:http";
import { verifyJwt, parseCookies } from "./auth";

const PROTECTED_PATHS = ["/policies", "/branches", "/about", "/profile"];
const AUTH_ONLY_PATHS = ["/login", "/register"];
const SETUP_PIN_PATH = "/setup-pin";
const SESSION_PIN_PATH = "/session-pin";

function redirect(res: ServerResponse, location: string): false {
  res.writeHead(302, { Location: location });
  res.end();
  return false;
}

export async function authGuard(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<boolean> {
  const rawUrl = req.url ?? "/";

  // Skip API routes and static files
  if (
    rawUrl.startsWith("/api/") ||
    rawUrl.startsWith("/_next/") ||
    rawUrl.startsWith("/favicon")
  ) {
    return true;
  }

  const pathname = rawUrl.split("?")[0];

  const cookies = parseCookies(req.headers.cookie);
  const token = cookies["token"];
  const payload = token ? await verifyJwt(token) : null;
  const hasSession = !!cookies["session"];

  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p));
  const isSetupPin = pathname.startsWith(SETUP_PIN_PATH);
  const isSessionPin = pathname.startsWith(SESSION_PIN_PATH);

  if (!payload) {
    // Not authenticated
    if (isProtected || isSetupPin || isSessionPin) return redirect(res, "/login");
    return true;
  }

  if (!payload.pinSet) {
    // Authenticated but PIN not configured yet
    if (isProtected) return redirect(res, "/setup-pin");
    if (isAuthOnly) return redirect(res, "/setup-pin");
    return true; // allow /setup-pin and /session-pin (shouldn't happen, but safe)
  }

  if (!hasSession) {
    // JWT valid + PIN configured, but session not verified for this browser session
    if (isProtected) return redirect(res, "/session-pin");
    if (isAuthOnly || isSetupPin) return redirect(res, "/session-pin");
    return true; // allow /session-pin
  }

  // Fully authenticated with active session
  if (isAuthOnly || isSetupPin || isSessionPin) return redirect(res, "/policies");
  return true;
}
