"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Gift, Sparkles } from "lucide-react";
import { money, fmtDate } from "@/lib/format";
import type { PointsTxn } from "@/lib/types";

const REWARDS = [
  { name: "Free espresso", cost: 50, emoji: "☕" },
  { name: "Any pastry", cost: 80, emoji: "🥐" },
  { name: "Lunch combo", cost: 150, emoji: "🥪" },
  { name: "Branch-wide 20% off", cost: 220, emoji: "✨" },
];

type Bill = {
  id: string;
  code: string;
  total: number;
  pointsEarned: number;
  createdAt: string;
};

export function WalletClient({
  user,
  txns,
  recentBills,
}: {
  user: { name: string; points: number };
  txns: PointsTxn[];
  recentBills: Bill[];
}) {
  const router = useRouter();
  const [points, setPoints] = useState(user.points);
  const [history, setHistory] = useState(txns);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function redeem(r: (typeof REWARDS)[number]) {
    if (points < r.cost) {
      setErr("Not enough points yet.");
      return;
    }
    setErr(null);
    setBusy(r.name);
    const res = await fetch("/api/wallet/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: r.cost, reward: r.name }),
    });
    setBusy(null);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setErr(d.error || "Redeem failed");
      return;
    }
    const data = await res.json();
    setPoints(data.balance);
    setHistory((h) => [
      {
        id: crypto.randomUUID(),
        userId: "",
        type: "redeem",
        amount: -r.cost,
        note: r.name,
        createdAt: new Date().toISOString(),
      },
      ...h,
    ]);
    router.refresh();
  }

  const nextReward = REWARDS.find((r) => r.cost > points) || REWARDS[REWARDS.length - 1];
  const pctToNext = Math.min(100, Math.round((points / nextReward.cost) * 100));

  return (
    <div className="space-y-6">
      <div className="card p-7 bg-gradient-to-br from-espresso-800 to-espresso-900 text-cream-100 border-espresso-900/20">
        <p className="text-cream-100/70 text-xs uppercase tracking-wide">Your wallet</p>
        <div className="mt-1 flex items-end justify-between">
          <div>
            <p className="font-serif text-5xl">{points}</p>
            <p className="text-cream-100/70 text-sm mt-1">loyalty points</p>
          </div>
          <div className="text-right">
            <p className="text-cream-100/70 text-xs">Hi, {user.name.split(" ")[0]}</p>
            <p className="chip !bg-cream-100/10 !text-cream-100 mt-2">
              <Sparkles size={12} /> Member
            </p>
          </div>
        </div>
        <div className="mt-5">
          <div className="flex justify-between text-xs text-cream-100/70 mb-1.5">
            <span>Next: {nextReward.name}</span>
            <span>
              {points} / {nextReward.cost}
            </span>
          </div>
          <div className="h-2 rounded-full bg-cream-100/10 overflow-hidden">
            <div
              className="h-full bg-terracotta-400 transition-all"
              style={{ width: `${pctToNext}%` }}
            />
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-3">
          <Gift size={18} className="text-espresso-800" />
          <h2 className="font-serif text-2xl text-espresso-900">Rewards</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {REWARDS.map((r) => {
            const canRedeem = points >= r.cost;
            return (
              <div key={r.name} className="card p-4 flex items-center gap-4">
                <div className="text-3xl">{r.emoji}</div>
                <div className="flex-1">
                  <p className="text-espresso-900 font-medium">{r.name}</p>
                  <p className="text-xs text-espresso-700/60">{r.cost} points</p>
                </div>
                <button
                  onClick={() => redeem(r)}
                  disabled={!canRedeem || busy === r.name}
                  className={canRedeem ? "btn-accent !py-2 !px-3" : "btn-outline !py-2 !px-3"}
                >
                  {busy === r.name ? "…" : canRedeem ? "Redeem" : "Locked"}
                </button>
              </div>
            );
          })}
        </div>
        {err && <p className="text-sm text-terracotta-600 mt-3">{err}</p>}
      </section>

      {recentBills.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl text-espresso-900 mb-3">Recent bills</h2>
          <div className="card divide-y divide-espresso-800/10">
            {recentBills.map((b) => (
              <Link
                key={b.id}
                href={`/bill/${b.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-cream-50 transition"
              >
                <div>
                  <p className="text-espresso-900 font-mono text-sm">#{b.code}</p>
                  <p className="text-xs text-espresso-700/60">{fmtDate(b.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-espresso-900">{money(b.total)}</p>
                  <p className="text-xs text-terracotta-600">+ {b.pointsEarned} pts</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-serif text-2xl text-espresso-900 mb-3">Activity</h2>
        {history.length === 0 ? (
          <div className="card p-6 text-center text-sm text-espresso-700/60">
            No activity yet. Scan a bill's QR to earn your first points.
          </div>
        ) : (
          <div className="card divide-y divide-espresso-800/10">
            {history.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between px-5 py-3"
              >
                <div>
                  <p className="text-sm text-espresso-900">
                    {t.type === "earn" ? "Earned" : t.type === "redeem" ? "Redeemed" : "Adjusted"}{" "}
                    {t.note ? <span className="text-espresso-700/60">· {t.note}</span> : null}
                  </p>
                  <p className="text-xs text-espresso-700/60">{fmtDate(t.createdAt)}</p>
                </div>
                <p
                  className={
                    t.amount >= 0
                      ? "text-sage-500 font-medium"
                      : "text-terracotta-600 font-medium"
                  }
                >
                  {t.amount > 0 ? "+" : ""}
                  {t.amount}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
