import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calculatePrice,
  getPeriodMonths,
  generatePolicyNumber,
  generateInvoiceNumber,
  buildPolicyName,
} from "@/lib/policy-pricing";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const policies = await prisma.policy.findMany({
    where: { userId: user.id, status: { in: ["ACTIVE"] } },
    orderBy: { createdAt: "desc" },
    select: { id: true, number: true, name: true, type: true },
  });

  return NextResponse.json(policies);
}

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: Record<string, string> = await req.json();
  const { type, period, insuredName, ...applicationData } = body;

  if (!type || !period || !insuredName?.trim()) {
    return NextResponse.json({ error: "Не заполнены обязательные поля" }, { status: 400 });
  }

  const price = calculatePrice(type, period);
  const months = getPeriodMonths(period);

  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + months);

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 7);

  const name = buildPolicyName(type, { insuredName, ...applicationData });
  const description = `Страхователь: ${insuredName}`;

  const { invoice } = await prisma.$transaction(async (tx) => {
    const policy = await tx.policy.create({
      data: {
        number: generatePolicyNumber(type),
        name,
        type: type as never,
        description,
        price,
        startDate,
        endDate,
        status: "PENDING",
        userId: user.id,
        applicationData: { insuredName, ...applicationData },
      },
    });

    const inv = await tx.invoice.create({
      data: {
        number: generateInvoiceNumber(),
        policyId: policy.id,
        amount: price,
        dueDate,
        status: "PENDING",
      },
    });

    return { policy, invoice: inv };
  });

  return NextResponse.json({ invoiceId: invoice.id });
}
