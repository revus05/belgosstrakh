"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, User } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PinInput } from "@/components/pin-input";
import { loginSchema, type LoginInput } from "@/lib/validation";

export default function LoginPage() {
  const router = useRouter();
  const [savedUserId, setSavedUserId] = useState<string | null>(null);
  const [mode, setMode] = useState<"pin" | "email">("email");
  const [pinError, setPinError] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      setSavedUserId(userId);
      setMode("pin");
    }
  }, []);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handlePinComplete = async (pin: string) => {
    if (!savedUserId) return;
    setPinLoading(true);
    setPinError(false);
    setServerError("");
    try {
      const res = await fetch("/api/auth/pin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: savedUserId, pin }),
      });
      if (res.ok) {
        router.push("/policies");
        router.refresh();
      } else {
        const body = await res.json();
        setServerError(body.error ?? "Неверный PIN-код");
        setPinError(true);
      }
    } catch {
      setServerError("Ошибка соединения с сервером");
      setPinError(true);
    } finally {
      setPinLoading(false);
    }
  };

  const handleEmailSubmit = async (data: LoginInput) => {
    setServerError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json();
      if (res.ok) {
        if (body.userId) localStorage.setItem("userId", body.userId);
        router.push(body.redirectTo ?? "/policies");
        router.refresh();
      } else {
        setServerError(body.error ?? "Ошибка входа");
      }
    } catch {
      setServerError("Ошибка соединения с сервером");
    }
  };

  const handleSwitchUser = () => {
    localStorage.removeItem("userId");
    setSavedUserId(null);
    setMode("email");
    setPinError(false);
    setServerError("");
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">Вход в личный кабинет</CardTitle>
        <CardDescription>
          {mode === "pin"
            ? "Введите ваш PIN-код для быстрого входа"
            : "Введите ваши данные для входа"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {mode === "pin" ? (
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>Добро пожаловать!</span>
            </div>

            <PinInput
              onComplete={handlePinComplete}
              disabled={pinLoading}
              error={pinError}
            />

            {pinLoading && (
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            )}

            {serverError && (
              <p className="text-destructive text-sm text-center">{serverError}</p>
            )}

            <button
              type="button"
              onClick={handleSwitchUser}
              className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
            >
              Войти под другим пользователем
            </button>
          </div>
        ) : (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleEmailSubmit)}
              className="flex flex-col gap-4"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Электронная почта</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="ivan@example.by"
                        autoComplete="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Пароль</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Ваш пароль"
                          autoComplete="current-password"
                          className="pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowPassword((v) => !v)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {serverError && (
                <p className="text-destructive text-sm text-center">{serverError}</p>
              )}

              <Button
                type="submit"
                className="w-full mt-2"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Войти"
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Нет аккаунта?{" "}
                <Link
                  href="/register"
                  className="text-primary font-medium hover:underline"
                >
                  Зарегистрироваться
                </Link>
              </p>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}
