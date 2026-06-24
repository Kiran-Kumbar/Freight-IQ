'use client';

import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?:        string;
  error?:        string;
  hint?:         string;
  options:       SelectOption[];
  placeholder?:  string;
  wrapperClass?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, error, hint, options, placeholder, wrapperClass, className, id, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className={cn('flex flex-col gap-1', wrapperClass)}>
        {label && (
          <label htmlFor={selectId} className="field-label">
            {label}
            {props.required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'w-full h-10 pl-3 pr-8 rounded-lg border bg-surface text-sm text-text-primary',
              'appearance-none cursor-pointer transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent',
              error
                ? 'border-danger focus:ring-danger/30 focus:border-danger'
                : 'border-border hover:border-slate-300',
              props.disabled && 'opacity-50 cursor-not-allowed bg-background',
              className,
            )}
            aria-invalid={!!error}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Chevron icon */}
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {error && (
          <p className="text-xs text-danger flex items-center gap-1">
            <span aria-hidden>⚠</span> {error}
          </p>
        )}
        {!error && hint && <p className="text-xs text-text-muted">{hint}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';
