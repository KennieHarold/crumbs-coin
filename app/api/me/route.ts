import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";

export async function GET() {
  const me = await currentUser();
  if (!me) return NextResponse.json(null);
  return NextResponse.json({
    id: me.id,
    name: me.name,
    email: me.email,
    role: me.role,
    points: me.points,
    branchId: me.branchId,
  });
}
