"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setErr(d.error || "Signup failed");
      return;
    }
    router.push(next || "/wallet");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label">Name</label>
        <input className="input" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Lee Loyal" />
      </div>
      <div>
        <label className="label">Email</label>
        <input className="input" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@crumb.co" />
      </div>
      <div>
        <label className="label">Phone (optional)</label>
        <input className="input" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="555-0100" />
      </div>
      <div>
        <label className="label">Password</label>
        <input className="input" type="password" required minLength={6} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="at least 6 characters" />
      </div>
      {err && <p className="text-sm text-terracotta-600 bg-terracotta-500/10 rounded-lg px-3 py-2">{err}</p>}
      <button type="submit" disabled={loading} className="btn-accent w-full">
        {loading ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}
