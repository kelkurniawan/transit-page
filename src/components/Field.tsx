import type { ChangeEvent, ComponentProps, ReactNode } from "react";

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="field-error" id={id}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 16.2v.6" />
      </svg>
      {children}
    </p>
  );
}

type Props = Omit<ComponentProps<"input">, "onChange"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  onChange?: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
};

/** Satu isian berlabel. Dengan `children` (option) menjadi select, tanpa itu input. */
export default function Field({
  name, label, hint, error, wide, children, ...rest
}: Props) {
  const control = {
    ...rest,
    id: name,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined,
  };

  return (
    <div className={wide ? "field field-wide" : "field"}>
      <label htmlFor={name}>{label}</label>
      {hint ? <p className="field-hint" id={`${name}-hint`}>{hint}</p> : null}
      {children ? <select {...(control as ComponentProps<"select">)}>{children}</select> : <input type="text" {...control} />}
      {error ? <FieldError id={`${name}-error`}>{error}</FieldError> : null}
    </div>
  );
}
