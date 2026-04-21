import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getUserFromToken } from "@/lib/auth";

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

    // Verify policy belongs to user
    const policy = await prisma.policy.findUnique({
      where: { id },
      include: { invoice: true },
    });

    if (!policy || policy.userId !== user.id) {
      return Response.json({ error: "Policy not found" }, { status: 404 });
    }

    if (policy.status === "CANCELLED") {
      return Response.json(
        { error: "Policy is already cancelled" },
        { status: 400 }
      );
    }

    if (policy.status === "EXPIRED") {
      return Response.json(
        { error: "Expired policies cannot be cancelled" },
        { status: 400 }
      );
    }

    // Update policy status to CANCELLED
    const updated = await prisma.policy.update({
      where: { id },
      data: {
        status: "CANCELLED",
        applicationData: {
          ...(typeof policy.applicationData === "object" &&
          policy.applicationData !== null
            ? policy.applicationData
            : {}),
          cancelledAt: new Date().toISOString(),
          reason: "Terminated by insured",
        } as any,
      },
    });

    // If there's a pending invoice, cancel it too
    if (policy.invoice && policy.invoice.status === "PENDING") {
      await prisma.invoice.update({
        where: { id: policy.invoice.id },
        data: { status: "CANCELLED" },
      });
    }

    return Response.json({ success: true, policy: updated });
  } catch (error) {
    console.error("Cancel policy error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
