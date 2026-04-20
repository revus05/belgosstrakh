import Image from "next/image";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="px-4 pt-5 pb-4 border-b border-border/60 bg-gradient-to-b from-primary/[0.06] to-transparent flex gap-4 items-center">
      <Image
        src="/logo.png"
        alt="Белгосстрах"
        width={120}
        height={32}
        className="h-7 w-auto object-contain opacity-90"
        priority
      />
      <div>
        <h1 className="text-2xl font-bold text-foreground leading-tight">{title}</h1>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
