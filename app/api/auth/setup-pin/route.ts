import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyJwt, hashPassword, signJwt, COOKIE_OPTIONS, SESSION_COOKIE_OPTIONS } from "@/lib/auth";
import { pinSchema } from "@/lib/validation";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const payload = await verifyJwt(token);
  if (!payload) {
    return NextResponse.json({ error: "Недействительный токен" }, { status: 401 });
  }

  try {
    const { pin } = pinSchema.parse(await req.json());

    const hashedPin = await hashPassword(pin);

    await prisma.user.update({
      where: { id: payload.userId },
      data: { pin: hashedPin, pinSet: true },
    });

    // Issue new JWT with pinSet: true
    const newToken = await signJwt({
      userId: payload.userId,
      email: payload.email,
      pinSet: true,
    });

    const response = NextResponse.json({ ok: true, userId: payload.userId });
    response.cookies.set("token", newToken, COOKIE_OPTIONS);
    response.cookies.set("session", "1", SESSION_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Некорректный PIN-код" }, { status: 400 });
    }
    console.error("Setup PIN error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
