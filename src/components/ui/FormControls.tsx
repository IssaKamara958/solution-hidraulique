/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId } from 'react';

export interface H2FieldProps {
  /** Libellé du champ */
  label: string;
  /** Identifiant HTML lié au contrôle */
  htmlFor: string;
  /** Indique si le champ est obligatoire */
  required?: boolean;
  /** Message d'aide affiché sous le champ */
  hint?: string;
  /** Message d'erreur de validation */
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export const H2FieldGroup: React.FC<H2FieldProps> = ({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
  className = '',
}) => (
  <div className={`space-y-1.5 ${className}`}>
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold text-[var(--h2-text-secondary)]"
    >
      {label}
      {required && (
        <span className="text-[var(--h2-status-critical)] ml-1" aria-hidden="true">
          *
        </span>
      )}
    </label>
    {children}
    {error ? (
      <p id={`${htmlFor}-error`} role="alert" className="text-xs font-medium text-[var(--h2-status-critical)]">
        {error}
      </p>
    ) : hint ? (
      <p id={`${htmlFor}-hint`} className="text-xs text-[var(--h2-text-muted)]">
        {hint}
      </p>
    ) : null}
  </div>
);

const BASE_CONTROL_CLASSES =
  'h2-focus-ring w-full min-h-[42px] px-3.5 py-2 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] text-sm text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] hover:border-[var(--h2-border-strong)] transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed';

export interface H2InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const H2Input: React.FC<H2InputProps> = ({
  label,
  hint,
  error,
  required,
  id,
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <H2FieldGroup label={label} htmlFor={fieldId} required={required} hint={hint} error={error}>
      <input
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`${BASE_CONTROL_CLASSES} ${error ? 'border-[var(--h2-status-critical)]' : ''} ${className}`}
        {...props}
      />
    </H2FieldGroup>
  );
};

export interface H2SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface H2SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: H2SelectOption[];
  hint?: string;
  error?: string;
}

export const H2Select: React.FC<H2SelectProps> = ({
  label,
  options,
  hint,
  error,
  required,
  id,
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <H2FieldGroup label={label} htmlFor={fieldId} required={required} hint={hint} error={error}>
      <select
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`${BASE_CONTROL_CLASSES} cursor-pointer ${error ? 'border-[var(--h2-status-critical)]' : ''} ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
    </H2FieldGroup>
  );
};

export interface H2TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const H2Textarea: React.FC<H2TextareaProps> = ({
  label,
  hint,
  error,
  required,
  id,
  rows = 3,
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <H2FieldGroup label={label} htmlFor={fieldId} required={required} hint={hint} error={error}>
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`${BASE_CONTROL_CLASSES} min-h-[88px] resize-y ${error ? 'border-[var(--h2-status-critical)]' : ''} ${className}`}
        {...props}
      />
    </H2FieldGroup>
  );
};
