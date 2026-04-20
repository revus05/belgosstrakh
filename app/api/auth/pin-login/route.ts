import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, signJwt, COOKIE_OPTIONS, SESSION_COOKIE_OPTIONS } from "@/lib/auth";
import { pinLoginSchema } from "@/lib/validation";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, pin } = pinLoginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.pin || !user.pinSet) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    const pinMatch = await comparePassword(pin, user.pin);
    if (!pinMatch) {
      return NextResponse.json({ error: "Неверный PIN-код" }, { status: 401 });
    }

    const token = await signJwt({
      userId: user.id,
      email: user.email,
      pinSet: true,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set("token", token, COOKIE_OPTIONS);
    response.cookies.set("session", "1", SESSION_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
    }
    console.error("PIN login error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
