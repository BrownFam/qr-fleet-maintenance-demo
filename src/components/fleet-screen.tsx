"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { nextService, machineStatus, statusLabel } from "@/lib/status";
import type { MachineStatus } from "@/lib/types";
import { StatusChip } from "./status-chip";
import { useFleet } from "./use-fleet";

const FILTERS: Array<MachineStatus | "all"> = ["all", "overdue", "due-soon", "down", "ok"];

function meterLine(machineId: string, hours: number, acres: number | null): string {
  if (machineId === "early-riser-2150s" && acres !== null) return `${acres.toLocaleString()} ac`;
  return `${hours.toLocaleString()} hrs`;
}

export function FleetScreen() {
  const { machines } = useFleet();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MachineStatus | "all">("all");
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    setToday(new Date());
  }, []);

  const decorated = machines.map((machine) => ({
    machine,
    status: machineStatus(machine, today),
    next: nextService(machine, today),
  }));

  const counts = {
    total: decorated.length,
    overdue: decorated.filter((item) => item.status === "overdue").length,
    dueSoon: decorated.filter((item) => item.status === "due-soon").length,
    down: decorated.filter((item) => item.status === "down").length,
  };

  const alerts = decorated.filter((item) => item.status === "overdue" || item.status === "due-soon" || item.status === "down");
  const visible = decorated.filter((item) => {
    const hay = `${item.machine.name} ${item.machine.model} ${item.machine.location}`.toLowerCase();
    const matchesQuery = hay.includes(query.trim().toLowerCase());
    const matchesFilter = filter === "all" || item.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--muted)]">Shop</p>
        <h1 className="text-3xl font-semibold tracking-tight">Fleet</h1>
      </header>

      <section className="grid grid-cols-4 gap-2">
        <Count label="Total" value={counts.total} />
        <Count label="Overdue" value={counts.overdue} tone="text-case" />
        <Count label="Due soon" value={counts.dueSoon} tone="text-amber-700 dark:text-amber-300" />
        <Count label="Down" value={counts.down} />
      </section>

      {alerts.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Needs attention</h2>
          <ul className="space-y-2">
            {alerts.map(({ machine, status, next }) => (
              <li key={machine.id}>
                <Link
                  href={`/equipment/${machine.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 shadow-card"
                >
                  <span>
                    <span className="block font-semibold">{machine.name}</span>
                    <span className="block text-sm text-[var(--muted)]">
                      {next ? next.interval.label : "No interval"}
                    </span>
                  </span>
                  <StatusChip status={status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, model, location"
          className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] pl-10 pr-3 text-base outline-none ring-case focus:ring-2"
          aria-label="Search machines"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${
              filter === item ? "bg-ink-900 text-white dark:bg-stone-100 dark:text-stone-900" : "bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--line)]"
            }`}
          >
            {item === "all" ? "All" : statusLabel(item)}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {visible.map(({ machine, status, next }) => (
          <li key={machine.id}>
            <Link
              href={`/equipment/${machine.id}`}
              className="block rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-card transition active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{machine.name}</h2>
                  <p className="text-sm text-[var(--muted)]">{machine.model}</p>
                </div>
                <StatusChip status={status} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-[var(--muted)]">Meter</dt>
                  <dd className="text-base font-medium">{meterLine(machine.id, machine.hours, machine.acres)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Next service</dt>
                  <dd className="text-base font-medium">{next ? next.interval.label : "—"}</dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="text-center text-[var(--muted)]">No machines match.</p>}
    </div>
  );
}

function Count({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-2xl bg-[var(--surface)] px-2 py-3 text-center shadow-card">
      <div className={`text-2xl font-semibold ${tone ?? ""}`}>{value}</div>
      <div className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">{label}</div>
    </div>
  );
}
