"use client";

import { Banknote, CalendarDays, Clock, CreditCard } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PolicyData = {
  id: string;
  number: string;
  name: string;
  type: string;
  description: string | null;
  price: string;
  currency: string;
  startDate: string;
  endDate: string;
  status: string;
  invoiceId?: string | null;
};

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

function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return "дней";
  if (mod10 === 1) return "день";
  if (mod10 >= 2 && mod10 <= 4) return "дня";
  return "дней";
}

export function PolicyCard({ policy }: { policy: PolicyData }) {
  const days = daysLeft(policy.endDate);
  const isExpiringSoon = policy.status === "ACTIVE" && days <= 30 && days > 0;
  const isExpired = policy.status === "EXPIRED" || days <= 0;
  const isPending = policy.status === "PENDING";

  const cardContent = (
    <Card
      className={cn(
        "overflow-hidden border transition-shadow hover:shadow-md py-0 gap-1",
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
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="font-semibold text-base leading-tight">
              {policy.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              № {policy.number}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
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
              className={cn(
                "text-xs",
                isPending && "border-primary/50 text-primary",
              )}
            >
              {STATUS_LABELS[policy.status] ?? policy.status}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {TYPE_LABELS[policy.type] ?? policy.type}
            </Badge>
          </div>
        </div>

        {policy.description && (
          <p className="text-sm text-muted-foreground mb-3">
            {policy.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-1.5 text-sm">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {formatDate(policy.startDate)} — {formatDate(policy.endDate)}
            </span>
          </div>
          <div className="flex items-center gap-1 font-semibold text-primary">
            <Banknote className="h-4 w-4" />
            <span>
              {Number(policy.price).toLocaleString("ru-BY", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {policy.currency}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (isPending && policy.invoiceId) {
    return (
      <div className="space-y-2">
        <Link href={`/policies/${policy.id}`} className="block">
          {cardContent}
        </Link>
        <Button asChild size="sm" className="w-full">
          <Link href={`/invoices/${policy.invoiceId}`}>
            <CreditCard className="h-4 w-4 mr-2" />
            Перейти к оплате
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <Link href={`/policies/${policy.id}`} className="block">
      {cardContent}
    </Link>
  );
}
