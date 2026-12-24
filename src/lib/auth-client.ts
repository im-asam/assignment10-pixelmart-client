"use client";
import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";
export const authClient = createAuthClient({ plugins: [jwtClient(), inferAdditionalFields<typeof auth>()] });
export const { useSession, signIn, signUp, signOut } = authClient;
export type Role = "buyer" | "seller" | "admin";
export const roleHome = (role?: string | null) => role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/buyer";
