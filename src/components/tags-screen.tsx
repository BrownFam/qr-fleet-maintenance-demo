"use client";

import Link from "next/link";
import { useFleet } from "./use-fleet";
import { TagCard } from "./tag-card";

export function TagsScreen({ onlyId }: { onlyId?: string }) {
  const { machines } = useFleet();
  const shown = onlyId ? machines.filter((machine) => machine.id === onlyId) : machines;

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{onlyId ? "Tag" : "Tags"}</h1>
        <button type="button" onClick={() => window.print()} className="min-h-11 rounded-2xl bg-ink-900 px-4 font-semibold text-white dark:bg-stone-100 dark:text-stone-900">
          Print
        </button>
      </div>
      <ul className="grid gap-4">
        {shown.map((machine) => (
          <li key={machine.id}>
            <TagCard id={machine.id} name={machine.name} model={machine.model} serial={machine.serial} />
            {!onlyId && (
              <Link href={`/tags/${machine.id}`} className="no-print mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-case">
                Open single tag
              </Link>
            )}
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p>No tag for that machine.</p>}
    </div>
  );
}
