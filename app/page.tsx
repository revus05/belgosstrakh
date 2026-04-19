import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";

export default async function RootPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) redirect("/login");

  const payload = await verifyJwt(token);
  if (!payload) redirect("/login");

  if (!payload.pinSet) redirect("/setup-pin");

  redirect("/policies");
}
