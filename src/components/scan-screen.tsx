"use client";

import type { Html5Qrcode } from "html5-qrcode";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MACHINE_IDS } from "@/lib/seed";
import { useFleet } from "./use-fleet";

function parseMachineId(text: string): string | null {
  const trimmed = text.trim();
  try {
    const url = new URL(trimmed);
    const parts = url.pathname.split("/").filter(Boolean);
    const equipment = parts.indexOf("equipment");
    const id = equipment >= 0 ? parts[equipment + 1] : parts[parts.length - 1];
    if (id && MACHINE_IDS.includes(id)) return id;
  } catch {
    if (MACHINE_IDS.includes(trimmed)) return trimmed;
  }
  return null;
}

export function ScanScreen() {
  const router = useRouter();
  const { machines } = useFleet();
  const regionId = "qr-region";
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [cameraError, setCameraError] = useState("");
  const [manual, setManual] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let stopped = false;
    async function start() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (stopped) return;
        const scanner = new Html5Qrcode(regionId);
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 8, qrbox: { width: 240, height: 240 } },
          (decoded) => {
            const id = parseMachineId(decoded);
            if (!id) {
              setMessage("That code is not a machine in this demo.");
              return;
            }
            void scanner.stop().catch(() => undefined);
            router.push(`/equipment/${id}`);
          },
          () => undefined,
        );
      } catch (error) {
        const text = error instanceof Error ? error.message : "Camera unavailable";
        setCameraError(text);
      }
    }
    void start();
    return () => {
      stopped = true;
      const scanner = scannerRef.current;
      if (scanner?.isScanning) {
        void scanner.stop().catch(() => undefined);
      }
    };
  }, [router]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return machines.filter((machine) =>
      `${machine.name} ${machine.model} ${machine.id}`.toLowerCase().includes(q),
    );
  }, [machines, query]);

  function goManual(event: React.FormEvent) {
    event.preventDefault();
    const id = parseMachineId(manual);
    if (!id) {
      setMessage("No machine with that id.");
      return;
    }
    router.push(`/equipment/${id}`);
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold">Scan</h1>
        <p className="text-sm text-[var(--muted)]">Point the rear camera at a machine tag.</p>
      </header>
      <div id={regionId} className="overflow-hidden rounded-3xl bg-black" />
      {cameraError && (
        <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950">
          Camera unavailable. Pick a machine below or type its id. {cameraError}
        </p>
      )}
      {message && <p className="text-sm font-medium text-case">{message}</p>}

      <form onSubmit={goManual} className="flex gap-2">
        <input
          value={manual}
          onChange={(event) => setManual(event.target.value)}
          placeholder="Machine id or URL"
          aria-label="Machine id"
          className="min-h-12 flex-1 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3"
        />
        <button type="submit" className="min-h-12 rounded-2xl bg-ink-900 px-4 font-semibold text-white dark:bg-stone-100 dark:text-stone-900">
          Open
        </button>
      </form>

      <div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the fleet"
          aria-label="Search the fleet"
          className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3"
        />
        <ul className="mt-3 space-y-2">
          {list.map((machine) => (
            <li key={machine.id}>
              <Link href={`/equipment/${machine.id}`} className="flex min-h-14 items-center justify-between rounded-2xl bg-[var(--surface)] px-4 shadow-card">
                <span>
                  <span className="block font-semibold">{machine.name}</span>
                  <span className="text-sm text-[var(--muted)]">{machine.location}</span>
                </span>
                <span className="text-sm text-[var(--muted)]">{machine.id}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
