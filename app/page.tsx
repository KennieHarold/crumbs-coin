import Link from "next/link";
import { Brand } from "@/components/Brand";
import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Landing() {
  const me = await currentUser();
  if (me) {
    if (me.role === "admin") redirect("/admin");
    if (me.role === "cashier") redirect("/pos");
    redirect("/wallet");
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl px-6 py-6 flex items-center justify-between">
        <Brand />
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost">Sign in</Link>
          <Link href="/signup" className="btn-primary">Join the club</Link>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 pt-10 pb-20">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="chip">A cozy loyalty program</span>
            <h1 className="mt-4 font-serif text-5xl md:text-6xl text-espresso-900 leading-[1.05]">
              Earn points with every <span className="text-terracotta-500">bite</span>.
            </h1>
            <p className="mt-5 text-espresso-800/75 text-lg max-w-lg">
              A POS, QR billing flow, and points wallet built for small restaurants
              that care about their regulars. Multi-branch ready. Made warm.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-accent">Create a customer account</Link>
              <Link href="/login" className="btn-outline">Staff sign in</Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-3 max-w-md">
              <Stat label="Branches" value="Multi" />
              <Stat label="Checkout" value="QR" />
              <Stat label="Rewards" value="Instant" />
            </div>
          </div>

          <div className="relative">
            <div className="card p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-espresso-700/60">Today's receipt</p>
                  <p className="font-serif text-2xl text-espresso-900 mt-1">Blueberry Tart + Latte</p>
                </div>
                <div className="chip bg-sage-400/20 text-espresso-800">+14 pts</div>
              </div>
              <div className="mt-6 rounded-xl bg-cream-100 p-5">
                <div className="aspect-square bg-[repeating-linear-gradient(45deg,#241409_0_6px,transparent_6px_12px)] rounded-lg opacity-70" />
                <p className="mt-3 text-center text-xs text-espresso-700/70">
                  Scan to claim · #A3F9K2
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <Row k="Subtotal" v="$13.50" />
                <Row k="Tax" v="$1.08" />
                <Row k="Total" v="$14.58" strong />
                <Row k="Branch" v="Downtown" />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 card px-4 py-3 flex items-center gap-3">
              <span className="grid place-items-center h-9 w-9 rounded-lg bg-terracotta-500 text-white">✦</span>
              <div className="text-sm">
                <p className="text-espresso-900 font-medium">120 pts balance</p>
                <p className="text-espresso-700/60 text-xs">Free pastry at 150 ✨</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-espresso-800/10 py-8">
        <div className="mx-auto max-w-6xl px-6 text-xs text-espresso-700/60 flex justify-between">
          <span>© Crumb &amp; Coin</span>
          <span>MVP · Demo build</span>
        </div>
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="font-serif text-2xl text-espresso-900">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-espresso-700/60 mt-1">{label}</p>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-espresso-700/70">{k}</span>
      <span className={strong ? "font-semibold text-espresso-900" : "text-espresso-900"}>{v}</span>
    </div>
  );
}
