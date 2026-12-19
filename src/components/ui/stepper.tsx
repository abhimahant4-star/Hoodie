import { Minus, Plus } from "lucide-react";

export function Stepper({ value, max, onChange, label, small = false }: { value: number; max: number; onChange: (n: number) => void; label: string; small?: boolean }) {
  const b = `inline-flex ${small ? "size-11" : "h-12.5 w-11"} items-center justify-center transition-colors enabled:hover:bg-black enabled:hover:text-white disabled:opacity-35`;
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-black">
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className={b}><Minus className="size-4" /></button>
      <span aria-live="polite" className="w-9 text-center font-medium tabular-nums">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={b}><Plus className="size-4" /></button>
    </div>
  );
}
