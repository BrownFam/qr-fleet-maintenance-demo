"use client";

import { useCallback, useEffect, useState } from "react";
import { mergeFleet, readOverlay, writeOverlay, clearOverlay, applyRecord, EMPTY_OVERLAY } from "@/lib/store";
import type { FleetOverlay, Machine, NewRecordInput } from "@/lib/types";

export function useFleet() {
  const [overlay, setOverlay] = useState<FleetOverlay>(EMPTY_OVERLAY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOverlay(readOverlay());
    setReady(true);
  }, []);

  const machines = mergeFleet(overlay);

  const save = useCallback((machineId: string, input: NewRecordInput) => {
    setOverlay((current) => {
      const next = applyRecord(current, machineId, input);
      writeOverlay(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    clearOverlay();
    setOverlay(EMPTY_OVERLAY);
  }, []);

  return { machines, ready, save, reset, overlay };
}

export function findMachine(machines: Machine[], id: string): Machine | undefined {
  return machines.find((machine) => machine.id === id);
}
