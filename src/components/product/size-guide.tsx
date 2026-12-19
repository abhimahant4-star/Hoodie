"use client";
import { useState } from "react";

const rows = [
  { size: "S", chest: 112, length: 66, sleeve: 60 },
  { size: "M", chest: 118, length: 69, sleeve: 61.5 },
  { size: "L", chest: 124, length: 72, sleeve: 63 },
  { size: "XL", chest: 130, length: 75, sleeve: 64.5 },
  { size: "XXL", chest: 138, length: 78, sleeve: 66 },
];

export function SizeGuide() {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const show = (cm: number) => (unit === "cm" ? cm : (cm / 2.54).toFixed(1));
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-md text-ink/75">Measurements of the garment itself, laid flat. Compare them with a hoodie you already like.</p>
        <div role="group" aria-label="Units" className="flex border border-black">
          {(["cm", "in"] as const).map((u) => (
            <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`min-h-11 px-5 text-sm font-medium ${unit === u ? "bg-black text-white" : ""}`}>{u}</button>
          ))}
        </div>
      </div>
      <table className="mt-6 w-full border-collapse text-left tabular-nums">
        <thead>
          <tr className="border-b-2 border-black">{["Size", "Chest", "Length", "Sleeve"].map((h) => <th key={h} scope="col" className="py-3 pr-4 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.size} className="border-b border-line">
              <th scope="row" className="py-3.5 font-medium">{r.size}</th>
              <td>{show(r.chest)}</td><td>{show(r.length)}</td><td>{show(r.sleeve)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
