import assert from "node:assert/strict";
import test from "node:test";
import { SEED_MACHINES } from "./seed";
import { machineStatus, nextService } from "./status";

const today = new Date(2026, 10, 30);

test("seed fleet covers every status", () => {
  const counts = { ok: 0, "due-soon": 0, overdue: 0, down: 0 };
  for (const machine of SEED_MACHINES) {
    counts[machineStatus(machine, today)] += 1;
  }
  assert.ok(counts.ok >= 1);
  assert.ok(counts["due-soon"] >= 1);
  assert.ok(counts.overdue >= 1);
  assert.equal(counts.down, 1);
  assert.equal(SEED_MACHINES.length, 8);
});

test("magnum grease is the next item and the machine is due soon", () => {
  const magnum = SEED_MACHINES.find((machine) => machine.id === "magnum-340");
  assert.ok(magnum);
  assert.equal(machineStatus(magnum, today), "due-soon");
  assert.equal(nextService(magnum, today)?.interval.id, "grease");
});

test("puma engine oil is overdue", () => {
  const puma = SEED_MACHINES.find((machine) => machine.id === "puma-185");
  assert.ok(puma);
  assert.equal(machineStatus(puma, today), "overdue");
});

test("farmall stays down even with overdue oil", () => {
  const farmall = SEED_MACHINES.find((machine) => machine.id === "farmall-120c");
  assert.ok(farmall);
  assert.equal(machineStatus(farmall, today), "down");
});
