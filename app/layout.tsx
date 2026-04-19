import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Белгосстрах — Личный кабинет",
  description: "Управление страховыми полисами Белгосстрах",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0959d2",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={cn("antialiased font-sans min-h-screen", inter.variable)}>
        {children}
        <Toaster
          position="top-center"
          richColors
          toastOptions={{ duration: 5000 }}
        />
      </body>
    </html>
  );
}
