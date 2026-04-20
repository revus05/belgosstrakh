import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { policy: { select: { userId: true } } },
  });

  if (!invoice || invoice.policy.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (invoice.status !== "PENDING") {
    return NextResponse.json({ error: "Invoice already processed" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.invoice.update({
      where: { id },
      data: { status: "PAID", paidAt: new Date() },
    }),
    prisma.policy.update({
      where: { id: invoice.policyId },
      data: { status: "ACTIVE" },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
