import { money } from "@/lib/format";

export function Price({ price, compareAt, className = "" }: { price: number; compareAt?: number; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2.5 tabular-nums ${className}`}>
      {compareAt ? <span className="sr-only">Sale price</span> : null}
      <span className="font-medium">{money(price)}</span>
      {compareAt ? (
        <>
          <span className="sr-only">Original price</span>
          <s className="font-normal opacity-65">{money(compareAt)}</s>
        </>
      ) : null}
    </span>
  );
}
