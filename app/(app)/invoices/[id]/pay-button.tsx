"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CreditCard, QrCode, LayoutGrid, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type PayMethod = "erip" | "qr" | "card-full";

const METHODS: { id: PayMethod; icon: React.ReactNode; label: string }[] = [
  { id: "erip", icon: <LayoutGrid className="h-4 w-4" />, label: "ЕРИП" },
  { id: "qr", icon: <QrCode className="h-4 w-4" />, label: "QR-код" },
  { id: "card-full", icon: <CreditCard className="h-4 w-4" />, label: "Данные карты" },
];

function formatCardNumber(value: string) {
  return value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return digits.slice(0, 2) + "/" + digits.slice(2);
  return digits;
}

function MockQR() {
  // Simple static QR-like SVG pattern
  const cells = [
    "1110111011101","1000100010001","1011101110101","1000100010001","1110111011101",
    "0000000000000","1010110101011","0101001010010","1100110011001","0010100101010",
    "1110111011101","1000100010001","1011101110101","1000100010001","1110111011101",
  ];
  const size = 13;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-44 h-44 mx-auto"
      shapeRendering="crispEdges"
    >
      {cells.map((row, y) =>
        row.split("").map((cell, x) =>
          cell === "1" ? (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />
          ) : null,
        ),
      )}
    </svg>
  );
}

export function PayButton({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<PayMethod>("erip");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Full card method
  const [fullCard, setFullCard] = useState({ number: "", expiry: "", cvv: "", name: "" });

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
      setSuccess(true);
      setTimeout(() => {
        router.push("/policies");
        router.refresh();
      }, 1800);
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button className="w-full h-12 text-base" onClick={() => setOpen(true)}>
        <CreditCard className="h-5 w-5 mr-2" />
        Оплатить
      </Button>

      <Dialog open={open} onOpenChange={(v) => { if (!loading) setOpen(v); }}>
        <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
          {success ? (
            <div className="flex flex-col items-center justify-center py-10 px-6 text-center gap-3">
              <CheckCircle2 className="h-14 w-14 text-green-500" />
              <p className="text-lg font-semibold">Оплата прошла успешно!</p>
              <p className="text-sm text-muted-foreground">Полис переведён в статус «Активен»</p>
            </div>
          ) : (
            <>
              <DialogHeader className="px-6 pt-6 pb-4">
                <DialogTitle>Способ оплаты</DialogTitle>
                <DialogDescription>Выберите удобный способ оплаты</DialogDescription>
              </DialogHeader>

              {/* Method tabs */}
              <div className="flex border-b border-border mx-6">
                {METHODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setMethod(m.id); setError(""); }}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium border-b-2 transition-colors ${
                      method === m.id
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m.icon}
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="px-6 py-5 space-y-4">
                {/* ERIP method */}
                {method === "erip" && (
                  <div className="space-y-4">
                    <div className="bg-muted/50 rounded-xl px-4 py-3 flex items-center gap-3">
                      <LayoutGrid className="h-8 w-8 text-primary shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Оплата через ЕРИП</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Доступно в интернет-банке, мобильном банке и на кассе
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {[
                        { step: "1", text: "Откройте приложение вашего банка или интернет-банкинг" },
                        { step: "2", text: "Перейдите в раздел ЕРИП → Страхование" },
                        { step: "3", text: "Выберите Белгосстрах → Оплата полиса" },
                        { step: "4", text: "Введите номер счёта и подтвердите сумму" },
                        { step: "5", text: "Подтвердите платёж" },
                      ].map(({ step, text }) => (
                        <div key={step} className="flex items-start gap-3">
                          <span className="shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center mt-0.5">
                            {step}
                          </span>
                          <p className="text-sm leading-snug">{text}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 space-y-1.5">
                      <p className="text-xs text-muted-foreground">Номер счёта для оплаты</p>
                      <p className="font-mono font-semibold tracking-widest text-base">
                        BGS-{invoiceId.slice(0, 8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                )}

                {/* QR method */}
                {method === "qr" && (
                  <div className="flex flex-col items-center gap-3">
                    <div className="rounded-xl border border-border p-4 bg-muted/30">
                      <MockQR />
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      Отсканируйте QR-код в приложении вашего банка
                    </p>
                    <div className="text-xs text-muted-foreground bg-muted rounded-lg px-3 py-2 w-full text-center font-mono">
                      BGS-{invoiceId.slice(0, 8).toUpperCase()}
                    </div>
                  </div>
                )}

                {/* Full card method */}
                {method === "card-full" && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="fc-number">Номер карты</Label>
                      <Input
                        id="fc-number"
                        inputMode="numeric"
                        placeholder="0000 0000 0000 0000"
                        value={fullCard.number}
                        onChange={(e) => setFullCard({ ...fullCard, number: formatCardNumber(e.target.value) })}
                        maxLength={19}
                        className="font-mono tracking-widest"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fc-name">Имя держателя</Label>
                      <Input
                        id="fc-name"
                        placeholder="IVAN IVANOV"
                        value={fullCard.name}
                        onChange={(e) => setFullCard({ ...fullCard, name: e.target.value.toUpperCase() })}
                        className="font-mono tracking-wider"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="fc-expiry">Срок действия</Label>
                        <Input
                          id="fc-expiry"
                          inputMode="numeric"
                          placeholder="MM/YY"
                          value={fullCard.expiry}
                          onChange={(e) => setFullCard({ ...fullCard, expiry: formatExpiry(e.target.value) })}
                          maxLength={5}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="fc-cvv">CVV/CVC</Label>
                        <Input
                          id="fc-cvv"
                          inputMode="numeric"
                          placeholder="•••"
                          type="password"
                          value={fullCard.cvv}
                          onChange={(e) => setFullCard({ ...fullCard, cvv: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                          maxLength={3}
                          className="font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2 text-center">
                    {error}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setOpen(false)}
                    disabled={loading}
                  >
                    Отмена
                  </Button>
                  <Button className="flex-1" onClick={handlePay} disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Оплатить
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
