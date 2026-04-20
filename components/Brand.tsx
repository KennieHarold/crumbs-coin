import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span className="grid place-items-center h-9 w-9 rounded-xl bg-espresso-800 text-cream-50 font-serif text-lg shadow-sm group-hover:bg-espresso-900 transition">
        ☕
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-serif text-lg text-espresso-900">Crumb &amp; Coin</span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-espresso-700/60">
          loyalty · made warm
        </span>
      </span>
    </Link>
  );
}
