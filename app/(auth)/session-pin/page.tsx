"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PinInput } from "@/components/pin-input";

export default function SessionPinPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePinComplete = async (pin: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      if (res.ok) {
        router.push("/policies");
        router.refresh();
      } else {
        const body = await res.json();
        setError(body.error ?? "Неверный PIN-код");
      }
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-3">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Lock className="w-6 h-6 text-primary" />
          </div>
        </div>
        <CardTitle className="text-xl">Подтвердите личность</CardTitle>
        <CardDescription>Введите PIN-код для входа в приложение</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <PinInput
          key={error}
          onComplete={handlePinComplete}
          disabled={loading}
          error={!!error}
        />

        {loading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}

        {error && (
          <p className="text-destructive text-sm text-center">{error}</p>
        )}
      </CardContent>
    </Card>
  );
}
