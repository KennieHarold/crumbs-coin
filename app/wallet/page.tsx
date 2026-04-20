import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { TopBar } from "@/components/TopBar";
import { WalletClient } from "./WalletClient";

export default async function WalletPage() {
  const me = await currentUser();
  if (!me) redirect("/login?next=/wallet");
  if (me.role !== "customer") {
    if (me.role === "admin") redirect("/admin");
    redirect("/pos");
  }
  const db = readDB();
  const txns = db.txns
    .filter((t) => t.userId === me.id)
    .slice()
    .reverse();
  const bills = db.bills
    .filter((b) => b.customerId === me.id)
    .slice()
    .reverse()
    .slice(0, 5);

  return (
    <div className="min-h-screen">
      <TopBar role={me.role} name={me.name} points={me.points} />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
        <WalletClient
          user={{ name: me.name, points: me.points }}
          txns={txns}
          recentBills={bills.map((b) => ({
            id: b.id,
            code: b.code,
            total: b.total,
            pointsEarned: b.pointsEarned,
            createdAt: b.createdAt,
          }))}
        />
      </main>
    </div>
  );
}
