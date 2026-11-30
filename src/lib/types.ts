export type Meter = "hours" | "acres" | "calendar";

export type MachineStatus = "ok" | "due-soon" | "overdue" | "down";

export type IntervalState = "ok" | "due-soon" | "overdue";

export type ServiceInterval = {
  id: string;
  label: string;
  meter: Meter;
  every: number;
  lastMeter: number;
  lastDate: string;
};

export type ServiceRecord = {
  id: string;
  date: string;
  hours: number;
  acres: number | null;
  intervalId: string;
  notes: string;
  parts: string;
  technician: string;
  cost: number | null;
};

export type Machine = {
  id: string;
  name: string;
  model: string;
  year: number;
  serial: string;
  location: string;
  hours: number;
  acres: number | null;
  inService: boolean;
  intervals: ServiceInterval[];
  history: ServiceRecord[];
};

export type NewRecordInput = {
  date: string;
  hours: number;
  acres: number | null;
  intervalId: string;
  notes: string;
  parts: string;
  technician: string;
  cost: number | null;
  returnToService: boolean;
};

export type FleetOverlay = {
  hours: Record<string, number>;
  acres: Record<string, number>;
  inService: Record<string, boolean>;
  intervalLast: Record<string, Record<string, { lastMeter: number; lastDate: string }>>;
  extraHistory: Record<string, ServiceRecord[]>;
};
