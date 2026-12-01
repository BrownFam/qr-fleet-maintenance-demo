import type {
  IntervalState,
  Machine,
  MachineStatus,
  ServiceInterval,
} from "./types";

export const DUE_SOON_AT = 0.88;

export type IntervalSnapshot = {
  interval: ServiceInterval;
  current: number;
  dueAt: number;
  remaining: number;
  ratio: number;
  state: IntervalState;
  unit: "hrs" | "ac" | "days";
  datePending: boolean;
};

function parseDay(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function dayStamp(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function snapshotInterval(
  machine: Machine,
  interval: ServiceInterval,
  today: Date | null,
): IntervalSnapshot {
  if (interval.meter === "calendar" && today === null) {
    return {
      interval,
      current: 0,
      dueAt: interval.every,
      remaining: interval.every,
      ratio: 0,
      state: "ok",
      unit: "days",
      datePending: true,
    };
  }
  if (interval.meter === "calendar" && today) {
    const last = parseDay(interval.lastDate);
    const due = last + interval.every * 86_400_000;
    const now = dayStamp(today);
    const elapsedDays = Math.round((now - last) / 86_400_000);
    const remaining = Math.round((due - now) / 86_400_000);
    const ratio = interval.every === 0 ? 1 : elapsedDays / interval.every;
    return {
      interval,
      current: elapsedDays,
      dueAt: interval.every,
      remaining,
      ratio,
      state: stateFor(remaining, ratio),
      unit: "days",
      datePending: false,
    };
  }

  const current = interval.meter === "hours" ? machine.hours : machine.acres ?? 0;
  const dueAt = interval.lastMeter + interval.every;
  const remaining = dueAt - current;
  const used = current - interval.lastMeter;
  const ratio = interval.every === 0 ? 1 : used / interval.every;
  return {
    interval,
    current,
    dueAt,
    remaining,
    ratio,
    state: stateFor(remaining, ratio),
    unit: interval.meter === "hours" ? "hrs" : "ac",
    datePending: false,
  };
}

function stateFor(remaining: number, ratio: number): IntervalState {
  if (remaining <= 0) return "overdue";
  if (ratio >= DUE_SOON_AT) return "due-soon";
  return "ok";
}

const RANK: Record<MachineStatus, number> = {
  ok: 0,
  "due-soon": 1,
  overdue: 2,
  down: 3,
};

export function machineStatus(machine: Machine, today: Date | null): MachineStatus {
  if (!machine.inService) return "down";
  let worst: MachineStatus = "ok";
  for (const interval of machine.intervals) {
    const state = snapshotInterval(machine, interval, today).state;
    if (RANK[state] > RANK[worst]) worst = state;
  }
  return worst;
}

export function nextService(machine: Machine, today: Date | null): IntervalSnapshot | null {
  const snaps = machine.intervals
    .map((interval) => snapshotInterval(machine, interval, today))
    .filter((snap) => !snap.datePending);
  snaps.sort((a, b) => a.remaining / Math.max(a.interval.every, 1) - b.remaining / Math.max(b.interval.every, 1));
  return snaps[0] ?? null;
}

export function statusLabel(status: MachineStatus): string {
  switch (status) {
    case "ok":
      return "OK";
    case "due-soon":
      return "Due soon";
    case "overdue":
      return "Overdue";
    case "down":
      return "Down";
    default: {
      const _never: never = status;
      return _never;
    }
  }
}
