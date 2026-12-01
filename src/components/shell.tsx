"use client";

import Link from "next/link";
import { BottomNav } from "./bottom-nav";
import { useFleet } from "./use-fleet";

export function Shell({ children }: { children: React.ReactNode }) {
  const { sessionOnly } = useFleet();
  return (
    <>
      <div className="no-print border-b border-amber-300 bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-950">
        Demo data. Nothing here is a live shop record.{" "}
        <Link href="/about" className="underline">
          About
        </Link>
      </div>
      {sessionOnly && (
        <p className="no-print bg-stone-800 px-4 py-2 text-center text-sm font-medium text-stone-50">
          Saved for this session only
        </p>
      )}
      <main className="mx-auto min-h-dvh w-full max-w-lg px-4 pb-28 pt-4">{children}</main>
      <BottomNav />
    </>
  );
}
