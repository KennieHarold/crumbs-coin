import Link from "next/link";
import { Brand } from "@/components/Brand";
import { LoginForm } from "./LoginForm";
import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const me = await currentUser();
  if (me) {
    if (me.role === "admin") redirect("/admin");
    if (me.role === "cashier") redirect("/pos");
    redirect("/wallet");
  }
  return (
    <main className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between p-10 bg-espresso-800 text-cream-100">
        <Brand href="/" />
        <div>
          <p className="font-serif text-4xl leading-tight">
            Warm light. Good food. <br /> Familiar faces.
          </p>
          <p className="mt-4 text-cream-100/70 max-w-sm text-sm">
            Sign in to your staff account or your loyalty wallet. New regulars can
            create an account in seconds.
          </p>
        </div>
        <div className="flex gap-2 text-xs text-cream-100/60">
          <span className="chip !bg-cream-100/10 !text-cream-100">Admin</span>
          <span className="chip !bg-cream-100/10 !text-cream-100">Cashier</span>
          <span className="chip !bg-cream-100/10 !text-cream-100">Customer</span>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="md:hidden mb-8"><Brand /></div>
          <h1 className="font-serif text-3xl text-espresso-900">Welcome back</h1>
          <p className="text-espresso-700/70 text-sm mt-1">Sign in to continue.</p>
          <div className="mt-8"><LoginForm /></div>
          <p className="text-sm text-espresso-700/70 mt-6">
            No account?{" "}
            <Link href="/signup" className="text-terracotta-600 hover:underline">
              Join the club
            </Link>
          </p>
          <div className="mt-10 card p-4 text-xs text-espresso-700/70 space-y-1">
            <p className="font-medium text-espresso-900">Demo accounts</p>
            <p>admin@crumb.co / admin123</p>
            <p>cashier@crumb.co / cashier123</p>
            <p>customer@crumb.co / customer123</p>
          </div>
        </div>
      </div>
    </main>
  );
}
