import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { readDB } from "./db";
import type { User } from "./types";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "crumb-and-coin-dev-secret-change-me"
);
const COOKIE = "session";

export type SessionPayload = {
  uid: string;
  role: "admin" | "cashier" | "customer";
};

export async function createSession(user: User) {
  const token = await new SignJWT({ uid: user.id, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return { uid: payload.uid as string, role: payload.role as SessionPayload["role"] };
  } catch {
    return null;
  }
}

export async function currentUser(): Promise<User | null> {
  const s = await getSession();
  if (!s) return null;
  const db = readDB();
  return db.users.find((u) => u.id === s.uid) || null;
}
