"use client";

import Link from "next/link";
import { useState } from "react";
import { useFleet } from "./use-fleet";

export function AboutScreen() {
  const { reset } = useFleet();
  const [done, setDone] = useState(false);

  return (
    <div className="space-y-4">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-case">
        Back to fleet
      </Link>
      <h1 className="text-3xl font-semibold">About this demo</h1>
      <p>
        Walk up to a machine, scan the tag, and land on its service page. Records stay in this browser only.
        The fleet is sample Case IH-style equipment. Names are descriptive. This demo does not use Case IH logos.
      </p>
      <button
        type="button"
        className="min-h-12 rounded-2xl bg-ink-900 px-4 font-semibold text-white dark:bg-stone-100 dark:text-stone-900"
        onClick={() => {
          reset();
          setDone(true);
        }}
      >
        Reset demo data
      </button>
      {done && <p className="text-sm">Demo records cleared. Seed history is back.</p>}
    </div>
  );
}
