import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function GET() {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = readDB();
  const txns = db.txns
    .filter((t) => t.userId === me.id)
    .slice()
    .reverse();
  return NextResponse.json({
    user: { id: me.id, name: me.name, email: me.email, points: me.points },
    txns,
  });
}
