import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { TopBar } from "@/components/TopBar";
import { PosClient } from "./PosClient";

export default async function POSPage() {
  const me = await currentUser();
  if (!me) redirect("/login?next=/pos");
  if (me.role === "customer") redirect("/wallet");

  const db = readDB();
  const branches = db.branches;
  const defaultBranchId = me.branchId || branches[0]?.id;

  return (
    <div className="min-h-screen">
      <TopBar role={me.role} name={me.name} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="font-serif text-3xl text-espresso-900">Point of sale</h1>
            <p className="text-espresso-700/70 text-sm mt-1">
              Ring up an order, then show the QR for the customer to earn points.
            </p>
          </div>
        </div>
        <PosClient
          branches={branches}
          defaultBranchId={defaultBranchId || ""}
          canPickBranch={me.role === "admin"}
        />
      </main>
    </div>
  );
}
