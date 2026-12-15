/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Loader2 } from 'lucide-react';

export type ActionButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ActionButtonSize = 'sm' | 'md' | 'lg';

export interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Variante visuelle du bouton */
  variant?: ActionButtonVariant;
  /** Taille du bouton (respecte >= 40px de hauteur tactile) */
  size?: ActionButtonSize;
  /** Icône optionnelle affichée avant le libellé */
  icon?: React.ReactNode;
  /** Icône optionnelle affichée après le libellé */
  iconRight?: React.ReactNode;
  /** Affiche un indicateur de chargement et désactive l'interaction */
  loading?: boolean;
  /** Étire le bouton sur toute la largeur du conteneur */
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ActionButtonVariant, string> = {
  primary:
    'bg-[var(--h2-accent-primary)] hover:bg-[var(--h2-accent-primary-hover)] text-[var(--h2-accent-ink)] border border-transparent shadow-sm',
  secondary:
    'bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)]',
  outline:
    'bg-transparent hover:bg-[var(--h2-accent-soft)] text-[var(--h2-text-primary)] border border-[var(--h2-border-strong)]',
  ghost:
    'bg-transparent hover:bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] border border-transparent',
  danger:
    'bg-[var(--h2-status-critical-bg)] hover:opacity-90 text-[var(--h2-status-critical)] border border-[var(--h2-status-critical-border)]',
};

const SIZE_CLASSES: Record<ActionButtonSize, string> = {
  sm: 'min-h-[40px] px-3.5 py-2 text-xs gap-1.5 rounded-[var(--h2-radius-sm)]',
  md: 'min-h-[42px] px-4 py-2 text-sm gap-2 rounded-[var(--h2-radius-md)]',
  lg: 'min-h-[46px] px-5 py-2.5 text-sm gap-2.5 rounded-[var(--h2-radius-md)]',
};

export const ActionButton: React.FC<ActionButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`h2-focus-ring inline-flex items-center justify-center font-semibold tracking-tight whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--h2-ease-out)] active:scale-[0.99] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : icon ? (
        <span className="inline-flex items-center shrink-0" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="truncate">{children}</span>
      {!loading && iconRight && (
        <span className="inline-flex items-center shrink-0" aria-hidden="true">
          {iconRight}
        </span>
      )}
    </button>
  );
};
