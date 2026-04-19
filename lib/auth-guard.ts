import type { IncomingMessage, ServerResponse } from "node:http";
import { verifyJwt, parseCookies } from "./auth";

const PROTECTED_PATHS = ["/policies", "/branches", "/about", "/profile"];
const AUTH_ONLY_PATHS = ["/login", "/register"];
const SETUP_PIN_PATH = "/setup-pin";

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

  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p));
  const isSetupPin = pathname.startsWith(SETUP_PIN_PATH);

  if (!payload) {
    // Not authenticated
    if (isProtected || isSetupPin) return redirect(res, "/login");
    return true;
  }

  if (!payload.pinSet) {
    // Authenticated but no PIN
    if (isProtected) return redirect(res, "/setup-pin");
    if (isAuthOnly) return redirect(res, "/setup-pin");
    return true; // allow /setup-pin
  }

  // Fully authenticated
  if (isAuthOnly || isSetupPin) return redirect(res, "/policies");
  return true;
}
