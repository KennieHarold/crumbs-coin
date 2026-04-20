import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function GET() {
  const me = await currentUser();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = readDB();
  const totalRevenue = db.bills
    .filter((b) => b.status === "paid")
    .reduce((s, b) => s + b.total, 0);
  const totalPointsIssued = db.txns
    .filter((t) => t.type === "earn")
    .reduce((s, t) => s + t.amount, 0);
  const totalPointsRedeemed = db.txns
    .filter((t) => t.type === "redeem")
    .reduce((s, t) => s + Math.abs(t.amount), 0);
  const customers = db.users.filter((u) => u.role === "customer").length;
  const byBranch = db.branches.map((br) => {
    const paid = db.bills.filter((b) => b.branchId === br.id && b.status === "paid");
    return {
      id: br.id,
      name: br.name,
      address: br.address,
      bills: paid.length,
      revenue: paid.reduce((s, b) => s + b.total, 0),
    };
  });
  return NextResponse.json({
    totalRevenue,
    totalBills: db.bills.length,
    paidBills: db.bills.filter((b) => b.status === "paid").length,
    customers,
    totalPointsIssued,
    totalPointsRedeemed,
    byBranch,
    recentBills: db.bills.slice(-10).reverse(),
  });
}
