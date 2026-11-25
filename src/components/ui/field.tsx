import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  className: string;
};

export const controlClass =
  "w-full rounded-md border border-border-input bg-white px-3.5 py-3 text-base text-ink " +
  "placeholder:text-text-tertiary transition-[border-color,box-shadow] duration-150 " +
  "hover:border-brand focus-visible:border-brand focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-200 " +
  "aria-[invalid=true]:border-error";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: (control: ControlProps) => ReactNode;
};

/** Label above, hint under the label, error under the control, all linked for screen readers. */
export function Field({ id, label, hint, error, optional, className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[0.9375rem] font-semibold text-ink">
        {label}
        {optional ? <span className="font-normal text-ink-soft"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="-mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      ) : null}
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        className: controlClass,
      })}
      {error ? (
        <p id={errorId} className="text-sm font-semibold text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
