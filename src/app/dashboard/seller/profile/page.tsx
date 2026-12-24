"use client";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { ProfileForm } from "@/components/profile-form";
export default function SellerProfile() {
  const { data: session } = useSession();
  const id = (session?.user as { id?: string } | undefined)?.id;
  return (
    <>
      {id && <p className="mb-6 text-sm text-ink2">Your public storefront: <Link href={`/sellers/${id}`} className="font-medium text-teal hover:underline">View public profile and approved listings</Link></p>}
      <ProfileForm sellerNote />
    </>
  );
}
