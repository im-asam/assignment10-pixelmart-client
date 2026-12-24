import { Navbar, Footer } from "@/components/shell";
import type { ReactNode } from "react";
export default function PublicLayout({ children }: { children: ReactNode }) {
  return <><Navbar /><main className="min-h-[60vh]">{children}</main><Footer /></>;
}
