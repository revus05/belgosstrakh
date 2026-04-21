import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getUserFromToken } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardList, Plus, CalendarDays } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Обращения — Белгосстрах" };

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Подана",
  IN_REVIEW: "Рассматривается",
  APPROVED: "Одобрена",
  REJECTED: "Отклонена",
};

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  PENDING: "outline",
  IN_REVIEW: "secondary",
  APPROVED: "default",
  REJECTED: "destructive",
};

function plural(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return "обращений";
  if (mod10 === 1) return "обращение";
  if (mod10 >= 2 && mod10 <= 4) return "обращения";
  return "обращений";
}

export default async function ClaimsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return null;

  const claims = await prisma.claim.findMany({
    where: { userId: user.id },
    include: { policy: { select: { number: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="Обращения"
        subtitle={
          claims.length > 0
            ? `${claims.length} ${plural(claims.length)}`
            : "Нет обращений"
        }
      />

      <div className="p-4 pt-4 space-y-3">
        <Button asChild className="w-full">
          <Link href="/claims/new">
            <Plus className="h-4 w-4 mr-2" />
            Подать обращение
          </Link>
        </Button>

        {claims.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-14 text-muted-foreground">
            <ClipboardList className="h-12 w-12 opacity-30" />
            <p className="text-sm">У вас нет обращений</p>
            <p className="text-xs text-center max-w-[220px]">
              При наступлении страхового случая подайте онлайн-заявление
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => (
              <Card key={claim.id} className="overflow-hidden border transition-shadow hover:shadow-md py-0">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm leading-tight">{claim.incidentType}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">№ {claim.number}</p>
                    </div>
                    <Badge variant={STATUS_VARIANTS[claim.status]} className="shrink-0 text-xs">
                      {STATUS_LABELS[claim.status]}
                    </Badge>
                  </div>

                  {claim.policy && (
                    <p className="text-xs text-muted-foreground mb-1">
                      Полис: {claim.policy.name} · № {claim.policy.number}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-2 border-t border-border/50">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>
                      Случай:{" "}
                      {new Date(claim.incidentDate).toLocaleDateString("ru-BY", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                    <span className="text-border">·</span>
                    <span>
                      Подана:{" "}
                      {new Date(claim.createdAt).toLocaleDateString("ru-BY", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
