"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

export function TagCard({
  id,
  name,
  model,
  serial,
}: {
  id: string;
  name: string;
  model: string;
  serial: string;
}) {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);
  const url = origin ? `${origin}/equipment/${id}` : `/equipment/${id}`;

  return (
    <article className="print-sheet flex gap-4 rounded-3xl border border-[var(--line)] bg-white p-4 text-black shadow-card">
      <div className="shrink-0 rounded-xl bg-white p-1">
        {origin ? <QRCodeSVG value={url} size={132} /> : <div className="h-[132px] w-[132px]" />}
      </div>
      <div className="min-w-0">
        <h2 className="text-xl font-semibold">{name}</h2>
        <p className="text-sm">{model}</p>
        <p className="mt-2 font-mono text-xs">{serial}</p>
        <p className="mt-3 text-sm font-medium">Scan for service history</p>
      </div>
    </article>
  );
}
