"use client";

import { Edit2, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const PERIODS = [
  { id: "1m", label: "1 месяц" },
  { id: "3m", label: "3 месяца" },
  { id: "6m", label: "6 месяцев" },
  { id: "1y", label: "1 год" },
  { id: "2y", label: "2 года" },
];

interface PolicyActionsProps {
  policyId: string;
  policyNumber: string;
  status: string;
  endDate: string;
}

export function PolicyActions({
  policyId,
  policyNumber,
  status,
  endDate,
}: PolicyActionsProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [renewOpen, setRenewOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editData, setEditData] = useState({
    insuredName: "",
    phone: "",
    email: "",
  });

  const [renewPeriod, setRenewPeriod] = useState("1y");

  const handleEdit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/policies/${policyId}/edit`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Ошибка при обновлении");
        return;
      }
      setEditOpen(false);
      router.refresh();
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/policies/${policyId}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ period: renewPeriod }),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Ошибка при продлении");
        return;
      }
      const { invoiceId } = await res.json();
      setRenewOpen(false);
      router.push(`/invoices/${invoiceId}`);
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/policies/${policyId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Ошибка при расторжении");
        return;
      }
      setCancelOpen(false);
      router.replace("/policies");
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const isActive = status === "ACTIVE" || status === "PENDING";

  return (
    <>
      <div className="space-y-2">
        {isActive && (
          <Button className="w-full" onClick={() => setRenewOpen(true)}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Продлить полис
          </Button>
        )}

        <Button
          variant="outline"
          className="w-full"
          onClick={() => setEditOpen(true)}
        >
          <Edit2 className="h-4 w-4 mr-2" />
          Изменить данные
        </Button>

        {isActive && (
          <div className="pt-1 border-t">
            <Button
              variant="ghost"
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setCancelOpen(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Расторгнуть полис
            </Button>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Изменить данные полиса</DialogTitle>
            <DialogDescription>
              Обновите контактные данные и информацию страхователя
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="insuredName">ФИО страхователя</Label>
              <Input
                id="insuredName"
                value={editData.insuredName}
                onChange={(e) =>
                  setEditData({ ...editData, insuredName: e.target.value })
                }
                placeholder="Иванов Иван Иванович"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Телефон</Label>
              <Input
                id="phone"
                type="tel"
                value={editData.phone}
                onChange={(e) =>
                  setEditData({ ...editData, phone: e.target.value })
                }
                placeholder="+375 (29) 123-45-67"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editData.email}
                onChange={(e) =>
                  setEditData({ ...editData, email: e.target.value })
                }
                placeholder="ivanov@example.com"
              />
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2">
                {error}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditOpen(false)}
              disabled={loading}
            >
              Отмена
            </Button>
            <Button onClick={handleEdit} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Renew Dialog */}
      <Dialog open={renewOpen} onOpenChange={setRenewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Продлить полис</DialogTitle>
            <DialogDescription>
              Выберите новый срок действия полиса
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="period">Новый срок</Label>
              <Select
                id="period"
                value={renewPeriod}
                onChange={(e) => setRenewPeriod(e.target.value)}
              >
                {PERIODS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </Select>
            </div>

            <Card className="bg-muted/50 border-muted">
              <CardContent className="pt-4 text-sm">
                <p className="text-muted-foreground mb-1">
                  После продления вы получите счёт к оплате
                </p>
                <p className="text-xs text-muted-foreground">
                  Полис продолжит действовать с{" "}
                  {new Date(endDate).toLocaleDateString("ru-BY")}
                </p>
              </CardContent>
            </Card>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2">
                {error}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRenewOpen(false)}
              disabled={loading}
            >
              Отмена
            </Button>
            <Button onClick={handleRenew} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Продлить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Расторгнуть полис?</DialogTitle>
            <DialogDescription>
              Это действие нельзя отменить. Полис № {policyNumber} будет
              аннулирован.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 bg-destructive/10 rounded-lg px-3 py-3 border border-destructive/20">
            <p className="text-sm font-medium text-destructive">⚠️ Важно</p>
            <ul className="text-sm text-foreground space-y-1.5 pl-4 list-disc">
              <li>Страховое покрытие прекратится немедленно</li>
              <li>Возврат средств осуществляется по закону</li>
              <li>Требуется подтверждение от управления</li>
            </ul>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={loading}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Расторгнуть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
