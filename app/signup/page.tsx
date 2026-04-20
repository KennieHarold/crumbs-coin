import Link from "next/link";
import { Brand } from "@/components/Brand";
import { SignupForm } from "./SignupForm";
import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SignupPage() {
  const me = await currentUser();
  if (me) redirect("/wallet");
  return (
    <main className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between p-10 bg-terracotta-500 text-white">
        <Brand href="/" />
        <div>
          <p className="font-serif text-4xl leading-tight">
            Start earning <br /> from your very first bite.
          </p>
          <p className="mt-4 text-white/80 max-w-sm text-sm">
            Sign up in seconds. Scan the QR on your receipt to earn points at any of
            our branches.
          </p>
        </div>
        <span />
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="md:hidden mb-8"><Brand /></div>
          <h1 className="font-serif text-3xl text-espresso-900">Join the club</h1>
          <p className="text-espresso-700/70 text-sm mt-1">Create your loyalty account.</p>
          <div className="mt-8"><SignupForm /></div>
          <p className="text-sm text-espresso-700/70 mt-6">
            Already in?{" "}
            <Link href="/login" className="text-terracotta-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
