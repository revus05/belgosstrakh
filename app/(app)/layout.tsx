import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getUserFromToken, verifyJwt } from "@/lib/auth";
import { UserStore } from "@/components/user-store";
import { BottomNav } from "@/components/bottom-nav";
import { NotificationProvider } from "@/components/notification-provider";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) redirect("/login");

  const payload = await verifyJwt(token);
  if (!payload) redirect("/login");
  if (!payload.pinSet) redirect("/setup-pin");

  const session = cookieStore.get("session")?.value;
  if (!session) redirect("/session-pin");

  const user = await getUserFromToken(token);
  if (!user) redirect("/login");

  return (
    <UserStore user={user}>
      <NotificationProvider>
        <div className="flex flex-col min-h-screen max-w-lg mx-auto">
          <main className="flex-1 pb-16">{children}</main>
        </div>
        <BottomNav />
      </NotificationProvider>
    </UserStore>
  );
}
