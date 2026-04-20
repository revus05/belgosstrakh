export const TYPE_LABELS: Record<string, string> = {
  OSAGO: "ОСАГО",
  KASKO: "КАСКО",
  LIFE: "Страхование жизни",
  MEDICAL: "Медицинское страхование",
  PROPERTY: "Страхование имущества",
  TRAVEL: "Страхование путешественников",
  ACCIDENT: "Страхование от несчастных случаев",
};

const TYPE_PREFIXES: Record<string, string> = {
  OSAGO: "ОС",
  KASKO: "КС",
  LIFE: "ЖЗ",
  MEDICAL: "МД",
  PROPERTY: "ИМ",
  TRAVEL: "ПТ",
  ACCIDENT: "НС",
};

// Base monthly price in BYN
const BASE_MONTHLY: Record<string, number> = {
  OSAGO: 28.5,
  KASKO: 145.0,
  LIFE: 75.0,
  MEDICAL: 110.0,
  PROPERTY: 38.0,
  TRAVEL: 22.0,
  ACCIDENT: 18.5,
};

export const PERIODS = [
  { id: "1m", label: "1 месяц", months: 1, discount: 1.0 },
  { id: "3m", label: "3 месяца", months: 3, discount: 0.97 },
  { id: "6m", label: "6 месяцев", months: 6, discount: 0.94 },
  { id: "1y", label: "1 год", months: 12, discount: 0.9 },
  { id: "2y", label: "2 года", months: 24, discount: 0.85 },
] as const;

export function calculatePrice(type: string, periodId: string): number {
  const base = BASE_MONTHLY[type] ?? 50;
  const period = PERIODS.find((p) => p.id === periodId);
  if (!period) return base;
  return Math.round(base * period.months * period.discount * 100) / 100;
}

export function getPeriodMonths(periodId: string): number {
  return PERIODS.find((p) => p.id === periodId)?.months ?? 12;
}

export function generatePolicyNumber(type: string): string {
  const prefix = TYPE_PREFIXES[type] ?? "ПС";
  const year = new Date().getFullYear();
  const seq = String(Math.floor(Math.random() * 900000) + 100000);
  return `${prefix}-${year}-${seq}`;
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(Math.random() * 9000000) + 1000000);
  return `СЧ-${year}-${seq}`;
}

export function buildPolicyName(type: string, data: Record<string, string>): string {
  switch (type) {
    case "OSAGO":
    case "KASKO":
      return data.vehicleMake && data.vehicleModel
        ? `${TYPE_LABELS[type]} — ${data.vehicleMake} ${data.vehicleModel}`
        : TYPE_LABELS[type];
    case "PROPERTY":
      return data.propertyType
        ? `Страхование ${data.propertyType.toLowerCase()}`
        : TYPE_LABELS[type];
    case "TRAVEL":
      return data.destinationCountry
        ? `Путешественник — ${data.destinationCountry}`
        : TYPE_LABELS[type];
    default:
      return TYPE_LABELS[type] ?? type;
  }
}
