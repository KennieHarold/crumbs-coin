import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { mutate } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (me.role !== "customer") {
    return NextResponse.json({ error: "Only customers can claim points" }, { status: 403 });
  }
  const { id } = await ctx.params;

  const result = mutate((db) => {
    const bill = db.bills.find((b) => b.id === id);
    if (!bill) return { error: "Bill not found" as const };
    if (bill.status === "void") return { error: "Bill is void" as const };
    if (bill.customerId) return { error: "Bill already claimed" as const };

    bill.customerId = me.id;
    bill.status = "paid";
    bill.claimedAt = new Date().toISOString();

    const user = db.users.find((u) => u.id === me.id)!;
    user.points += bill.pointsEarned;

    db.txns.push({
      id: nanoid(8),
      userId: me.id,
      billId: bill.id,
      type: "earn",
      amount: bill.pointsEarned,
      note: `Bill ${bill.code}`,
      createdAt: new Date().toISOString(),
    });

    return { bill, newBalance: user.points };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
