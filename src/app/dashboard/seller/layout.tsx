import { DashboardShell } from "@/components/dashboard";
import type { ReactNode } from "react";
export default function Layout({ children }: { children: ReactNode }) { return <DashboardShell role="seller">{children}</DashboardShell>; }
