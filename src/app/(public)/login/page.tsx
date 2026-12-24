import { configuredProviders } from "@/lib/auth";
import { LoginForm } from "@/components/auth-forms";
export const metadata = { title: "Login" };
export const dynamic = "force-dynamic";
export default function LoginPage() { return <LoginForm google={configuredProviders.google} />; }
