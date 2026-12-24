import { DashboardShell } from "@/components/dashboard";
import type { ReactNode } from "react";
export default function Layout({ children }: { children: ReactNode }) { return <DashboardShell role="buyer">{children}</DashboardShell>; }
