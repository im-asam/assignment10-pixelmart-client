"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Eye, EyeOff, ImageUp } from "lucide-react";
import { signIn, signUp, authClient, roleHome } from "@/lib/auth-client";
import { uploadToImgbb } from "@/lib/api";
import { Spinner } from "./ui";

function GoogleButton({ redirect }: { redirect: string }) {
  return (
    <button type="button" onClick={async () => {
      const { error } = await signIn.social({ provider: "google", callbackURL: redirect || "/dashboard" });
      if (error) toast.error(error.message ?? "Google sign-in failed");
    }} className="btn btn-outline w-full !py-3">
      <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.2C3.3 21.2 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.8z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.8c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>
      Continue with Google
    </button>
  );
}
const divider = <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />or with email<span className="h-px flex-1 bg-line" /></div>;

function LoginInner({ google }: { google: boolean }) {
  const router = useRouter(); const params = useSearchParams();
  const redirect = params.get("redirect") ?? "";
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true);
    const fd = new FormData(e.currentTarget);
    const { error } = await signIn.email({ email: String(fd.get("email")), password: String(fd.get("password")) });
    if (error) { setBusy(false); toast.error(error.message ?? "Login failed. Check your email and password."); return; }
    toast.success("Welcome back to PixelMart");
    if (redirect) { router.push(redirect); return; }
    const s = await authClient.getSession();
    router.push(roleHome((s.data?.user as { role?: string } | undefined)?.role));
    router.refresh();
  };
  return (
    <div className="wrap flex justify-center py-16">
      <div className="card w-full max-w-md p-8">
        <p className="font-mono text-xs text-teal">Login</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight">Back to the shelf</h1>
        <p className="mt-2 text-sm text-ink2">Log in to buy, download and review products{redirect ? " — we will take you right back" : ""}.</p>
        <div className="mt-7 space-y-4">
          {google && <><GoogleButton redirect={redirect} />{divider}</>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="lbl" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="field" placeholder="you@example.com" autoComplete="email" /></div>
            <div><label className="lbl" htmlFor="password">Password</label>
              <div className="relative"><input id="password" name="password" type={show ? "text" : "password"} required className="field pr-11" placeholder="Your password" autoComplete="current-password" />
              <button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            </div>
            <button disabled={busy} className="btn btn-primary w-full !py-3">{busy ? "Logging in…" : "Login"}</button>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-ink2">New to PixelMart? <Link href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"} className="font-medium text-teal hover:text-teal-dark">Create an account</Link></p>
      </div>
    </div>
  );
}
export function LoginForm({ google }: { google: boolean }) { return <Suspense fallback={<Spinner />}><LoginInner google={google} /></Suspense>; }

function RegisterInner({ google }: { google: boolean }) {
  const router = useRouter(); const params = useSearchParams();
  const redirect = params.get("redirect") ?? "";
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(""); const [uploading, setUploading] = useState(false);
  const onFile = async (file?: File) => {
    if (!file) return; setUploading(true);
    try { setPhoto(await uploadToImgbb(file)); toast.success("Photo uploaded"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name")).trim(); const email = String(fd.get("email")).trim(); const password = String(fd.get("password"));
    if (name.length < 2) return toast.error("Please enter your full name.");
    if (password.length < 6) return toast.error("Password must be at least 6 characters.");
    if (!/[A-Z]/.test(password)) return toast.error("Password needs at least one uppercase letter.");
    if (!/[a-z]/.test(password)) return toast.error("Password needs at least one lowercase letter.");
    setBusy(true);
    const { error } = await signUp.email({ name, email, password, image: photo || undefined });
    setBusy(false);
    if (error) return toast.error(error.message ?? "Registration failed. Try a different email.");
    toast.success("Account created. You are registered as a buyer.");
    router.push(redirect || "/dashboard/buyer"); router.refresh();
  };
  return (
    <div className="wrap flex justify-center py-16">
      <div className="card w-full max-w-md p-8">
        <p className="font-mono text-xs text-teal">Register</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight">Open your account</h1>
        <p className="mt-2 text-sm text-ink2">Every new account starts as a buyer. Selling is one application away.</p>
        <div className="mt-7 space-y-4">
          {google && <><GoogleButton redirect={redirect} />{divider}</>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="lbl" htmlFor="name">Full name</label><input id="name" name="name" required className="field" placeholder="Your name" autoComplete="name" /></div>
            <div><label className="lbl" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="field" placeholder="you@example.com" autoComplete="email" /></div>
            <div>
              <label className="lbl" htmlFor="photo">Profile photo link</label>
              <div className="flex gap-2">
                <input id="photo" value={photo} onChange={(e) => setPhoto(e.target.value)} className="field" placeholder="https://… (or upload)" />
                <label className="btn btn-outline shrink-0 cursor-pointer !px-3.5" title="Upload via imgbb">
                  <ImageUp size={16} strokeWidth={1.5} />{uploading ? "…" : "Upload"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                </label>
              </div>
              {photo && <p className="mt-1.5 truncate font-mono text-xs text-teal">{photo}</p>}
            </div>
            <div><label className="lbl" htmlFor="password">Password</label>
              <div className="relative"><input id="password" name="password" type={show ? "text" : "password"} required className="field pr-11" placeholder="At least 6 characters" autoComplete="new-password" />
              <button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              <p className="mt-1.5 text-xs text-muted">Minimum 6 characters, with one uppercase and one lowercase letter.</p>
            </div>
            <button disabled={busy || uploading} className="btn btn-primary w-full !py-3">{busy ? "Creating account…" : "Register as buyer"}</button>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-ink2">Already have an account? <Link href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"} className="font-medium text-teal hover:text-teal-dark">Login</Link></p>
      </div>
    </div>
  );
}
export function RegisterForm({ google }: { google: boolean }) { return <Suspense fallback={<Spinner />}><RegisterInner google={google} /></Suspense>; }
