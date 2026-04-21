import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function generateClaimNumber(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `ОБ-${y}${m}${day}-${rand}`;
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const claims = await prisma.claim.findMany({
    where: { userId: user.id },
    include: { policy: { select: { number: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(claims);
}

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { policyId, incidentType, incidentDate, location, description, phone } = body;

  if (!incidentType || !incidentDate || !description?.trim()) {
    return NextResponse.json({ error: "Не заполнены обязательные поля" }, { status: 400 });
  }

  const claim = await prisma.claim.create({
    data: {
      number: generateClaimNumber(),
      userId: user.id,
      policyId: policyId || null,
      incidentType,
      incidentDate: new Date(incidentDate),
      location: location || null,
      description,
      phone: phone || null,
      status: "PENDING",
    },
  });

  return NextResponse.json({ claimId: claim.id });
}
