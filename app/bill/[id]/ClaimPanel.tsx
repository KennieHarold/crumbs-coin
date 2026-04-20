"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export function ClaimPanel({ billId, points }: { billId: string; points: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function claim() {
    setLoading(true);
    setErr(null);
    const res = await fetch(`/api/bills/${billId}/claim`, { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setErr(d.error || "Could not claim");
      return;
    }
    router.refresh();
  }

  return (
    <div className="card p-5 text-center">
      <p className="text-espresso-900 font-medium">Ready to earn {points} points?</p>
      <p className="text-espresso-700/60 text-sm mt-1">
        Tap the button to add them to your wallet.
      </p>
      <button onClick={claim} disabled={loading} className="btn-accent w-full mt-4">
        <Sparkles size={16} />
        {loading ? "Claiming…" : `Claim ${points} points`}
      </button>
      {err && <p className="text-sm text-terracotta-600 mt-3">{err}</p>}
    </div>
  );
}
