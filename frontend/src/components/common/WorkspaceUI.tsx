'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { FormInput, FormSelect, FormTextarea } from '../ui/Input';

export const valueAt = (row: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (v, key) =>
        v && typeof v === 'object'
          ? (v as Record<string, unknown>)[key]
          : undefined,
      row,
    );

export const display = (value: unknown): string =>
  value == null || value === ''
    ? '—'
    : typeof value === 'boolean'
      ? value
        ? 'Active'
        : 'Inactive'
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value);

export function dateText(value: unknown) {
  if (!value) return '—';
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? display(value)
    : date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
}

export function Badge({ value }: { value: unknown }) {
  const text = display(value);
  return (
    <span
      className={`status-badge ${['ACTIVE', 'PUBLISHED', 'SENT', 'COMPLETED', 'Active', 'GRADED'].includes(text) ? 'good' : ['FAILED', 'CANCELLED', 'ARCHIVED', 'Inactive'].includes(text) ? 'bad' : 'neutral'}`}
    >
      {text}
    </span>
  );
}

export function Loading() {
  return (
    <div className="state-box" role="status">
      <LoaderCircle className="spin" size={22} /> Loading…
    </div>
  );
}

export function ErrorMessage({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div className="state-box error-box" role="alert">
      <AlertCircle size={20} />
      <span>
        {error instanceof Error ? error.message : 'Something went wrong.'}
      </span>
      {retry && (
        <Button variant="secondary" type="button" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  children = 'No records found.',
}: {
  children?: ReactNode;
}) {
  return <div className="state-box">{children}</div>;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search…',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="search-field wide-search">
      <Search size={16} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  const safeTotal = Math.max(1, totalPages);
  return (
    <div className="pagination">
      <span>
        Page {page} of {safeTotal}
      </span>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        type="button"
        disabled={page >= safeTotal}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="workspace-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export type Field = {
  name: string;
  label: string;
  type?:
    | 'text'
    | 'textarea'
    | 'number'
    | 'email'
    | 'password'
    | 'url'
    | 'datetime-local'
    | 'select';
  required?: boolean;
  min?: number;
  max?: number;
  step?: string;
  options?: { value: string; label: string }[];
  hint?: string;
};

function buildFallbackSchema(fields: Field[]): z.ZodObject<Record<string, z.ZodTypeAny>> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) {
    if (f.type === 'number') {
      let num = z.coerce.number({
        invalid_type_error: `${f.label} must be a valid number.`,
      });
      if (f.min != null) num = num.min(f.min, `${f.label} must be at least ${f.min}.`);
      if (f.max != null) num = num.max(f.max, `${f.label} must be at most ${f.max}.`);
      if (f.step === '1') num = num.int(`${f.label} must be a whole number.`);
      shape[f.name] = f.required ? num : z.union([z.literal(''), num]).optional();
    } else if (f.type === 'email') {
      const s = z
        .string()
        .trim()
        .toLowerCase()
        .email(`Enter a valid ${f.label.toLowerCase()}.`)
        .max(f.max ?? 254, `${f.label} is too long.`);
      shape[f.name] = f.required ? s : s.or(z.literal('')).optional();
    } else if (f.type === 'url') {
      const baseStr = f.required
        ? z
            .string()
            .trim()
            .min(1, `${f.label} is required.`)
            .max(f.max ?? 2048, `${f.label} is too long.`)
        : z
            .string()
            .trim()
            .max(f.max ?? 2048, `${f.label} is too long.`);
      const s = baseStr.refine(
        (v) => {
          if (!v) return !f.required;
          try {
            const u = new URL(v);
            return u.protocol === 'http:' || u.protocol === 'https:';
          } catch {
            return false;
          }
        },
        { message: 'Enter a valid http:// or https:// URL.' },
      );
      shape[f.name] = f.required ? s : s.optional();
    } else {
      let s = z.string().trim();
      if (f.required) s = s.min(1, `${f.label} is required.`);
      if (f.min != null && f.type !== 'select') {
        s = s.min(f.min, `${f.label} must be at least ${f.min} characters.`);
      }
      if (f.max != null) {
        s = s.max(f.max, `${f.label} must be at most ${f.max} characters.`);
      }
      shape[f.name] = f.required ? s : s.optional().or(z.literal(''));
    }
  }
  return z.object(shape);
}

function toDatetimeLocal(value: unknown): string {
  if (!value) return '';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function DataForm({
  fields,
  initial = {},
  schema,
  onSubmit,
  onClose,
  busy,
  error,
  onlyChanged = false,
}: {
  fields: Field[];
  initial?: Record<string, unknown>;
  schema?: z.ZodTypeAny;
  onSubmit: (data: Record<string, unknown>) => void;
  onClose: () => void;
  busy: boolean;
  error?: string;
  onlyChanged?: boolean;
}) {
  const effectiveSchema = useMemo(
    () => schema ?? buildFallbackSchema(fields),
    [schema, fields],
  );

  const defaultValues = useMemo(() => {
    const defaults: Record<string, string> = {};
    for (const f of fields) {
      const raw = initial[f.name];
      if (raw == null) {
        defaults[f.name] = '';
      } else if (f.type === 'datetime-local') {
        defaults[f.name] = toDatetimeLocal(raw);
      } else {
        defaults[f.name] = String(raw);
      }
    }
    return defaults;
  }, [fields, initial]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Record<string, unknown>>({
    resolver: zodResolver(effectiveSchema),
    defaultValues,
    mode: 'onTouched',
  });

  function onValid(parsed: Record<string, unknown>) {
    const body: Record<string, unknown> = {};
    for (const field of fields) {
      const val = parsed[field.name];
      const strVal = val == null ? '' : String(val).trim();
      const original = initial[field.name];

      if (onlyChanged && original != null) {
        if (field.type === 'datetime-local') {
          if (strVal === toDatetimeLocal(original)) continue;
        } else if (strVal === String(original).trim()) {
          continue;
        }
      }

      if (strVal === '') {
        if (
          onlyChanged &&
          original &&
          (!field.type || field.type === 'textarea')
        ) {
          body[field.name] = '';
        }
        continue;
      }

      if (field.type === 'number') {
        body[field.name] = Number(val);
      } else if (field.type === 'datetime-local') {
        body[field.name] = new Date(strVal).toISOString();
      } else {
        body[field.name] = typeof val === 'string' ? val.trim() : val;
      }
    }
    onSubmit(body);
  }

  return (
    <form className="data-form" onSubmit={handleSubmit(onValid)} noValidate>
      {fields.map((f) => {
        const fieldError = errors[f.name]?.message;
        const errorText = typeof fieldError === 'string' ? fieldError : undefined;
        if (f.type === 'textarea') {
          return (
            <FormTextarea
              key={f.name}
              label={f.label}
              hint={f.hint}
              error={errorText}
              maxLength={f.max}
              {...register(f.name)}
            />
          );
        }
        if (f.type === 'select') {
          return (
            <FormSelect
              key={f.name}
              label={f.label}
              hint={f.hint}
              error={errorText}
              options={f.options}
              {...register(f.name)}
            />
          );
        }
        return (
          <FormInput
            key={f.name}
            label={f.label}
            type={f.type || 'text'}
            hint={f.hint}
            error={errorText}
            min={f.type === 'number' ? f.min : undefined}
            max={f.type === 'number' ? f.max : undefined}
            step={f.step || (f.type === 'number' ? 'any' : undefined)}
            autoComplete={f.type === 'password' ? 'new-password' : undefined}
            {...register(f.name)}
          />
        );
      })}
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="dialog-actions">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  );
}

export function ConfirmDialog({
  title,
  onClose,
  onConfirm,
  busy,
  error,
}: {
  title: string;
  onClose: () => void;
  onConfirm: () => void;
  busy: boolean;
  error?: string;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p>This action will be sent to the server. Continue?</p>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="dialog-actions">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="danger"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy ? 'Working…' : 'Confirm'}
        </Button>
      </div>
    </Modal>
  );
}
