import { z } from "zod";

// Belarusian phone: +375 (17|25|29|33|44) XXX-XX-XX
export const BY_PHONE_REGEX = /^\+375\s?\(?(17|25|29|33|44)\)?\s?\d{3}[-\s]?\d{2}[-\s]?\d{2}$/;

export const phoneSchema = z
  .string()
  .regex(BY_PHONE_REGEX, "Введите корректный белорусский номер: +375 (29) XXX-XX-XX")
  .optional()
  .or(z.literal(""));

export const registerSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z
    .string()
    .min(8, "Минимум 8 символов")
    .max(100, "Максимум 100 символов"),
  name: z.string().min(2, "Минимум 2 символа").optional().or(z.literal("")),
  phone: phoneSchema,
});

export const loginSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

export const pinSchema = z.object({
  pin: z
    .string()
    .length(4, "PIN должен состоять из 4 цифр")
    .regex(/^\d{4}$/, "PIN должен состоять только из цифр"),
});

export const pinLoginSchema = z.object({
  userId: z.string().min(1),
  pin: z.string().length(4).regex(/^\d{4}$/),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Format a raw digit string into Belarusian phone format: +375 (XX) XXX-XX-XX
 */
export function formatBYPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  let local = digits;

  if (local.startsWith("375")) local = local.slice(3);
  else if (local.startsWith("80")) local = local.slice(2);
  else if (local.startsWith("8")) local = local.slice(1);

  local = local.slice(0, 9);

  let result = "+375";
  if (local.length === 0) return result;
  result += " (";
  result += local.slice(0, Math.min(2, local.length));
  if (local.length < 2) return result;
  result += ") ";
  result += local.slice(2, Math.min(5, local.length));
  if (local.length < 5) return result;
  result += "-";
  result += local.slice(5, Math.min(7, local.length));
  if (local.length < 7) return result;
  result += "-";
  result += local.slice(7, 9);
  return result;
}
