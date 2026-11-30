"use client";

import { QrCode, Tags, Tractor } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Fleet", icon: Tractor },
  { href: "/scan", label: "Scan", icon: QrCode, center: true },
  { href: "/tags", label: "Tags", icon: Tags },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/tags") && pathname !== "/tags") return null;

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid max-w-lg grid-cols-3">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          if ("center" in item) {
            return (
              <li key={item.href} className="flex justify-center">
                <Link
                  href={item.href}
                  className="-mt-5 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-case text-white shadow-lg"
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={28} />
                  <span className="text-[11px] font-semibold">{item.label}</span>
                </Link>
              </li>
            );
          }
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-medium ${active ? "text-case" : "text-[var(--muted)]"}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={22} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
