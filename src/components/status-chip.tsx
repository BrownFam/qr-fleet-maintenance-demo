import { statusLabel } from "@/lib/status";
import type { MachineStatus } from "@/lib/types";

const TONE: Record<MachineStatus, string> = {
  ok: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  "due-soon": "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100",
  overdue: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-100",
  down: "bg-stone-800 text-stone-50 dark:bg-stone-200 dark:text-stone-900",
};

export function StatusChip({ status }: { status: MachineStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${TONE[status]}`}>
      {statusLabel(status)}
    </span>
  );
}
