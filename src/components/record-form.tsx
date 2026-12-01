"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDay } from "@/lib/status";
import { findMachine, useFleet } from "./use-fleet";

export function RecordForm({ id }: { id: string }) {
  const { machines, save } = useFleet();
  const machine = findMachine(machines, id);
  const router = useRouter();
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(formatDay(new Date()));
  }, []);
  const [hours, setHours] = useState(machine ? String(machine.hours) : "");
  const [acres, setAcres] = useState(machine?.acres === null || machine?.acres === undefined ? "" : String(machine.acres));
  const [intervalId, setIntervalId] = useState(machine?.intervals[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [parts, setParts] = useState("");
  const [technician, setTechnician] = useState("");
  const [cost, setCost] = useState("");
  const [returnToService, setReturnToService] = useState(false);
  const [error, setError] = useState("");

  if (!machine) {
    return <p>Unknown machine.</p>;
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsedHours = Number(hours);
    if (!date || !Number.isFinite(parsedHours) || parsedHours < 0) {
      setError("Date and engine hours are required.");
      return;
    }
    if (!technician.trim()) {
      setError("Add the technician name.");
      return;
    }
    const parsedAcres = acres.trim() === "" ? null : Number(acres);
    const parsedCost = cost.trim() === "" ? null : Number(cost);
    save(machine!.id, {
      date,
      hours: parsedHours,
      acres: parsedAcres !== null && Number.isFinite(parsedAcres) ? parsedAcres : null,
      intervalId,
      notes,
      parts,
      technician,
      cost: parsedCost !== null && Number.isFinite(parsedCost) ? parsedCost : null,
      returnToService,
    });
    router.push(`/equipment/${machine!.id}`);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Link href={`/equipment/${machine.id}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-case">
        <ChevronLeft size={18} /> {machine.name}
      </Link>
      <h1 className="text-3xl font-semibold">Add record</h1>
      <Field label="Date">
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required className={inputClass} />
      </Field>
      <Field label="Engine hours">
        <input inputMode="decimal" value={hours} onChange={(event) => setHours(event.target.value)} required className={inputClass} />
      </Field>
      <Field label="Acres (optional)">
        <input inputMode="decimal" value={acres} onChange={(event) => setAcres(event.target.value)} className={inputClass} />
      </Field>
      <Field label="Service type">
        <select value={intervalId} onChange={(event) => setIntervalId(event.target.value)} className={inputClass}>
          {machine.intervals.map((interval) => (
            <option key={interval.id} value={interval.id}>
              {interval.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Notes">
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className={inputClass} />
      </Field>
      <Field label="Parts used">
        <input value={parts} onChange={(event) => setParts(event.target.value)} className={inputClass} />
      </Field>
      <Field label="Technician">
        <input value={technician} onChange={(event) => setTechnician(event.target.value)} required className={inputClass} />
      </Field>
      <Field label="Cost (optional)">
        <input inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} className={inputClass} />
      </Field>
      {!machine.inService && (
        <label className="flex min-h-12 items-center gap-3 text-base">
          <input type="checkbox" checked={returnToService} onChange={(event) => setReturnToService(event.target.checked)} className="h-5 w-5" />
          Back in service
        </label>
      )}
      {error && <p className="text-sm font-medium text-case">{error}</p>}
      <button type="submit" className="flex min-h-14 w-full items-center justify-center rounded-2xl bg-case text-lg font-semibold text-white">
        Save record
      </button>
    </form>
  );
}

const inputClass =
  "min-h-12 w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3 text-base outline-none ring-case focus:ring-2";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
