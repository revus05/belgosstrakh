"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LogOut, Phone, Mail, User, KeyRound, ChevronRight, Loader2, Camera, Pencil } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/components/user-store";
import { PinInput } from "@/components/pin-input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

type ChangePinStep = "idle" | "current" | "new" | "confirm";

export default function ProfilePage() {
  const router = useRouter();
  const user = useUser();
  const [loggingOut, setLoggingOut] = useState(false);
  const [pinStep, setPinStep] = useState<ChangePinStep>("idle");

  // Edit profile dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({ name: user.name ?? "", email: user.email });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const handleEditSave = async () => {
    setEditLoading(true);
    setEditError("");
    try {
      const res = await fetch("/api/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });
      if (!res.ok) {
        const body = await res.json();
        setEditError(body.error ?? "Ошибка при сохранении");
        return;
      }
      setEditOpen(false);
      router.refresh();
    } catch {
      setEditError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setEditLoading(false);
    }
  };
  const [newPin, setNewPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl ?? null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("userId");
    router.push("/login");
    router.refresh();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setAvatarError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/profile/avatar", { method: "POST", body: formData });
      const body = await res.json();
      if (!res.ok) {
        setAvatarError(body.error ?? "Ошибка загрузки");
      } else {
        setAvatarUrl(body.avatarUrl);
      }
    } catch {
      setAvatarError("Сетевая ошибка");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCurrentPin = async (pin: string) => {
    setPinLoading(true);
    setPinError("");
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setPinError("Ошибка идентификации");
      setPinLoading(false);
      return;
    }
    const res = await fetch("/api/auth/pin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, pin }),
    });
    setPinLoading(false);
    if (res.ok) {
      setPinStep("new");
    } else {
      setPinError("Неверный текущий PIN-код");
    }
  };

  const handleNewPin = (pin: string) => {
    setNewPin(pin);
    setPinStep("confirm");
  };

  const handleConfirmPin = async (pin: string) => {
    if (pin !== newPin) {
      setPinError("PIN-коды не совпадают");
      setPinStep("new");
      setNewPin("");
      return;
    }
    setPinLoading(true);
    const res = await fetch("/api/auth/setup-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    setPinLoading(false);
    if (res.ok) {
      setPinStep("idle");
      setPinError("");
      alert("PIN-код успешно изменён");
    } else {
      setPinError("Ошибка при сохранении PIN-кода");
      setPinStep("new");
    }
  };

  if (pinStep !== "idle") {
    return (
      <div className="p-4 pt-6">
        <button
          onClick={() => {
            setPinStep("idle");
            setPinError("");
            setNewPin("");
          }}
          className="text-sm text-muted-foreground mb-6 hover:text-foreground"
        >
          ← Назад
        </button>
        <div className="flex flex-col items-center gap-6">
          <h2 className="text-xl font-bold">Смена PIN-кода</h2>
          <p className="text-sm text-muted-foreground text-center">
            {pinStep === "current" && "Введите текущий PIN-код"}
            {pinStep === "new" && "Введите новый PIN-код"}
            {pinStep === "confirm" && "Повторите новый PIN-код"}
          </p>
          <PinInput
            key={pinStep}
            onComplete={
              pinStep === "current"
                ? handleCurrentPin
                : pinStep === "new"
                  ? handleNewPin
                  : handleConfirmPin
            }
            disabled={pinLoading}
            error={!!pinError}
          />
          {pinLoading && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
          {pinError && (
            <p className="text-destructive text-sm text-center">{pinError}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Профиль" subtitle="Ваши данные" />
      <div className="p-4 pt-5">
        {/* User info */}
        <Card className="mb-4 py-0">
          <CardContent className="p-0">
            <div className="flex items-center gap-4 p-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt="Фото профиля"
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-8 w-8 text-primary" />
                  )}
                </div>
                <label
                  className="absolute -bottom-0.5 -right-0.5 w-6 h-6 bg-primary rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-primary/90 transition-colors"
                  title="Изменить фото"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="h-3 w-3 text-white animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3 text-white" />
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                    disabled={uploadingAvatar}
                  />
                </label>
              </div>

              <div className="min-w-0">
                <p className="font-semibold truncate">{user.name ?? "Клиент Белгосстрах"}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                {avatarError && (
                  <p className="text-xs text-destructive mt-0.5">{avatarError}</p>
                )}
              </div>
            </div>

            <Separator />

            <div className="divide-y divide-border">
              <div className="flex items-center gap-3 px-4 py-3">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Электронная почта</p>
                  <p className="text-sm truncate">{user.email}</p>
                </div>
              </div>

              {user.phone && (
                <div className="flex items-center gap-3 px-4 py-3">
                  <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Телефон</p>
                    <p className="text-sm truncate">{user.phone}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card className="mb-4 py-0">
          <CardContent className="p-0">
            <button
              onClick={() => {
                setEditData({ name: user.name ?? "", email: user.email });
                setEditError("");
                setEditOpen(true);
              }}
              className="flex items-center gap-3 px-4 py-3.5 w-full hover:bg-muted/50 transition-colors"
            >
              <Pencil className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm flex-1 text-left">Редактировать профиль</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <Separator />
            <button
              onClick={() => {
                setPinStep("current");
                setPinError("");
              }}
              className="flex items-center gap-3 px-4 py-3.5 w-full hover:bg-muted/50 transition-colors"
            >
              <KeyRound className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm flex-1 text-left">Изменить PIN-код</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          </CardContent>
        </Card>

        {/* Edit profile dialog */}
        <Dialog open={editOpen} onOpenChange={(v) => { if (!editLoading) setEditOpen(v); }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Редактировать профиль</DialogTitle>
              <DialogDescription>Измените имя или адрес электронной почты</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-name">Имя</Label>
                <Input
                  id="edit-name"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  placeholder="Иван Иванов"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-email">Электронная почта</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editData.email}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                  placeholder="ivanov@example.com"
                />
              </div>
              {editError && (
                <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2">
                  {editError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={editLoading}>
                Отмена
              </Button>
              <Button onClick={handleEditSave} disabled={editLoading}>
                {editLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Сохранить
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Logout */}
        <Button
          variant="destructive"
          className="w-full"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <LogOut className="h-4 w-4 mr-2" />
              Выйти из аккаунта
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
