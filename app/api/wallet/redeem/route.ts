import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { mutate } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { amount, reward } = await req.json();
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const result = mutate((db) => {
    const user = db.users.find((u) => u.id === me.id)!;
    if (user.points < n) return { error: "Not enough points" as const };
    user.points -= n;
    db.txns.push({
      id: nanoid(8),
      userId: user.id,
      type: "redeem",
      amount: -n,
      note: reward ? String(reward) : "Reward redeemed",
      createdAt: new Date().toISOString(),
    });
    return { balance: user.points };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
