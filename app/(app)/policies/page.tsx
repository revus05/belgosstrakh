import Link from "next/link";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getUserFromToken } from "@/lib/auth";
import { PolicyCard, type PolicyData } from "@/components/policy-card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { FileX, Plus } from "lucide-react";

export const metadata = { title: "Мои полисы — Белгосстрах" };

export default async function PoliciesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return null;

  const rawPolicies = await prisma.policy.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { invoice: { select: { id: true } } },
  });

  const policies: PolicyData[] = rawPolicies.map((p) => ({
    id: p.id,
    number: p.number,
    name: p.name,
    type: p.type,
    description: p.description,
    price: p.price.toString(),
    currency: p.currency,
    startDate: p.startDate.toISOString(),
    endDate: p.endDate.toISOString(),
    status: p.status,
    invoiceId: p.invoice?.id ?? null,
  }));

  const active = policies.filter((p) => p.status === "ACTIVE" || p.status === "PENDING");
  const inactive = policies.filter((p) => p.status !== "ACTIVE" && p.status !== "PENDING");

  return (
    <div>
      <PageHeader
        title="Мои полисы"
        subtitle={
          policies.length > 0
            ? `${policies.length} ${pluralPolicies(policies.length)}`
            : "Нет полисов"
        }
      />

      <div className="p-4 pt-4 space-y-3">
        <Button asChild className="w-full" variant="default">
          <Link href="/policies/new">
            <Plus className="h-4 w-4 mr-2" />
            Оформить полис
          </Link>
        </Button>

        {policies.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-14 text-muted-foreground">
            <FileX className="h-12 w-12 opacity-30" />
            <p className="text-sm">У вас нет страховых полисов</p>
            <p className="text-xs text-center">Нажмите «Оформить полис», чтобы подать заявку</p>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <div className="space-y-3">
                {active.map((policy) => (
                  <PolicyCard key={policy.id} policy={policy} />
                ))}
              </div>
            )}

            {inactive.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-1">
                  Архив
                </p>
                {inactive.map((policy) => (
                  <PolicyCard key={policy.id} policy={policy} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function pluralPolicies(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return "полисов";
  if (mod10 === 1) return "полис";
  if (mod10 >= 2 && mod10 <= 4) return "полиса";
  return "полисов";
}
