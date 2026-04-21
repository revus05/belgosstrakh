"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, MapPin, Info, User, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/policies", icon: Shield, label: "Полисы" },
  { href: "/claims", icon: ClipboardList, label: "Обращения" },
  { href: "/branches", icon: MapPin, label: "Отделения" },
  { href: "/about", icon: Info, label: "О нас" },
  { href: "/profile", icon: User, label: "Профиль" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-[0_-1px_8px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map(({ href, icon: Icon, label }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-colors min-w-0 flex-1",
                "text-xs font-medium",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
