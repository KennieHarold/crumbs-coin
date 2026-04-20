"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export function BranchManager() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const res = await fetch("/api/branches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, address }),
    });
    setBusy(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setErr(d.error || "Failed to add branch");
      return;
    }
    setName("");
    setAddress("");
    router.refresh();
  }

  return (
    <div className="card p-5 h-fit">
      <h2 className="font-serif text-xl text-espresso-900 mb-1">Add a branch</h2>
      <p className="text-xs text-espresso-700/60 mb-4">Multi-branch support, out of the box.</p>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="label">Name</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Harbor Front"
            required
          />
        </div>
        <div>
          <label className="label">Address</label>
          <input
            className="input"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="10 Harbor Way"
          />
        </div>
        {err && <p className="text-sm text-terracotta-600">{err}</p>}
        <button disabled={busy || !name} className="btn-primary w-full">
          <Plus size={16} />
          {busy ? "Saving…" : "Add branch"}
        </button>
      </form>
    </div>
  );
}
