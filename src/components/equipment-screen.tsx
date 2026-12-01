"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { machineStatus, snapshotInterval, statusLabel } from "@/lib/status";
import { StatusChip } from "./status-chip";
import { findMachine, useFleet } from "./use-fleet";

export function EquipmentScreen({ id }: { id: string }) {
  const { machines } = useFleet();
  const machine = findMachine(machines, id);
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    setToday(new Date());
  }, []);

  if (!machine) {
    return (
      <div className="space-y-4">
        <Back />
        <h1 className="text-2xl font-semibold">Unknown machine</h1>
        <p className="text-[var(--muted)]">That id is not in the demo fleet.</p>
      </div>
    );
  }

  const status = machineStatus(machine, today);
  const snaps = machine.intervals
    .map((interval) => snapshotInterval(machine, interval, today))
    .sort((a, b) => a.remaining - b.remaining);
  const next = snaps[0];

  return (
    <div className="space-y-5">
      <Back />
      <header className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{machine.name}</h1>
          <StatusChip status={status} />
        </div>
        <p className="text-[var(--muted)]">
          {machine.year} {machine.model}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 rounded-3xl bg-[var(--surface)] p-4 shadow-card">
        <Fact label="Serial" value={machine.serial} />
        <Fact label="Location" value={machine.location} />
        <Fact label="Engine hours" value={machine.hours.toLocaleString()} />
        <Fact label="Acres" value={machine.acres === null ? "—" : machine.acres.toLocaleString()} />
      </section>

      {next && (
        <section className="rounded-3xl bg-[var(--surface)] p-4 shadow-card">
          <p className="text-sm text-[var(--muted)]">Next up</p>
          <h2 className="text-xl font-semibold">{next.interval.label}</h2>
          <p className="mt-1 text-sm">
            {next.datePending
              ? "Checking the date"
              : next.remaining <= 0
                ? `${Math.abs(next.remaining)} ${next.unit} past due`
                : `${next.remaining} ${next.unit} remaining`}
          </p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
            <div
              className={`h-full rounded-full ${next.state === "overdue" ? "bg-case" : next.state === "due-soon" ? "bg-amber-500" : "bg-emerald-600"}`}
              style={{ width: `${Math.min(100, Math.max(6, next.ratio * 100))}%` }}
            />
          </div>
        </section>
      )}

      <Link
        href={`/equipment/${machine.id}/new`}
        className="flex min-h-14 items-center justify-center rounded-2xl bg-case text-lg font-semibold text-white"
      >
        Add maintenance record
      </Link>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Service intervals</h2>
        <ul className="space-y-2">
          {snaps.map((snap) => (
            <li key={snap.interval.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{snap.interval.label}</span>
                <span className="text-sm font-semibold">{statusLabel(snap.state === "ok" ? "ok" : snap.state)}</span>
              </div>
              <p className="text-sm text-[var(--muted)]">
                Every {snap.interval.every.toLocaleString()} {snap.unit === "days" ? "days" : snap.unit}.{" "}
                {snap.datePending ? "date pending" : snap.remaining <= 0 ? `${Math.abs(snap.remaining)} past` : `${snap.remaining} left`}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">History</h2>
        <ol className="space-y-3 border-l-2 border-[var(--line)] pl-4">
          {machine.history.map((record) => (
            <li key={record.id}>
              <p className="text-sm text-[var(--muted)]">{record.date}</p>
              <p className="font-semibold">{labelFor(machine, record.intervalId)}</p>
              <p className="text-sm">
                {record.hours.toLocaleString()} hrs
                {record.acres !== null ? ` · ${record.acres.toLocaleString()} ac` : ""} · {record.technician}
              </p>
              {record.notes && <p className="mt-1 text-sm text-[var(--muted)]">{record.notes}</p>}
              {record.parts && <p className="text-sm">Parts: {record.parts}</p>}
              {record.cost !== null && <p className="text-sm">Cost ${record.cost.toLocaleString()}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function labelFor(machine: { intervals: { id: string; label: string }[] }, intervalId: string): string {
  return machine.intervals.find((interval) => interval.id === intervalId)?.label ?? intervalId;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</dt>
      <dd className="text-base font-medium">{value}</dd>
    </div>
  );
}

function Back() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-case">
      <ChevronLeft size={18} /> Fleet
    </Link>
  );
}
