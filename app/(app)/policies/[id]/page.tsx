import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  Clock,
  CreditCard,
  FileText,
} from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { PolicyActions } from "@/components/policy-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata = { title: "Детали полиса — Белгосстрах" };

interface PolicyDetailsPageProps {
  params: Promise<{ id: string }>;
}

const TYPE_LABELS: Record<string, string> = {
  OSAGO: "ОСАГО",
  KASKO: "КАСКО",
  LIFE: "Страхование жизни",
  MEDICAL: "Медицинское",
  PROPERTY: "Имущество",
  TRAVEL: "Путешествия",
  ACCIDENT: "Несчастный случай",
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Активен",
  EXPIRED: "Истёк",
  CANCELLED: "Отменён",
  PENDING: "Ожидает оплаты",
};

function daysLeft(isoDate: string): number {
  return Math.ceil((new Date(isoDate).getTime() - Date.now()) / 86_400_000);
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("ru-BY", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("ru-BY", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return "дней";
  if (mod10 === 1) return "день";
  if (mod10 >= 2 && mod10 <= 4) return "дня";
  return "дней";
}

export default async function PolicyDetailsPage({
  params,
}: PolicyDetailsPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return null;

  const policy = await prisma.policy.findUnique({
    where: { id },
    include: { invoice: true },
  });

  if (!policy || policy.userId !== user.id) {
    notFound();
  }

  const days = daysLeft(policy.endDate.toISOString());
  const isExpiringSoon = policy.status === "ACTIVE" && days <= 30 && days > 0;
  const isExpired = policy.status === "EXPIRED" || days <= 0;
  const isPending = policy.status === "PENDING";

  return (
    <div>
      <PageHeader title={policy.name} subtitle={`№ ${policy.number}`} />

      <div className="p-4 space-y-4">
        {/* Back button */}
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/policies">
            <ArrowLeft className="h-4 w-4 mr-2" />К списку полисов
          </Link>
        </Button>

        {/* Main info card */}
        <Card
          className={cn(
            "overflow-hidden border py-0 gap-0",
            isExpiringSoon && "border-orange-400",
            isPending && "border-primary/40",
            isExpired && "opacity-70",
          )}
        >
          {isPending && (
            <div className="bg-primary/8 px-4 py-2 flex items-center gap-2 border-b border-primary/20">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-primary">
                Ожидает оплаты
              </span>
            </div>
          )}
          {isExpiringSoon && (
            <div className="bg-orange-50 px-4 py-2 flex items-center gap-2 border-b border-orange-200">
              <Clock className="h-3.5 w-3.5 text-orange-500" />
              <span className="text-xs font-medium text-orange-700">
                Истекает через {days} {pluralDays(days)}
              </span>
            </div>
          )}
          <CardContent className="p-4 space-y-4">
            {/* Status and type badges */}
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={
                  policy.status === "ACTIVE"
                    ? "default"
                    : policy.status === "PENDING"
                      ? "outline"
                      : policy.status === "EXPIRED"
                        ? "secondary"
                        : "outline"
                }
                className={cn(isPending && "border-primary/50 text-primary")}
              >
                {STATUS_LABELS[policy.status] ?? policy.status}
              </Badge>
              <Badge variant="outline">
                {TYPE_LABELS[policy.type] ?? policy.type}
              </Badge>
            </div>

            {/* Description */}
            {policy.description && (
              <p className="text-sm text-muted-foreground">
                {policy.description}
              </p>
            )}

            {/* Date range */}
            <div className="flex items-center gap-2 text-sm pt-2 border-t">
              <CalendarDays className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">
                  Период действия
                </div>
                <div className="font-medium">
                  {formatDate(policy.startDate.toISOString())} —{" "}
                  {formatDate(policy.endDate.toISOString())}
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2 text-sm">
              <Banknote className="h-4 w-4 text-primary shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">
                  Стоимость полиса
                </div>
                <div className="font-semibold text-primary">
                  {Number(policy.price).toLocaleString("ru-BY", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {policy.currency}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional details */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Основная информация</h3>
          <Card>
            <CardContent className="px-4 space-y-3">
              <div className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-sm text-muted-foreground">
                  Номер полиса
                </span>
                <span className="font-medium">{policy.number}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-sm text-muted-foreground">
                  Тип страхования
                </span>
                <span className="font-medium">
                  {TYPE_LABELS[policy.type] ?? policy.type}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-sm text-muted-foreground">Статус</span>
                <Badge
                  variant={
                    policy.status === "ACTIVE"
                      ? "default"
                      : policy.status === "PENDING"
                        ? "outline"
                        : "secondary"
                  }
                  className="text-xs"
                >
                  {STATUS_LABELS[policy.status] ?? policy.status}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-sm text-muted-foreground">Создан</span>
                <span className="text-sm">
                  {formatDateTime(policy.createdAt.toISOString())}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action buttons */}
        <PolicyActions
          policyId={policy.id}
          policyNumber={policy.number}
          status={policy.status}
          endDate={policy.endDate.toISOString()}
        />

        {/* Invoice section */}
        {isPending && policy.invoice && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Оплата</h3>
            <Card className="border-primary/40">
              <CardContent className="p-4 space-y-3 py-0">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">
                    Номер счёта
                  </span>
                  <span className="font-medium">{policy.invoice.number}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">
                    Сумма к оплате
                  </span>
                  <span className="font-semibold text-primary">
                    {Number(policy.invoice.amount).toLocaleString("ru-BY", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    {policy.invoice.currency}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">
                    Срок оплаты
                  </span>
                  <span className="text-sm">
                    {formatDate(policy.invoice.dueDate.toISOString())}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Статус</span>
                  <Badge
                    variant={
                      policy.invoice.status === "PAID" ? "default" : "outline"
                    }
                    className="text-xs"
                  >
                    {policy.invoice.status === "PAID"
                      ? "Оплачено"
                      : "Ожидает оплаты"}
                  </Badge>
                </div>
                {policy.invoice.status === "PENDING" && (
                  <Button asChild className="w-full mt-3">
                    <Link href={`/invoices/${policy.invoice.id}`}>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Перейти к оплате
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Documents section placeholder */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Документы</h3>
          <Card>
            <CardContent className="px-4">
              <div className="flex items-center gap-3 py-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                <FileText className="h-4 w-4 shrink-0" />
                <div className="text-sm">Полисный лист (PDF)</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
