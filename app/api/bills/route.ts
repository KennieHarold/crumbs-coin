import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { mutate, readDB } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { pointsFor } from "@/lib/format";
import type { BillItem } from "@/lib/types";

export async function GET() {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = readDB();
  let bills = db.bills;
  if (me.role === "cashier") {
    bills = bills.filter((b) => b.cashierId === me.id);
  } else if (me.role === "customer") {
    bills = bills.filter((b) => b.customerId === me.id);
  }
  return NextResponse.json(bills.slice().reverse());
}

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me || (me.role !== "cashier" && me.role !== "admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const items = (body.items as BillItem[] | undefined) || [];
  const branchId = body.branchId || me.branchId;
  if (!branchId) return NextResponse.json({ error: "Missing branch" }, { status: 400 });
  if (!items.length) return NextResponse.json({ error: "No items" }, { status: 400 });

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const pointsEarned = pointsFor(total);

  const bill = mutate((db) => {
    const b = {
      id: nanoid(10),
      code: nanoid(6).toUpperCase(),
      branchId,
      cashierId: me.id,
      items,
      subtotal,
      tax,
      total,
      pointsEarned,
      status: "open" as const,
      createdAt: new Date().toISOString(),
    };
    db.bills.push(b);
    return b;
  });
  return NextResponse.json(bill);
}
