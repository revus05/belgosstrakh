import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CalendarDays, Banknote, Clock } from "lucide-react";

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
  PENDING: "Ожидает",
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

  return (
    <Card
      className={cn(
        "overflow-hidden border transition-shadow hover:shadow-md",
        isExpiringSoon && "border-orange-400",
        isExpired && "opacity-70",
      )}
    >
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
            <h3 className="font-semibold text-base leading-tight">{policy.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">№ {policy.number}</p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge
              variant={
                policy.status === "ACTIVE"
                  ? "default"
                  : policy.status === "EXPIRED"
                    ? "secondary"
                    : "outline"
              }
              className="text-xs"
            >
              {STATUS_LABELS[policy.status] ?? policy.status}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {TYPE_LABELS[policy.type] ?? policy.type}
            </Badge>
          </div>
        </div>

        {policy.description && (
          <p className="text-sm text-muted-foreground mb-3">{policy.description}</p>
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
}
