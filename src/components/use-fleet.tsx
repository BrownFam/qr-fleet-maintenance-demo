"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { mergeFleet, readOverlay, writeOverlay, clearOverlay, applyRecord, EMPTY_OVERLAY } from "@/lib/store";
import type { FleetOverlay, Machine, NewRecordInput } from "@/lib/types";

type FleetContextValue = {
  machines: Machine[];
  ready: boolean;
  sessionOnly: boolean;
  overlay: FleetOverlay;
  save: (machineId: string, input: NewRecordInput) => void;
  reset: () => void;
};

const FleetContext = createContext<FleetContextValue | null>(null);

export function FleetProvider({ children }: { children: React.ReactNode }) {
  const [overlay, setOverlay] = useState<FleetOverlay>(EMPTY_OVERLAY);
  const [ready, setReady] = useState(false);
  const [sessionOnly, setSessionOnly] = useState(false);

  useEffect(() => {
    setOverlay(readOverlay());
    setReady(true);
  }, []);

  const save = useCallback((machineId: string, input: NewRecordInput) => {
    setOverlay((current) => {
      const next = applyRecord(current, machineId, input);
      if (!writeOverlay(next)) setSessionOnly(true);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    if (!clearOverlay()) setSessionOnly(true);
    setOverlay(EMPTY_OVERLAY);
  }, []);

  const value: FleetContextValue = {
    machines: mergeFleet(overlay),
    ready,
    sessionOnly,
    overlay,
    save,
    reset,
  };

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>;
}

export function useFleet(): FleetContextValue {
  const value = useContext(FleetContext);
  if (!value) {
    throw new Error("FleetProvider is missing");
  }
  return value;
}

export function findMachine(machines: Machine[], id: string): Machine | undefined {
  return machines.find((machine) => machine.id === id);
}
