import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { mutate, readDB } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.branches);
}

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { name, address } = await req.json();
  if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 });
  const branch = mutate((db) => {
    const b = {
      id: nanoid(8),
      name: String(name),
      address: address ? String(address) : "",
      createdAt: new Date().toISOString(),
    };
    db.branches.push(b);
    return b;
  });
  return NextResponse.json(branch);
}
