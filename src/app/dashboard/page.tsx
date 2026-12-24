"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, roleHome } from "@/lib/auth-client";
import { Spinner } from "@/components/ui";
export default function DashboardIndex() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) router.replace("/login?redirect=/dashboard");
    else router.replace(roleHome((session.user as { role?: string }).role));
  }, [isPending, session, router]);
  return <div className="flex min-h-screen items-center justify-center"><Spinner label="Opening your dashboard" /></div>;
}
