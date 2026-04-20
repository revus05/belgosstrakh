"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PayButton({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/pay`, { method: "POST" });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Ошибка при оплате");
        return;
      }
      router.push("/policies");
      router.refresh();
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button className="w-full h-12 text-base" onClick={handlePay} disabled={loading}>
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
        ) : (
          <CreditCard className="h-5 w-5 mr-2" />
        )}
        Оплатить
      </Button>
      {error && (
        <p className="text-sm text-destructive text-center bg-destructive/10 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
