"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PinInput } from "@/components/pin-input";

type Step = "enter" | "confirm";

export default function SetupPinPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("enter");
  const [firstPin, setFirstPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFirstPin = (pin: string) => {
    setFirstPin(pin);
    setStep("confirm");
    setError("");
  };

  const handleConfirmPin = async (pin: string) => {
    if (pin !== firstPin) {
      setError("PIN-коды не совпадают. Попробуйте снова.");
      setStep("enter");
      setFirstPin("");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/setup-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const body = await res.json();

      if (res.ok) {
        if (body.userId) localStorage.setItem("userId", body.userId);
        router.push("/policies");
        router.refresh();
      } else {
        setError(body.error ?? "Ошибка при сохранении PIN-кода");
        setStep("enter");
        setFirstPin("");
      }
    } catch {
      setError("Ошибка соединения с сервером");
      setStep("enter");
      setFirstPin("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-3">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
        </div>
        <CardTitle className="text-xl">Задайте PIN-код</CardTitle>
        <CardDescription>
          {step === "enter"
            ? "Придумайте 4-значный PIN-код для быстрого входа"
            : "Повторите PIN-код для подтверждения"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <div className="flex gap-2">
          {(["enter", "confirm"] as Step[]).map((s, i) => (
            <div
              key={s}
              className={`h-1.5 w-8 rounded-full transition-colors ${
                (step === "enter" && i === 0) || (step === "confirm" && i <= 1)
                  ? "bg-primary"
                  : "bg-border"
              }`}
            />
          ))}
        </div>

        <PinInput
          key={step} // remount on step change to reset values
          onComplete={step === "enter" ? handleFirstPin : handleConfirmPin}
          disabled={loading}
          error={!!error}
        />

        {loading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}

        {error && (
          <p className="text-destructive text-sm text-center">{error}</p>
        )}

        <p className="text-xs text-muted-foreground text-center">
          PIN-код используется для быстрого входа в приложение.
          <br />
          Не сообщайте его третьим лицам.
        </p>
      </CardContent>
    </Card>
  );
}
