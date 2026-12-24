"use client";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "./cart";
import type { ReactNode } from "react";
export default function Providers({ children }: { children: ReactNode }) {
  return <CartProvider>{children}<Toaster position="top-center" toastOptions={{ style: { background: "#1c1917", color: "#faf7f2", fontSize: 14, borderRadius: 10 }, success: { iconTheme: { primary: "#14b8a6", secondary: "#1c1917" } } }} /></CartProvider>;
}
