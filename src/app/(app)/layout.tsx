import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EMAIL_COOKIE } from "@/lib/session";

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const email = (await cookies()).get(EMAIL_COOKIE)?.value;
  if (!email) redirect("/login");
  return <AppShell email={email}>{children}</AppShell>;
}
