import { forwardRef } from 'react';
import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

type FieldMeta = {
  label: string;
  error?: string;
  hint?: string;
};

export const FormInput = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FieldMeta
>(function FormInput({ label, error, hint, className = '', id, ...props }, ref) {
  const fieldId = id || props.name;
  return (
    <label htmlFor={fieldId}>
      <span>{label}</span>
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${error ? 'input-invalid' : ''} ${className}`.trim()}
        {...props}
      />
      {hint && <small>{hint}</small>}
      {error && (
        <span id={`${fieldId}-error`} className="field-error-msg" role="alert">
          {error}
        </span>
      )}
    </label>
  );
});

export const FormTextarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FieldMeta
>(function FormTextarea(
  { label, error, hint, className = '', id, ...props },
  ref,
) {
  const fieldId = id || props.name;
  return (
    <label htmlFor={fieldId}>
      <span>{label}</span>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${error ? 'input-invalid' : ''} ${className}`.trim()}
        {...props}
      />
      {hint && <small>{hint}</small>}
      {error && (
        <span id={`${fieldId}-error`} className="field-error-msg" role="alert">
          {error}
        </span>
      )}
    </label>
  );
});

export const FormSelect = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> &
    FieldMeta & { options?: { value: string; label: string }[] }
>(function FormSelect(
  { label, error, hint, options = [], className = '', id, ...props },
  ref,
) {
  const fieldId = id || props.name;
  return (
    <label htmlFor={fieldId}>
      <span>{label}</span>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${error ? 'input-invalid' : ''} ${className}`.trim()}
        {...props}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <small>{hint}</small>}
      {error && (
        <span id={`${fieldId}-error`} className="field-error-msg" role="alert">
          {error}
        </span>
      )}
    </label>
  );
});
