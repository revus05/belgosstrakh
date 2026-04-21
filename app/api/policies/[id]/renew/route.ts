import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getUserFromToken } from "@/lib/auth";
import { calculatePrice } from "@/lib/policy-pricing";

const PERIOD_DAYS: Record<string, number> = {
  "1m": 30,
  "3m": 90,
  "6m": 180,
  "1y": 365,
  "2y": 730,
};

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    const user = await getUserFromToken(token);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { period } = await req.json();

    if (!period || !PERIOD_DAYS[period]) {
      return Response.json({ error: "Invalid period" }, { status: 400 });
    }

    // Verify policy belongs to user
    const policy = await prisma.policy.findUnique({
      where: { id },
      include: { invoice: true },
    });

    if (!policy || policy.userId !== user.id) {
      return Response.json({ error: "Policy not found" }, { status: 404 });
    }

    if (policy.status !== "ACTIVE" && policy.status !== "PENDING") {
      return Response.json(
        { error: "Only active policies can be renewed" },
        { status: 400 }
      );
    }

    // Calculate new dates
    const newStartDate = new Date(policy.endDate);
    const newEndDate = new Date(newStartDate);
    newEndDate.setDate(newEndDate.getDate() + PERIOD_DAYS[period]);

    // Calculate price
    const price = calculatePrice(policy.type, period);

    // Create new invoice for renewal
    const invoiceNumber = `RNW-${policy.number}-${Date.now()}`;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const invoice = await prisma.invoice.create({
      data: {
        number: invoiceNumber,
        amount: price,
        currency: policy.currency,
        dueDate,
        policyId: id,
      },
    });

    return Response.json({
      success: true,
      invoiceId: invoice.id,
    });
  } catch (error) {
    console.error("Renew policy error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
