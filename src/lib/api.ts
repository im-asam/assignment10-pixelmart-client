"use client";
import { authClient } from "./auth-client";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5050";

export async function getToken(): Promise<string | null> {
  try { const r = await authClient.token(); return (r as { data?: { token?: string } })?.data?.token ?? null; } catch { return null; }
}

/** Authenticated or public API call. Throws Error with server message. */
export async function api<T = Record<string, unknown>>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts.auth) { const t = await getToken(); if (t) headers.Authorization = `Bearer ${t}`; }
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method: opts.method ?? "GET", headers, body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined, cache: "no-store" });
  } catch { throw new Error("Could not reach the PixelMart server. Please try again shortly."); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}

/** Public fetch that never throws — returns fallback when API is down. */
export async function apiSafe<T>(path: string, fallback: T): Promise<T> {
  try { return await api<T>(path); } catch { return fallback; }
}

export async function uploadToImgbb(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("Image upload is not configured. Paste an image link instead.");
  const form = new FormData(); form.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  const url = (data as { data?: { url?: string } })?.data?.url;
  if (!res.ok || !url) throw new Error("Image upload failed. Paste an image link instead.");
  return url;
}
