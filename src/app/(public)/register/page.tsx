import { configuredProviders } from "@/lib/auth";
import { RegisterForm } from "@/components/auth-forms";
export const metadata = { title: "Register" };
export const dynamic = "force-dynamic";
export default function RegisterPage() { return <RegisterForm google={configuredProviders.google} />; }
