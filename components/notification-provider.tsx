"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type ExpiringPolicy = {
  id: string;
  name: string;
  endDate: string;
};

function daysLeft(isoDate: string): number {
  return Math.ceil((new Date(isoDate).getTime() - Date.now()) / 86_400_000);
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { policies: ExpiringPolicy[] } | null) => {
        if (!data?.policies?.length) return;
        data.policies.forEach((policy) => {
          const days = daysLeft(policy.endDate);
          toast.warning(`Полис «${policy.name}» скоро истекает`, {
            description:
              days > 0
                ? `Осталось ${days} ${pluralDays(days)}`
                : "Срок действия истёк",
            duration: 10_000,
          });
        });
      })
      .catch(() => {});
  }, []);

  return <>{children}</>;
}

function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return "дней";
  if (mod10 === 1) return "день";
  if (mod10 >= 2 && mod10 <= 4) return "дня";
  return "дней";
}
