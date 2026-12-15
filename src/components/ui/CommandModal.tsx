/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export interface CommandModalProps {
  /** Contrôle l'ouverture de la modale */
  isOpen: boolean;
  /** Callback de fermeture (bouton, Escape, clic arrière-plan) */
  onClose: () => void;
  /** Titre principal de la fenêtre */
  title: string;
  /** Sous-titre descriptif optionnel */
  description?: string;
  /** Largeur maximale du panneau */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Pied de modale (boutons d'action) */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const SIZE_MAP: Record<NonNullable<CommandModalProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const CommandModal: React.FC<CommandModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  children,
}) => {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs no-print"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        onClick={(e) => e.stopPropagation()}
        className={`h2-surface w-full ${SIZE_MAP[size]} rounded-[var(--h2-radius-xl)] shadow-[var(--h2-shadow-glow)] flex flex-col max-h-[90dvh] overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-[var(--h2-border-subtle)] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-lg font-bold tracking-tight text-[var(--h2-text-primary)] truncate"
            >
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-0.5 text-xs text-[var(--h2-text-muted)]">
                {description}
              </p>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="h2-focus-ring inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[var(--h2-radius-sm)] text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-2)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] flex items-center justify-end gap-3 flex-wrap">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
