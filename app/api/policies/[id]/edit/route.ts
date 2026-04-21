import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getUserFromToken } from "@/lib/auth";

export async function PATCH(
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
    const { insuredName, phone, email } = await req.json();

    // Verify policy belongs to user
    const policy = await prisma.policy.findUnique({
      where: { id },
    });

    if (!policy || policy.userId !== user.id) {
      return Response.json({ error: "Policy not found" }, { status: 404 });
    }

    // Update application data with new information
    const applicationData = {
      ...(typeof policy.applicationData === "object" &&
      policy.applicationData !== null
        ? policy.applicationData
        : {}),
      insuredName: insuredName || undefined,
      phone: phone || undefined,
      email: email || undefined,
      updatedAt: new Date().toISOString(),
    };

    const updated = await prisma.policy.update({
      where: { id },
      data: {
        applicationData: applicationData as any,
      },
    });

    return Response.json({ success: true, policy: updated });
  } catch (error) {
    console.error("Edit policy error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
