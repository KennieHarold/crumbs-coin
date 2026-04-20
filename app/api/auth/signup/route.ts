import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { mutate } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { name, email, password, phone } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const result = mutate((db) => {
    const exists = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (exists) return { error: "Email already in use" as const };
    const user = {
      id: nanoid(8),
      name: String(name),
      email: String(email),
      passwordHash: bcrypt.hashSync(String(password), 8),
      role: "customer" as const,
      points: 0,
      phone: phone ? String(phone) : undefined,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return { user };
  });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }
  await createSession(result.user);
  return NextResponse.json({ id: result.user.id, role: result.user.role });
}
