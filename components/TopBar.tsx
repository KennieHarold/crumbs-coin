import Link from "next/link";
import { Brand } from "./Brand";
import { LogoutButton } from "./LogoutButton";
import type { Role } from "@/lib/types";

export function TopBar({
  role,
  name,
  points,
}: {
  role: Role;
  name: string;
  points?: number;
}) {
  return (
    <header className="sticky top-0 z-10 bg-cream-50/80 backdrop-blur border-b border-espresso-800/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Brand href={role === "admin" ? "/admin" : role === "cashier" ? "/pos" : "/wallet"} />
        <nav className="flex items-center gap-1.5">
          {role === "admin" && (
            <>
              <NavLink href="/admin">Dashboard</NavLink>
              <NavLink href="/pos">POS</NavLink>
            </>
          )}
          {role === "cashier" && <NavLink href="/pos">POS</NavLink>}
          {role === "customer" && (
            <>
              <NavLink href="/wallet">Wallet</NavLink>
              {typeof points === "number" && (
                <span className="chip bg-terracotta-500/10 text-terracotta-600 ml-1">
                  ✦ {points} pts
                </span>
              )}
            </>
          )}
          <span className="hidden sm:inline text-sm text-espresso-700/70 px-2">
            Hi, {name.split(" ")[0]}
          </span>
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-1.5 text-sm text-espresso-800 hover:bg-cream-100 transition"
    >
      {children}
    </Link>
  );
}
