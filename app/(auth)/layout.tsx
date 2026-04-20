import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/[0.07] to-background flex flex-col">
      <header className="flex flex-col items-center pt-14 pb-6 px-6">
        <Image src="/logo.png" alt="Белгосстрах" width={180} height={48} className="h-12 w-auto object-contain" priority />
        <span className="text-xs text-muted-foreground mt-2 tracking-wide">Личный кабинет</span>
      </header>
      <main className="flex-1 flex items-start justify-center px-4 pt-8 pb-8">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
