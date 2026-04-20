"use client";
import { useMemo, useState } from "react";
import { Minus, Plus, Trash2, RotateCcw, Receipt } from "lucide-react";
import type { Branch, BillItem } from "@/lib/types";
import { money } from "@/lib/format";
import { BillQR } from "@/components/BillQR";

const MENU = [
  { name: "Espresso", price: 3.5, emoji: "☕" },
  { name: "Latte", price: 4.75, emoji: "🥛" },
  { name: "Cappuccino", price: 4.5, emoji: "🫖" },
  { name: "Blueberry Tart", price: 5.25, emoji: "🫐" },
  { name: "Croissant", price: 3.75, emoji: "🥐" },
  { name: "Avocado Toast", price: 9.5, emoji: "🥑" },
  { name: "Grilled Panini", price: 8.75, emoji: "🥪" },
  { name: "House Salad", price: 7.5, emoji: "🥗" },
];

type CreatedBill = {
  id: string;
  code: string;
  subtotal: number;
  tax: number;
  total: number;
  pointsEarned: number;
};

export function PosClient({
  branches,
  defaultBranchId,
  canPickBranch,
}: {
  branches: Branch[];
  defaultBranchId: string;
  canPickBranch: boolean;
}) {
  const [branchId, setBranchId] = useState(defaultBranchId);
  const [cart, setCart] = useState<BillItem[]>([]);
  const [bill, setBill] = useState<CreatedBill | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  function add(name: string, price: number) {
    setCart((c) => {
      const idx = c.findIndex((i) => i.name === name);
      if (idx >= 0) {
        const next = [...c];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...c, { name, price, qty: 1 }];
    });
  }

  function changeQty(name: string, delta: number) {
    setCart((c) =>
      c
        .map((i) => (i.name === name ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  function remove(name: string) {
    setCart((c) => c.filter((i) => i.name !== name));
  }

  function reset() {
    setCart([]);
    setBill(null);
    setErr(null);
  }

  async function createBill() {
    setErr(null);
    setLoading(true);
    const res = await fetch("/api/bills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId, items: cart }),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setErr(d.error || "Could not create bill");
      return;
    }
    const b = await res.json();
    setBill(b);
  }

  if (bill) {
    return (
      <div className="card p-8 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <p className="chip bg-sage-400/20 text-espresso-800">Bill ready</p>
          <h2 className="font-serif text-3xl text-espresso-900 mt-3">Show the QR</h2>
          <p className="text-espresso-700/70 text-sm mt-2 max-w-sm">
            The customer scans this to view the bill and add {bill.pointsEarned} loyalty
            points to their wallet.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm max-w-sm">
            <Row k="Code" v={bill.code} />
            <Row k="Subtotal" v={money(bill.subtotal)} />
            <Row k="Tax" v={money(bill.tax)} />
            <Row k="Total" v={money(bill.total)} strong />
            <Row k="Points" v={`+ ${bill.pointsEarned}`} />
          </div>
          <div className="mt-7 flex gap-2">
            <button onClick={reset} className="btn-primary">
              <RotateCcw size={16} /> New order
            </button>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <BillQR billId={bill.id} code={bill.code} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6">
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-espresso-900">Menu</h2>
          {canPickBranch ? (
            <select
              className="input !w-auto !py-1.5"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="chip">
              {branches.find((b) => b.id === branchId)?.name || "—"}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {MENU.map((m) => (
            <button
              key={m.name}
              onClick={() => add(m.name, m.price)}
              className="group text-left rounded-xl bg-cream-50 border border-espresso-800/10 hover:border-terracotta-500/40 hover:bg-white px-4 py-4 transition"
            >
              <div className="text-2xl">{m.emoji}</div>
              <p className="mt-2 text-sm font-medium text-espresso-900">{m.name}</p>
              <p className="text-xs text-espresso-700/70">{money(m.price)}</p>
            </button>
          ))}
        </div>
      </div>

      <aside className="card p-5 h-fit sticky top-20">
        <div className="flex items-center gap-2 mb-4">
          <Receipt size={18} className="text-espresso-800" />
          <h2 className="font-serif text-xl text-espresso-900">Order</h2>
        </div>
        {cart.length === 0 ? (
          <p className="text-sm text-espresso-700/60 py-8 text-center">
            Tap items to add them.
          </p>
        ) : (
          <ul className="divide-y divide-espresso-800/10">
            {cart.map((i) => (
              <li key={i.name} className="py-2.5 flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium text-espresso-900">{i.name}</p>
                  <p className="text-xs text-espresso-700/60">{money(i.price)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => changeQty(i.name, -1)} className="btn-ghost !px-1.5 !py-1.5">
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm">{i.qty}</span>
                  <button onClick={() => changeQty(i.name, 1)} className="btn-ghost !px-1.5 !py-1.5">
                    <Plus size={14} />
                  </button>
                  <button onClick={() => remove(i.name)} className="btn-ghost !px-1.5 !py-1.5 text-terracotta-600">
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 space-y-1.5 text-sm">
          <Row k="Subtotal" v={money(subtotal)} />
          <Row k="Tax (8%)" v={money(tax)} />
          <Row k="Total" v={money(total)} strong />
          <Row k="Points earned" v={`+ ${Math.floor(total)}`} accent />
        </div>
        {err && <p className="mt-3 text-xs text-terracotta-600">{err}</p>}
        <button
          onClick={createBill}
          disabled={!cart.length || loading || !branchId}
          className="btn-accent w-full mt-5"
        >
          {loading ? "Creating…" : "Generate QR bill"}
        </button>
        {cart.length > 0 && (
          <button onClick={reset} className="btn-ghost w-full mt-2">
            Clear
          </button>
        )}
      </aside>
    </div>
  );
}

function Row({ k, v, strong, accent }: { k: string; v: string; strong?: boolean; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-espresso-700/70">{k}</span>
      <span
        className={
          accent
            ? "font-medium text-terracotta-600"
            : strong
            ? "font-semibold text-espresso-900"
            : "text-espresso-900"
        }
      >
        {v}
      </span>
    </div>
  );
}
