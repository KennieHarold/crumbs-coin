import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { TopBar } from "@/components/TopBar";
import { money, fmtDate } from "@/lib/format";
import { BranchManager } from "./BranchManager";

export default async function AdminPage() {
  const me = await currentUser();
  if (!me) redirect("/login?next=/admin");
  if (me.role !== "admin") {
    if (me.role === "cashier") redirect("/pos");
    redirect("/wallet");
  }
  const db = readDB();
  const paid = db.bills.filter((b) => b.status === "paid");
  const totalRevenue = paid.reduce((s, b) => s + b.total, 0);
  const customers = db.users.filter((u) => u.role === "customer").length;
  const totalPointsIssued = db.txns
    .filter((t) => t.type === "earn")
    .reduce((s, t) => s + t.amount, 0);
  const totalPointsRedeemed = db.txns
    .filter((t) => t.type === "redeem")
    .reduce((s, t) => s + Math.abs(t.amount), 0);
  const byBranch = db.branches.map((br) => {
    const bs = paid.filter((b) => b.branchId === br.id);
    return {
      id: br.id,
      name: br.name,
      address: br.address,
      bills: bs.length,
      revenue: bs.reduce((s, b) => s + b.total, 0),
    };
  });
  const recentBills = db.bills
    .slice()
    .reverse()
    .slice(0, 8)
    .map((b) => {
      const branch = db.branches.find((x) => x.id === b.branchId);
      const customer = b.customerId
        ? db.users.find((u) => u.id === b.customerId)
        : null;
      return {
        id: b.id,
        code: b.code,
        branch: branch?.name || "—",
        customer: customer?.name || "—",
        total: b.total,
        points: b.pointsEarned,
        status: b.status,
        createdAt: b.createdAt,
      };
    });

  return (
    <div className="min-h-screen">
      <TopBar role={me.role} name={me.name} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <section>
          <h1 className="font-serif text-3xl text-espresso-900">Dashboard</h1>
          <p className="text-espresso-700/70 text-sm mt-1">
            A quick pulse of every branch.
          </p>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Metric label="Revenue" value={money(totalRevenue)} accent />
          <Metric label="Paid bills" value={String(paid.length)} />
          <Metric label="Customers" value={String(customers)} />
          <Metric
            label="Points · issued / redeemed"
            value={`${totalPointsIssued} / ${totalPointsRedeemed}`}
          />
        </section>

        <section className="grid lg:grid-cols-[1fr_360px] gap-6">
          <div className="card p-5">
            <h2 className="font-serif text-xl text-espresso-900 mb-4">Branches</h2>
            <div className="space-y-3">
              {byBranch.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl bg-cream-50 border border-espresso-800/10 p-4 flex items-center gap-4"
                >
                  <div className="grid place-items-center h-11 w-11 rounded-lg bg-espresso-800 text-cream-50 font-serif">
                    {b.name.slice(0, 1)}
                  </div>
                  <div className="flex-1">
                    <p className="text-espresso-900 font-medium">{b.name}</p>
                    <p className="text-xs text-espresso-700/60">{b.address || "No address"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-espresso-900 font-medium">{money(b.revenue)}</p>
                    <p className="text-xs text-espresso-700/60">{b.bills} bills</p>
                  </div>
                </div>
              ))}
              {byBranch.length === 0 && (
                <p className="text-sm text-espresso-700/60 text-center py-6">
                  No branches yet.
                </p>
              )}
            </div>
          </div>
          <BranchManager />
        </section>

        <section className="card p-5">
          <h2 className="font-serif text-xl text-espresso-900 mb-4">Recent bills</h2>
          {recentBills.length === 0 ? (
            <p className="text-sm text-espresso-700/60 text-center py-8">
              No bills yet. Head to the POS to create one.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-espresso-700/60">
                    <th className="py-2 pr-3">Code</th>
                    <th className="py-2 pr-3">Branch</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">Points</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso-800/10">
                  {recentBills.map((b) => (
                    <tr key={b.id} className="hover:bg-cream-50">
                      <td className="py-2.5 pr-3 font-mono text-espresso-900">#{b.code}</td>
                      <td className="py-2.5 pr-3">{b.branch}</td>
                      <td className="py-2.5 pr-3">{b.customer}</td>
                      <td className="py-2.5 pr-3">{money(b.total)}</td>
                      <td className="py-2.5 pr-3 text-terracotta-600">+{b.points}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={
                            b.status === "paid"
                              ? "chip bg-sage-400/20 text-espresso-800"
                              : b.status === "void"
                              ? "chip bg-terracotta-500/15 text-terracotta-600"
                              : "chip"
                          }
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-espresso-700/60">
                        {fmtDate(b.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`card p-5 ${accent ? "bg-gradient-to-br from-terracotta-400 to-terracotta-500 text-white border-terracotta-600/30" : ""}`}>
      <p className={`text-xs uppercase tracking-wide ${accent ? "text-white/80" : "text-espresso-700/60"}`}>
        {label}
      </p>
      <p className={`mt-1 font-serif text-3xl ${accent ? "text-white" : "text-espresso-900"}`}>
        {value}
      </p>
    </div>
  );
}
