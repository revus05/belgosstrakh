import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { comparePassword, verifyJwt, SESSION_COOKIE_OPTIONS } from "@/lib/auth";
import { pinSchema } from "@/lib/validation";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const payload = await verifyJwt(token);
  if (!payload || !payload.pinSet) {
    return NextResponse.json({ error: "Недействительный токен" }, { status: 401 });
  }

  try {
    const { pin } = pinSchema.parse(await req.json());

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || !user.pin) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    const pinMatch = await comparePassword(pin, user.pin);
    if (!pinMatch) {
      return NextResponse.json({ error: "Неверный PIN-код" }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set("session", "1", SESSION_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
    }
    console.error("Verify PIN error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
