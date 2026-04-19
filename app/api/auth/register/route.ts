import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signJwt, COOKIE_OPTIONS } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) {
      return NextResponse.json(
        { error: "Такой адрес уже зарегистрирован" },
        { status: 409 },
      );
    }

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: await hashPassword(data.password),
        name: data.name || null,
        phone: data.phone || null,
      },
    });

    const token = await signJwt({ userId: user.id, email: user.email, pinSet: false });

    const response = NextResponse.json({ ok: true, redirectTo: "/setup-pin" });
    response.cookies.set("token", token, COOKIE_OPTIONS);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Некорректные данные", details: error.issues },
        { status: 400 },
      );
    }
    console.error("Register error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
