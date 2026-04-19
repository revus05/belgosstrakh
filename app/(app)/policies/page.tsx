import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getUserFromToken } from "@/lib/auth";
import { PolicyCard, type PolicyData } from "@/components/policy-card";
import { FileX } from "lucide-react";

export const metadata = { title: "Мои полисы — Белгосстрах" };

export default async function PoliciesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return null;

  const rawPolicies = await prisma.policy.findMany({
    where: { userId: user.id },
    orderBy: { endDate: "asc" },
  });

  // Serialize Prisma types (Decimal → string, Date → ISO string)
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
  }));

  return (
    <div className="p-4 pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-1">Мои полисы</h1>
      <p className="text-muted-foreground text-sm mb-5">
        {policies.length > 0
          ? `${policies.length} ${pluralPolicies(policies.length)}`
          : "Нет полисов"}
      </p>

      {policies.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
          <FileX className="h-12 w-12 opacity-30" />
          <p className="text-sm">У вас нет страховых полисов</p>
          <p className="text-xs">Обратитесь в ближайшее отделение Белгосстрах</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {policies.map((policy) => (
            <PolicyCard key={policy.id} policy={policy} />
          ))}
        </div>
      )}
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
