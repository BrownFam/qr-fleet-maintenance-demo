"use client";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4 rounded-3xl bg-[var(--surface)] p-5 shadow-card">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-[var(--muted)]">{error.message || "Unknown error"}</p>
      <button
        type="button"
        className="flex min-h-12 items-center justify-center rounded-2xl bg-case px-4 font-semibold text-white"
        onClick={() => {
          reset();
          window.location.reload();
        }}
      >
        Reload
      </button>
    </div>
  );
}
