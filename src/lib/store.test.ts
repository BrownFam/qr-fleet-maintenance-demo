import assert from "node:assert/strict";
import test from "node:test";
import { machineStatus, snapshotInterval } from "./status";
import { applyRecord, clearOverlay, EMPTY_OVERLAY, mergeFleet, writeOverlay } from "./store";

const today = new Date(2026, 10, 30);

test("a saved grease record clears magnum due-soon and raises hours", () => {
  const next = applyRecord(EMPTY_OVERLAY, "magnum-340", {
    date: "2026-11-30",
    hours: 1870,
    acres: null,
    intervalId: "grease",
    notes: "Greased in the yard.",
    parts: "NLGI 2",
    technician: "Austin",
    cost: 12,
    returnToService: false,
  });
  const magnum = mergeFleet(next).find((machine) => machine.id === "magnum-340");
  assert.ok(magnum);
  assert.equal(magnum.hours, 1870);
  assert.equal(machineStatus(magnum, today), "ok");
  const grease = snapshotInterval(
    magnum,
    magnum.intervals.find((item) => item.id === "grease")!,
    today,
  );
  assert.equal(grease.state, "ok");
  assert.equal(magnum.history[0]?.notes, "Greased in the yard.");
});

test("return to service clears the down flag", () => {
  const next = applyRecord(EMPTY_OVERLAY, "farmall-120c", {
    date: "2026-11-30",
    hours: 3104,
    acres: null,
    intervalId: "engine-oil",
    notes: "Oil pump replaced. Pressure holds at idle.",
    parts: "Oil pump, 15W-40, filter",
    technician: "Dale",
    cost: 890,
    returnToService: true,
  });
  const farmall = mergeFleet(next).find((machine) => machine.id === "farmall-120c");
  assert.ok(farmall);
  assert.equal(farmall.inService, true);
  assert.notEqual(machineStatus(farmall, today), "down");
});

test("storage writes fail closed when localStorage throws", () => {
  assert.equal(writeOverlay(EMPTY_OVERLAY), false);
  assert.equal(clearOverlay(), false);
});
