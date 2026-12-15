/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownMenuProps {
  /** Libellé du bouton déclencheur */
  label: string;
  /** Liste des actions disponibles */
  items: DropdownMenuItem[];
  /** Alignement horizontal du menu déroulant */
  align?: 'left' | 'right';
  /** Icône optionnelle sur le déclencheur */
  icon?: React.ReactNode;
  className?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  label,
  items,
  align = 'right',
  icon,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;

    const firstEnabledIndex = items.findIndex((i) => !i.disabled);
    if (firstEnabledIndex >= 0) {
      window.requestAnimationFrame(() => {
        itemRefs.current[firstEnabledIndex]?.focus();
      });
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, items]);

  const moveFocus = (fromIndex: number, step: 1 | -1) => {
    const total = items.length;
    for (let offset = 1; offset <= total; offset++) {
      const next = (fromIndex + step * offset + total) % total;
      if (!items[next].disabled) {
        itemRefs.current[next]?.focus();
        return;
      }
    }
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
    }
  };

  const handleItemKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = items.findIndex((i) => !i.disabled);
      if (first >= 0) itemRefs.current[first]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i--) {
        if (!items[i].disabled) {
          itemRefs.current[i]?.focus();
          break;
        }
      }
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className="h2-focus-ring inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] text-xs font-semibold text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {icon && <span aria-hidden="true">{icon}</span>}
        <span>{label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--h2-text-muted)] transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className={`h2-surface absolute z-40 mt-2 min-w-[210px] rounded-[var(--h2-radius-md)] p-1.5 shadow-[var(--h2-shadow-md)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                item.onSelect();
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onKeyDown={(e) => handleItemKeyDown(e, idx)}
              className={`h2-focus-ring w-full flex items-center gap-2.5 px-3 min-h-[38px] rounded-[var(--h2-radius-sm)] text-xs font-medium text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                item.danger
                  ? 'text-[var(--h2-status-critical)] hover:bg-[var(--h2-status-critical-bg)]'
                  : 'text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-2)]'
              }`}
            >
              {item.icon && (
                <span className="shrink-0 opacity-80" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
