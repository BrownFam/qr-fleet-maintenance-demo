import { SEED_MACHINES } from "./seed";
import type { FleetOverlay, Machine, NewRecordInput, ServiceRecord } from "./types";

export const STORAGE_KEY = "qr-fleet-demo-v1";

export const EMPTY_OVERLAY: FleetOverlay = {
  hours: {},
  acres: {},
  inService: {},
  intervalLast: {},
  extraHistory: {},
};

export function mergeFleet(overlay: FleetOverlay): Machine[] {
  return SEED_MACHINES.map((seed) => {
    const hours = overlay.hours[seed.id] ?? seed.hours;
    const acres =
      seed.acres === null ? null : (overlay.acres[seed.id] ?? seed.acres);
    const inService = overlay.inService[seed.id] ?? seed.inService;
    const lasts = overlay.intervalLast[seed.id] ?? {};
    const intervals = seed.intervals.map((interval) => {
      const last = lasts[interval.id];
      return last ? { ...interval, ...last } : interval;
    });
    const history = [...seed.history, ...(overlay.extraHistory[seed.id] ?? [])].sort(
      (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0),
    );
    return { ...seed, hours, acres, inService, intervals, history };
  });
}

export function readOverlay(): FleetOverlay {
  if (typeof window === "undefined") return EMPTY_OVERLAY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_OVERLAY;
    const parsed = JSON.parse(raw) as Partial<FleetOverlay>;
    return {
      hours: parsed.hours ?? {},
      acres: parsed.acres ?? {},
      inService: parsed.inService ?? {},
      intervalLast: parsed.intervalLast ?? {},
      extraHistory: parsed.extraHistory ?? {},
    };
  } catch {
    return EMPTY_OVERLAY;
  }
}

export function writeOverlay(overlay: FleetOverlay): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
    return true;
  } catch {
    return false;
  }
}

export function clearOverlay(): boolean {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function applyRecord(
  overlay: FleetOverlay,
  machineId: string,
  input: NewRecordInput,
): FleetOverlay {
  const seed = SEED_MACHINES.find((machine) => machine.id === machineId);
  if (!seed) return overlay;

  const currentHours = overlay.hours[machineId] ?? seed.hours;
  const currentAcres = overlay.acres[machineId] ?? seed.acres ?? 0;
  const record: ServiceRecord = {
    id: `local-${input.date}-${input.intervalId}-${Math.random().toString(36).slice(2, 8)}`,
    date: input.date,
    hours: input.hours,
    acres: input.acres,
    intervalId: input.intervalId,
    notes: input.notes.trim(),
    parts: input.parts.trim(),
    technician: input.technician.trim(),
    cost: input.cost,
  };

  const intervalLast = { ...overlay.intervalLast };
  const machineLasts = { ...(intervalLast[machineId] ?? {}) };
  const interval = seed.intervals.find((item) => item.id === input.intervalId);
  if (interval && interval.meter !== "calendar") {
    const previous = machineLasts[interval.id]?.lastMeter ?? interval.lastMeter;
    const meterNow = interval.meter === "hours" ? input.hours : (input.acres ?? previous);
    machineLasts[interval.id] = {
      lastMeter: Math.max(previous, meterNow),
      lastDate: input.date,
    };
  } else if (interval) {
    machineLasts[interval.id] = {
      lastMeter: interval.lastMeter,
      lastDate: input.date,
    };
  }
  intervalLast[machineId] = machineLasts;

  const inService = { ...overlay.inService };
  if (input.returnToService) inService[machineId] = true;

  return {
    hours: { ...overlay.hours, [machineId]: Math.max(currentHours, input.hours) },
    acres: {
      ...overlay.acres,
      ...(input.acres === null ? {} : { [machineId]: Math.max(currentAcres, input.acres) }),
    },
    inService,
    intervalLast,
    extraHistory: {
      ...overlay.extraHistory,
      [machineId]: [...(overlay.extraHistory[machineId] ?? []), record],
    },
  };
}
