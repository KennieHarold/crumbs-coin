import { notFound, redirect } from "next/navigation";
import { readDB } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { TopBar } from "@/components/TopBar";
import { Brand } from "@/components/Brand";
import { ClaimPanel } from "./ClaimPanel";
import { money, fmtDate } from "@/lib/format";
import Link from "next/link";

export default async function BillView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = readDB();
  const bill = db.bills.find((b) => b.id === id);
  if (!bill) notFound();
  const branch = db.branches.find((b) => b.id === bill.branchId);
  const me = await currentUser();

  if (!me) {
    const next = `/bill/${id}`;
    return (
      <main className="min-h-screen">
        <div className="mx-auto max-w-3xl px-6 py-6">
          <Brand />
        </div>
        <div className="mx-auto max-w-md px-6 py-10">
          <BillCard bill={bill} branchName={branch?.name || "—"} />
          <div className="card p-5 mt-5 text-center">
            <p className="text-espresso-900 font-medium">Sign in to earn {bill.pointsEarned} points</p>
            <p className="text-espresso-700/70 text-sm mt-1">
              New here? It takes 20 seconds.
            </p>
            <div className="mt-4 flex gap-2 justify-center">
              <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn-primary">
                Sign in
              </Link>
              <Link href={`/signup?next=${encodeURIComponent(next)}`} className="btn-accent">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (me.role !== "customer") {
    redirect("/pos");
  }

  const alreadyClaimedByMe = bill.customerId === me.id;
  const claimedBySomeoneElse = !!bill.customerId && !alreadyClaimedByMe;

  return (
    <div className="min-h-screen">
      <TopBar role={me.role} name={me.name} points={me.points} />
      <main className="mx-auto max-w-md px-6 py-8">
        <BillCard bill={bill} branchName={branch?.name || "—"} />
        <div className="mt-5">
          {alreadyClaimedByMe ? (
            <div className="card p-5 text-center">
              <p className="chip bg-sage-400/20 text-espresso-800 mx-auto">Points added</p>
              <p className="mt-3 font-serif text-2xl text-espresso-900">
                + {bill.pointsEarned} points
              </p>
              <p className="text-espresso-700/60 text-sm">
                Claimed {bill.claimedAt ? fmtDate(bill.claimedAt) : ""}
              </p>
              <Link href="/wallet" className="btn-primary mt-4 inline-flex">
                View wallet
              </Link>
            </div>
          ) : claimedBySomeoneElse ? (
            <div className="card p-5 text-center">
              <p className="text-espresso-900 font-medium">This bill is already claimed.</p>
              <p className="text-espresso-700/60 text-sm mt-1">
                Each receipt can earn points once.
              </p>
            </div>
          ) : (
            <ClaimPanel billId={bill.id} points={bill.pointsEarned} />
          )}
        </div>
      </main>
    </div>
  );
}

function BillCard({
  bill,
  branchName,
}: {
  bill: {
    code: string;
    items: { name: string; price: number; qty: number }[];
    subtotal: number;
    tax: number;
    total: number;
    pointsEarned: number;
    createdAt: string;
  };
  branchName: string;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-espresso-700/60">Receipt</p>
          <p className="font-mono text-espresso-900 tracking-wider">#{bill.code}</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-espresso-700/60">Branch</p>
          <p className="text-espresso-900">{branchName}</p>
        </div>
      </div>
      <p className="text-xs text-espresso-700/60 mt-2">{fmtDate(bill.createdAt)}</p>
      <ul className="mt-5 divide-y divide-espresso-800/10">
        {bill.items.map((i, idx) => (
          <li key={idx} className="py-2 flex justify-between text-sm">
            <span className="text-espresso-900">
              {i.name} <span className="text-espresso-700/60">× {i.qty}</span>
            </span>
            <span className="text-espresso-900">{money(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-1 text-sm">
        <Line k="Subtotal" v={money(bill.subtotal)} />
        <Line k="Tax" v={money(bill.tax)} />
        <Line k="Total" v={money(bill.total)} strong />
      </div>
      <div className="mt-4 rounded-xl bg-terracotta-500/10 text-terracotta-600 px-4 py-3 text-sm flex justify-between">
        <span>Loyalty points</span>
        <span className="font-semibold">+ {bill.pointsEarned} pts</span>
      </div>
    </div>
  );
}

function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-espresso-700/70">{k}</span>
      <span className={strong ? "font-semibold text-espresso-900" : "text-espresso-900"}>{v}</span>
    </div>
  );
}
