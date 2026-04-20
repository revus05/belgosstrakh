import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PayButton } from "./pay-button";
import { CheckCircle2, Clock, FileText, CalendarDays, Banknote } from "lucide-react";
import { TYPE_LABELS } from "@/lib/policy-pricing";

export const metadata = { title: "Счёт на оплату — Белгосстрах" };

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-BY", { day: "2-digit", month: "long", year: "numeric" });
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) redirect("/login");

  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      policy: {
        select: {
          name: true,
          type: true,
          number: true,
          userId: true,
          startDate: true,
          endDate: true,
          description: true,
        },
      },
    },
  });

  if (!invoice || invoice.policy.userId !== user.id) notFound();

  const isPaid = invoice.status === "PAID";
  const isOverdue = !isPaid && new Date() > invoice.dueDate;

  return (
    <div>
      <PageHeader
        title="Счёт на оплату"
        subtitle={isPaid ? "Оплачен" : isOverdue ? "Просрочен" : "Ожидает оплаты"}
      />

      <div className="p-4 pt-5 space-y-4">
        {/* Status banner */}
        {isPaid ? (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-800">Счёт оплачен</p>
              {invoice.paidAt && (
                <p className="text-xs text-green-700 mt-0.5">
                  {formatDate(invoice.paidAt)}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div
            className={`flex items-center gap-3 rounded-xl px-4 py-3 border ${
              isOverdue
                ? "bg-destructive/10 border-destructive/30"
                : "bg-orange-50 border-orange-200"
            }`}
          >
            <Clock
              className={`h-5 w-5 shrink-0 ${isOverdue ? "text-destructive" : "text-orange-500"}`}
            />
            <div>
              <p
                className={`text-sm font-semibold ${isOverdue ? "text-destructive" : "text-orange-800"}`}
              >
                {isOverdue ? "Срок оплаты истёк" : "Ожидает оплаты"}
              </p>
              <p className={`text-xs mt-0.5 ${isOverdue ? "text-destructive/80" : "text-orange-700"}`}>
                Срок до: {formatDate(invoice.dueDate)}
              </p>
            </div>
          </div>
        )}

        {/* Invoice details */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Детали счёта</h2>
              <Badge variant="outline" className="font-mono text-xs">
                {invoice.number}
              </Badge>
            </div>
            <Separator />
            <Row
              icon={<FileText className="h-4 w-4 text-muted-foreground" />}
              label="Полис"
              value={invoice.policy.name}
            />
            <Row
              icon={<FileText className="h-4 w-4 text-muted-foreground" />}
              label="Вид страхования"
              value={TYPE_LABELS[invoice.policy.type] ?? invoice.policy.type}
            />
            <Row
              icon={<FileText className="h-4 w-4 text-muted-foreground" />}
              label="Номер полиса"
              value={invoice.policy.number}
            />
            <Row
              icon={<CalendarDays className="h-4 w-4 text-muted-foreground" />}
              label="Период страхования"
              value={`${formatDate(invoice.policy.startDate)} — ${formatDate(invoice.policy.endDate)}`}
            />
            <Row
              icon={<CalendarDays className="h-4 w-4 text-muted-foreground" />}
              label="Срок оплаты"
              value={formatDate(invoice.dueDate)}
            />
          </CardContent>
        </Card>

        {/* Amount */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Banknote className="h-4 w-4 text-primary" />
              <p className="text-sm text-muted-foreground">Сумма к оплате</p>
            </div>
            <p className="text-3xl font-bold text-primary">
              {Number(invoice.amount).toLocaleString("ru-BY", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {invoice.currency}
            </p>
          </CardContent>
        </Card>

        {/* Pay button */}
        {!isPaid && <PayButton invoiceId={invoice.id} />}

        {isPaid && (
          <p className="text-xs text-center text-muted-foreground">
            Полис активирован и доступен в разделе «Мои полисы»
          </p>
        )}
      </div>
    </div>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  );
}
