/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { ThemeMode, useTheme } from '../../contexts/ThemeContext';

export interface ThemeSwitcherProps {
  /** Affiche une version compacte sans texte descriptif secondaire */
  compact?: boolean;
  /** Style d'affichage : segmented (3 boutons) ou cycle (1 bouton compact pour barre de navigation) */
  variant?: 'segmented' | 'cycle';
  /** Classe CSS complémentaire */
  className?: string;
}

const OPTIONS: Array<{
  mode: ThemeMode;
  label: string;
  description: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { mode: 'dark', label: 'Sombre', description: 'NEURAL DARK', Icon: Moon },
  { mode: 'light', label: 'Clair', description: 'CRYSTAL LIGHT', Icon: Sun },
  { mode: 'system', label: 'Système', description: 'OS Auto', Icon: Monitor },
];

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  compact = false,
  variant = 'segmented',
  className = '',
}) => {
  const { themeMode, resolvedTheme, setThemeMode } = useTheme();
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (variant === 'cycle') {
    const currentIndex = OPTIONS.findIndex((o) => o.mode === themeMode);
    const activeOpt = OPTIONS[currentIndex >= 0 ? currentIndex : 0];
    const nextOpt = OPTIONS[(currentIndex + 1) % OPTIONS.length];
    const ActiveIcon = activeOpt.Icon;

    return (
      <button
        type="button"
        onClick={() => setThemeMode(nextOpt.mode)}
        aria-label={`Thème actuel : ${activeOpt.label} (${activeOpt.description}). Cliquer pour passer à ${nextOpt.label}.`}
        title={`Thème : ${activeOpt.label} · Passer à ${nextOpt.label}`}
        className={`h2-focus-ring inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 py-2 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] text-xs font-semibold text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        <ActiveIcon className="w-3.5 h-3.5 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{activeOpt.label}</span>
      </button>
    );
  }

  const handleRadioKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      targetIndex = (index + 1) % OPTIONS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      targetIndex = (index - 1 + OPTIONS.length) % OPTIONS.length;
    } else if (event.key === 'Home') {
      targetIndex = 0;
    } else if (event.key === 'End') {
      targetIndex = OPTIONS.length - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      setThemeMode(OPTIONS[targetIndex].mode);
      btnRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <div className={`inline-flex flex-col gap-1.5 ${className}`}>
      <div
        role="radiogroup"
        aria-label="Sélection du thème d'interface"
        className="inline-flex items-center gap-1 p-1 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]"
      >
        {OPTIONS.map(({ mode, label, Icon }, idx) => {
          const isSelected = themeMode === mode;
          return (
            <button
              key={mode}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setThemeMode(mode)}
              onKeyDown={(e) => handleRadioKeyDown(e, idx)}
              className={`h2-focus-ring inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-[calc(var(--h2-radius-md)-4px)] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)] border border-[var(--h2-border-subtle)]'
                  : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      {!compact && (
        <div className="text-xs text-[var(--h2-text-muted)] flex items-center gap-1.5">
          <span>Thème actif :</span>
          <span className="font-semibold text-[var(--h2-text-secondary)]">
            {resolvedTheme === 'dark' ? 'NEURAL DARK' : 'CRYSTAL LIGHT'}
          </span>
          {themeMode === 'system' && (
            <>
              <span aria-hidden="true">·</span>
              <span>Synchronisé avec le système</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};
