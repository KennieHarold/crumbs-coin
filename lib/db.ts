import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import type { DB } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function seed(): DB {
  const now = new Date().toISOString();
  const adminPw = bcrypt.hashSync("admin123", 8);
  const cashierPw = bcrypt.hashSync("cashier123", 8);
  const customerPw = bcrypt.hashSync("customer123", 8);

  const branch1 = { id: nanoid(8), name: "Downtown", address: "12 Market St", createdAt: now };
  const branch2 = { id: nanoid(8), name: "Riverside", address: "44 River Ln", createdAt: now };

  return {
    users: [
      { id: nanoid(8), name: "Owner", email: "admin@crumb.co", passwordHash: adminPw, role: "admin", points: 0, createdAt: now },
      { id: nanoid(8), name: "Sam Cashier", email: "cashier@crumb.co", passwordHash: cashierPw, role: "cashier", branchId: branch1.id, points: 0, createdAt: now },
      { id: nanoid(8), name: "Lee Loyal", email: "customer@crumb.co", passwordHash: customerPw, role: "customer", points: 120, phone: "555-0100", createdAt: now },
    ],
    branches: [branch1, branch2],
    bills: [],
    txns: [],
  };
}

let cache: DB | null = null;

export function readDB(): DB {
  ensureDir();
  if (cache) return cache;
  if (!fs.existsSync(DB_FILE)) {
    cache = seed();
    writeDB(cache);
    return cache;
  }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  cache = JSON.parse(raw) as DB;
  return cache;
}

export function writeDB(db: DB) {
  ensureDir();
  cache = db;
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

export function mutate<T>(fn: (db: DB) => T): T {
  const db = readDB();
  const result = fn(db);
  writeDB(db);
  return result;
}
