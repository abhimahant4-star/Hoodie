import type { ComponentProps } from "react";

type Common = { label: string; name: string; error?: string; optional?: boolean; className?: string };
type Props = Common & (({ rows?: undefined } & Omit<ComponentProps<"input">, keyof Common>) | ({ rows: number } & Omit<ComponentProps<"textarea">, keyof Common | "rows">));

export function Field({ label, name, error, optional, className = "", ...rest }: Props) {
  const id = `f-${name}`;
  const shared = { id, name, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-e` : undefined };
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium">{label}{optional && <span className="font-normal opacity-75"> (optional)</span>}</label>
      {rest.rows !== undefined ? (
        <textarea {...(rest as ComponentProps<"textarea">)} {...shared} className="field resize-y" />
      ) : (
        <input {...(rest as ComponentProps<"input">)} {...shared} className="field" />
      )}
      {error && <p id={`${id}-e`} className="pt-1.5 text-sm font-medium">{error}</p>}
    </div>
  );
}
