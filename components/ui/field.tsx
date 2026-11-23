import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-md border border-border-input bg-bg px-3 text-sm text-fg placeholder:text-fg-muted/80 transition-colors hover:border-fg-muted focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/40 disabled:cursor-not-allowed disabled:bg-surface aria-[invalid=true]:border-danger";

type FieldShell = { label: string; hint?: string; error?: string; required?: boolean; className?: string };

function Shell({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-fg">
        {label}
        {required && <span className="text-danger" aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function InputField({ label, hint, error, required, className, id: idProp, ...rest }: FieldShell & ComponentProps<"input">) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell {...{ id, label, hint, error, required, className }}>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "h-10")}
        {...rest}
      />
    </Shell>
  );
}

export function TextareaField({ label, hint, error, required, className, id: idProp, ...rest }: FieldShell & ComponentProps<"textarea">) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell {...{ id, label, hint, error, required, className }}>
      <textarea
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "min-h-24 py-2")}
        {...rest}
      />
    </Shell>
  );
}

export function SelectField({
  label,
  hint,
  error,
  required,
  className,
  id: idProp,
  options,
  placeholder,
  ...rest
}: FieldShell & ComponentProps<"select"> & { options: { value: string; label: string }[]; placeholder?: string }) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell {...{ id, label, hint, error, required, className }}>
      <select
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "h-10")}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}

export function Checkbox({ label, error, className, id: idProp, ...rest }: { label: ReactNode; error?: string } & ComponentProps<"input">) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-start gap-2.5">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 rounded-sm border-border-input accent-accent"
          {...rest}
        />
        <label htmlFor={id} className="text-sm text-fg-muted">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
