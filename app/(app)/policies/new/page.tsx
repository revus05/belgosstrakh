"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { PERIODS, TYPE_LABELS, calculatePrice } from "@/lib/policy-pricing";

// ─── Field definitions ────────────────────────────────────────────────────────

type FieldDef = {
  id: string;
  label: string;
  type: "text" | "date" | "select";
  placeholder?: string;
  options?: string[];
  hint?: string;
  required?: boolean;
};

const STEP2_FIELDS: Record<string, FieldDef[]> = {
  OSAGO: [
    { id: "vehicleMake", label: "Марка автомобиля", type: "text", placeholder: "Toyota", required: true },
    { id: "vehicleModel", label: "Модель автомобиля", type: "text", placeholder: "Camry", required: true },
    { id: "vehicleYear", label: "Год выпуска", type: "text", placeholder: "2020", required: true },
    { id: "vehicleRegNumber", label: "Регистрационный номер ТС", type: "text", placeholder: "1 ААА 123-7", required: true, hint: "Формат: 1 ААА 123-7" },
    { id: "vinNumber", label: "VIN-номер", type: "text", placeholder: "JT2BF22K100123456", required: true, hint: "17 символов, указан в СТС и ПТС" },
    { id: "driverLicense", label: "Серия и номер водительского удостоверения", type: "text", placeholder: "БИ 123456", required: true },
    { id: "passportSeries", label: "Серия и номер паспорта страхователя", type: "text", placeholder: "МВ 1234567", required: true },
  ],
  KASKO: [
    { id: "vehicleMake", label: "Марка автомобиля", type: "text", placeholder: "Toyota", required: true },
    { id: "vehicleModel", label: "Модель автомобиля", type: "text", placeholder: "Camry", required: true },
    { id: "vehicleYear", label: "Год выпуска", type: "text", placeholder: "2020", required: true },
    { id: "vehicleRegNumber", label: "Регистрационный номер ТС", type: "text", placeholder: "1 ААА 123-7", required: true },
    { id: "vinNumber", label: "VIN-номер", type: "text", placeholder: "JT2BF22K100123456", required: true, hint: "17 символов" },
    { id: "driverLicense", label: "Серия и номер водительского удостоверения", type: "text", placeholder: "БИ 123456", required: true },
    { id: "passportSeries", label: "Серия и номер паспорта страхователя", type: "text", placeholder: "МВ 1234567", required: true },
    { id: "vehicleValue", label: "Оценочная стоимость автомобиля (BYN)", type: "text", placeholder: "45 000", required: true },
    { id: "hasAlarm", label: "Наличие охранной сигнализации", type: "select", options: ["Да", "Нет"], required: true },
  ],
  LIFE: [
    { id: "passportSeries", label: "Серия и номер паспорта застрахованного", type: "text", placeholder: "МВ 1234567", required: true },
    { id: "birthDate", label: "Дата рождения застрахованного", type: "date", required: true },
    { id: "coverageAmount", label: "Страховая сумма", type: "select", options: ["10 000 BYN", "25 000 BYN", "50 000 BYN", "100 000 BYN"], required: true },
    { id: "beneficiary", label: "Выгодоприобретатель (ФИО)", type: "text", placeholder: "Иванова Мария Петровна", hint: "Лицо, получающее выплату", required: false },
  ],
  MEDICAL: [
    { id: "passportSeries", label: "Серия и номер паспорта застрахованного", type: "text", placeholder: "МВ 1234567", required: true },
    { id: "birthDate", label: "Дата рождения застрахованного", type: "date", required: true },
    { id: "hasChronicDiseases", label: "Наличие хронических заболеваний", type: "select", options: ["Нет", "Да"], required: true },
    { id: "treatmentType", label: "Вид медицинской помощи", type: "select", options: ["Амбулаторное лечение", "Стационарное лечение", "Амбулаторное и стационарное"], required: true },
    { id: "coverageAmount", label: "Страховая сумма", type: "select", options: ["5 000 BYN", "10 000 BYN", "25 000 BYN", "50 000 BYN"], required: true },
  ],
  PROPERTY: [
    { id: "propertyAddress", label: "Адрес объекта страхования", type: "text", placeholder: "г. Минск, ул. Ленина, 1, кв. 5", required: true },
    { id: "propertyType", label: "Тип имущества", type: "select", options: ["Квартира", "Жилой дом", "Дача", "Гараж"], required: true },
    { id: "constructionYear", label: "Год постройки", type: "text", placeholder: "1995", required: true },
    { id: "propertyArea", label: "Площадь объекта (м²)", type: "text", placeholder: "65", required: true },
    { id: "coverageAmount", label: "Страховая сумма", type: "select", options: ["20 000 BYN", "50 000 BYN", "100 000 BYN", "200 000 BYN", "500 000 BYN"], required: true },
    { id: "passportSeries", label: "Серия и номер паспорта страхователя", type: "text", placeholder: "МВ 1234567", required: true },
  ],
  TRAVEL: [
    { id: "passportSeries", label: "Серия и номер заграничного паспорта", type: "text", placeholder: "PP МВ 1234567", required: true },
    { id: "birthDate", label: "Дата рождения застрахованного", type: "date", required: true },
    { id: "destinationCountry", label: "Страна назначения", type: "text", placeholder: "Германия", required: true },
    { id: "travelPurpose", label: "Цель поездки", type: "select", options: ["Туризм", "Деловая поездка", "Учёба", "Транзит"], required: true },
    { id: "travelersCount", label: "Количество застрахованных", type: "select", options: ["1", "2", "3", "4", "5 и более"], required: true },
    { id: "coverageAmount", label: "Страховое покрытие", type: "select", options: ["30 000 EUR", "50 000 EUR", "100 000 EUR"], required: true },
  ],
  ACCIDENT: [
    { id: "passportSeries", label: "Серия и номер паспорта застрахованного", type: "text", placeholder: "МВ 1234567", required: true },
    { id: "birthDate", label: "Дата рождения застрахованного", type: "date", required: true },
    { id: "occupation", label: "Профессия / вид деятельности", type: "text", placeholder: "Инженер-механик", required: true },
    { id: "occupationRisk", label: "Класс профессионального риска", type: "select", options: ["Низкий — офисная работа", "Средний — торговля, сфера услуг", "Высокий — производство, склад", "Особый — строительство, транспорт"], required: true },
    { id: "coverageAmount", label: "Страховая сумма", type: "select", options: ["5 000 BYN", "10 000 BYN", "25 000 BYN", "50 000 BYN"], required: true },
  ],
};

const RULES_PDFS: Record<string, { label: string; url: string }> = {
  OSAGO: {
    label: "Правила №72 — ГО владельцев автотранспортных средств",
    url: "https://bgs.by/files/up/0000034/new72.pdf",
  },
  KASKO: {
    label: "Правила №23 — страхование наземных транспортных средств",
    url: "https://bgs.by/files/up/0000024/pravila230525.pdf",
  },
  LIFE: {
    label: "Правила №8 — страхование от несчастных случаев и заболеваний",
    url: "https://bgs.by/files/mp8.pdf",
  },
  MEDICAL: {
    label: "Правила №1 — добровольное страхование медицинских расходов",
    url: "https://bgs.by/files/up/0000082/Pravila_1_10022025.pdf",
  },
  PROPERTY: {
    label: "Правила №32 — страхование имущества граждан",
    url: "https://bgs.by/files/up/0000101/pravila320108.pdf",
  },
  TRAVEL: {
    label: "Правила №14 — страхование туристов, выезжающих за рубеж",
    url: "https://bgs.by/files/up/0001325/\u041f\u0440\u0430\u0432\u0438\u043b\u0430 14 \u0441 01.11.2025.pdf",
  },
  ACCIDENT: {
    label: "Правила №8 — страхование от несчастных случаев и заболеваний",
    url: "https://bgs.by/files/mp8.pdf",
  },
};

const TYPE_DESCRIPTIONS: Record<string, string> = {
  OSAGO: "Обязательное страхование гражданской ответственности владельцев ТС",
  KASKO: "Добровольное страхование автомобиля от угона и ущерба",
  LIFE: "Накопительное страхование жизни с выплатой при наступлении страхового случая",
  MEDICAL: "Добровольное медицинское страхование на амбулаторное и стационарное лечение",
  PROPERTY: "Страхование квартиры, дома или иного имущества от рисков повреждения",
  TRAVEL: "Страхование путешественников при выезде за рубеж",
  ACCIDENT: "Страхование от несчастных случаев на производстве и в быту",
};

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  const steps = ["Тип и период", "Сведения", "Подтверждение"];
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

// ─── Main page ────────────────────────────────────────────────────────────────

export default function NewPolicyPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [data, setData] = useState<Record<string, string>>({
    type: "",
    period: "1y",
    insuredName: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key: string, val: string) =>
    setData((prev) => ({ ...prev, [key]: val }));

  const fields = STEP2_FIELDS[data.type] ?? [];
  const price = data.type && data.period ? calculatePrice(data.type, data.period) : 0;
  const periodLabel = PERIODS.find((p) => p.id === data.period)?.label ?? "";

  // ── Validation ──
  const step1Valid = !!data.type && !!data.period && !!data.insuredName.trim();
  const step2Valid = fields
    .filter((f) => f.required)
    .every((f) => !!data[f.id]?.trim());

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Ошибка при отправке заявки");
        return;
      }
      const { invoiceId } = await res.json();
      router.push(`/invoices/${invoiceId}`);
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
            onClick={() => (step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3) : router.back())}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Image src="/logo.png" alt="Белгосстрах" width={100} height={28} className="h-6 w-auto object-contain opacity-90" priority />
        </div>
        <h1 className="text-xl font-bold leading-tight mb-1">Оформление полиса</h1>
        <p className="text-xs text-muted-foreground mb-0 pb-1">Заполните анкету — займёт 2 минуты</p>
        <StepIndicator step={step} />
      </div>

      <div className="flex-1 px-4 pt-5 pb-24">
        {/* ── Step 1 ── */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="type">Вид страхования <span className="text-destructive">*</span></Label>
              <Select
                id="type"
                value={data.type}
                onChange={(e) => set("type", e.target.value)}
              >
                <option value="" disabled>Выберите вид страхования</option>
                {Object.entries(TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </Select>
              {data.type && (
                <p className="text-xs text-muted-foreground mt-1">{TYPE_DESCRIPTIONS[data.type]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="period">Срок страхования <span className="text-destructive">*</span></Label>
              <Select
                id="period"
                value={data.period}
                onChange={(e) => set("period", e.target.value)}
              >
                {PERIODS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="insuredName">ФИО страхователя <span className="text-destructive">*</span></Label>
              <Input
                id="insuredName"
                value={data.insuredName}
                onChange={(e) => set("insuredName", e.target.value)}
                placeholder="Иванов Иван Иванович"
              />
              <p className="text-xs text-muted-foreground">Как указано в паспорте</p>
            </div>

            {data.type && data.period && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Предварительная стоимость</p>
                  <p className="text-2xl font-bold text-primary">
                    {price.toLocaleString("ru-BY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BYN
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">за {periodLabel}</p>
                </CardContent>
              </Card>
            )}

            {data.type && RULES_PDFS[data.type] && (
              <div className="rounded-xl border border-border bg-muted/30 px-4 py-3.5 flex items-start gap-3">
                <FileText className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-snug">Правила страхования</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                    {RULES_PDFS[data.type].label}
                  </p>
                  <a
                    href={RULES_PDFS[data.type].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-primary hover:underline"
                  >
                    Открыть PDF
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Step 2 ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="bg-muted/50 rounded-xl px-4 py-3 text-sm">
              <span className="font-medium">{TYPE_LABELS[data.type]}</span>
              <span className="text-muted-foreground"> · {periodLabel}</span>
            </div>

            {fields.map((field) => (
              <div key={field.id} className="space-y-1.5">
                <Label htmlFor={field.id}>
                  {field.label}
                  {field.required && <span className="text-destructive ml-0.5">*</span>}
                </Label>
                {field.type === "select" ? (
                  <Select
                    id={field.id}
                    value={data[field.id] ?? ""}
                    onChange={(e) => set(field.id, e.target.value)}
                  >
                    <option value="" disabled>Выберите…</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id={field.id}
                    type={field.type}
                    value={data[field.id] ?? ""}
                    onChange={(e) => set(field.id, e.target.value)}
                    placeholder={field.placeholder}
                  />
                )}
                {field.hint && (
                  <p className="text-xs text-muted-foreground">{field.hint}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Step 3 ── */}
        {step === 3 && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 space-y-3">
                <h2 className="font-semibold text-base">Сводка заявки</h2>
                <Row label="Вид страхования" value={TYPE_LABELS[data.type]} />
                <Row label="Страхователь" value={data.insuredName} />
                <Row label="Срок" value={periodLabel} />
                {fields.map((f) =>
                  data[f.id] ? <Row key={f.id} label={f.label} value={data[f.id]} /> : null,
                )}
              </CardContent>
            </Card>

            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-1">К оплате</p>
                <p className="text-3xl font-bold text-primary">
                  {price.toLocaleString("ru-BY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BYN
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Счёт будет выставлен после подачи заявки. Срок оплаты — 7 дней.
                </p>
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground leading-relaxed px-1">
              Нажимая «Выставить счёт», вы соглашаетесь с условиями страхования и подтверждаете
              достоверность указанных сведений. Полис вступит в силу после оплаты счёта.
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
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Выставить счёт
          </Button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm border-t border-border/50 pt-2.5 first:border-0 first:pt-0">
      <span className="text-muted-foreground shrink-0 max-w-[45%] leading-tight">{label}</span>
      <span className="font-medium text-right leading-tight">{value}</span>
    </div>
  );
}
