"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const INCIDENT_TYPES = [
  "ДТП (дорожно-транспортное происшествие)",
  "Угон транспортного средства",
  "Повреждение имущества",
  "Несчастный случай / травма",
  "Медицинский случай / болезнь",
  "Страховой случай при поездке за рубеж",
  "Смерть застрахованного",
  "Иное",
];

type Policy = { id: string; number: string; name: string };

function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  const steps = ["Страховой случай", "Обстоятельства", "Подтверждение"];
  return (
    <div className="flex items-center justify-center gap-0 px-4 py-4">
      {steps.map((label, i) => {
        const num = i + 1;
        const done = num < step;
        const active = num === step;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors",
                  done && "bg-primary text-white",
                  active && "bg-primary text-white ring-2 ring-primary/30",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <CheckCircle2 className="w-4 h-4" /> : num}
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium w-16 text-center leading-tight",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "h-px w-8 mb-4 mx-1 transition-colors",
                  done ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function NewClaimPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [data, setData] = useState({
    policyId: "",
    incidentType: "",
    incidentDate: "",
    location: "",
    description: "",
    phone: "",
  });

  const set = (key: string, val: string) =>
    setData((prev) => ({ ...prev, [key]: val }));

  useEffect(() => {
    fetch("/api/policies")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setPolicies(d))
      .catch(() => {});
  }, []);

  const step1Valid = !!data.incidentType && !!data.incidentDate;
  const step2Valid = !!data.description.trim();

  const selectedPolicy = policies.find((p) => p.id === data.policyId);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Ошибка при подаче обращения");
        return;
      }
      router.push("/claims");
      router.refresh();
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-4 pt-5 pb-0 border-b border-border/60 bg-gradient-to-b from-primary/[0.06] to-transparent">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() =>
              step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3) : router.back()
            }
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Image
            src="/logo.png"
            alt="Белгосстрах"
            width={100}
            height={28}
            className="h-6 w-auto object-contain opacity-90"
            priority
          />
        </div>
        <h1 className="text-xl font-bold leading-tight mb-1">Подать обращение</h1>
        <p className="text-xs text-muted-foreground pb-1">Заявление о страховом случае</p>
        <StepIndicator step={step} />
      </div>

      <div className="flex-1 px-4 pt-5 pb-24">
        {/* ── Step 1 ── */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="policyId">Полис (если известен)</Label>
              <Select
                id="policyId"
                value={data.policyId}
                onChange={(e) => set("policyId", e.target.value)}
              >
                <option value="">Не указан</option>
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · № {p.number}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-muted-foreground">Выберите полис, к которому относится случай</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="incidentType">
                Вид страхового случая <span className="text-destructive">*</span>
              </Label>
              <Select
                id="incidentType"
                value={data.incidentType}
                onChange={(e) => set("incidentType", e.target.value)}
              >
                <option value="" disabled>Выберите вид</option>
                {INCIDENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="incidentDate">
                Дата страхового случая <span className="text-destructive">*</span>
              </Label>
              <Input
                id="incidentDate"
                type="date"
                value={data.incidentDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => set("incidentDate", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* ── Step 2 ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="bg-muted/50 rounded-xl px-4 py-3 text-sm">
              <span className="font-medium">{data.incidentType}</span>
              {data.incidentDate && (
                <span className="text-muted-foreground">
                  {" "}· {new Date(data.incidentDate).toLocaleDateString("ru-BY")}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Место происшествия</Label>
              <Input
                id="location"
                value={data.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="г. Минск, ул. Ленина, 1"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">
                Описание обстоятельств <span className="text-destructive">*</span>
              </Label>
              <textarea
                id="description"
                value={data.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Опишите, что произошло, при каких обстоятельствах и каков ущерб…"
                rows={5}
                className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Контактный телефон</Label>
              <Input
                id="phone"
                type="tel"
                value={data.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+375 (29) 123-45-67"
              />
              <p className="text-xs text-muted-foreground">Для связи со специалистом</p>
            </div>
          </div>
        )}

        {/* ── Step 3 ── */}
        {step === 3 && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 space-y-3">
                <h2 className="font-semibold text-base">Сводка обращения</h2>
                <Row label="Вид случая" value={data.incidentType} />
                <Row
                  label="Дата случая"
                  value={new Date(data.incidentDate).toLocaleDateString("ru-BY")}
                />
                {selectedPolicy && (
                  <Row label="Полис" value={`${selectedPolicy.name} · № ${selectedPolicy.number}`} />
                )}
                {data.location && <Row label="Место" value={data.location} />}
                <Row label="Описание" value={data.description} />
                {data.phone && <Row label="Телефон" value={data.phone} />}
              </CardContent>
            </Card>

            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  После подачи обращению будет присвоен номер. Специалист свяжется с вами
                  для уточнения деталей в течение 3 рабочих дней.
                </p>
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground leading-relaxed px-1">
              Нажимая «Подать обращение», вы подтверждаете достоверность указанных сведений
              и согласие на их обработку в целях урегулирования страхового случая.
            </p>

            {error && (
              <p className="text-sm text-destructive text-center bg-destructive/10 rounded-lg px-4 py-2">
                {error}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom button */}
      <div className="fixed bottom-16 left-0 right-0 px-4 pb-4 pt-3 bg-background/95 backdrop-blur border-t border-border max-w-lg mx-auto">
        {step < 3 ? (
          <Button
            className="w-full"
            disabled={(step === 1 && !step1Valid) || (step === 2 && !step2Valid)}
            onClick={() => setStep((s) => (s + 1) as 2 | 3)}
          >
            Далее
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button className="w-full" onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Подать обращение
          </Button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm border-t border-border/50 pt-2.5 first:border-0 first:pt-0">
      <span className="text-muted-foreground shrink-0 max-w-[40%] leading-tight">{label}</span>
      <span className="font-medium text-right leading-tight break-words max-w-[58%]">{value}</span>
    </div>
  );
}
