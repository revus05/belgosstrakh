import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const payload = await verifyJwt(token);
  if (!payload) {
    return NextResponse.json({ error: "Недействительный токен" }, { status: 401 });
  }

  const userId = payload.userId as string;
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const policies = await prisma.policy.findMany({
    where: {
      userId,
      status: "ACTIVE",
      endDate: { lte: thirtyDaysFromNow },
    },
    select: { id: true, name: true, endDate: true, type: true },
  });

  return NextResponse.json({
    policies: policies.map((p) => ({
      id: p.id,
      name: p.name,
      endDate: p.endDate.toISOString(),
      type: p.type,
    })),
  });
}
