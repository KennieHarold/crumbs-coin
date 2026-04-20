import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const db = readDB();
  const bill = db.bills.find((b) => b.id === id);
  if (!bill) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const branch = db.branches.find((b) => b.id === bill.branchId);
  return NextResponse.json({ ...bill, branchName: branch?.name });
}
