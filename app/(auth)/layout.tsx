import { Shield } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background flex flex-col">
      <header className="p-6 flex justify-center pt-12">
        <div className="flex flex-col items-center gap-2">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <span className="text-base font-bold text-primary tracking-wide">
            Белгосстрах
          </span>
          <span className="text-xs text-muted-foreground">Личный кабинет</span>
        </div>
      </header>
      <main className="flex-1 flex items-start justify-center px-4 pt-8 pb-8">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
