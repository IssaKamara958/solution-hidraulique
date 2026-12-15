/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Share, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { ActionButton, CommandModal } from '../ui';

interface PWAInstallButtonProps {
  variant?: 'light' | 'dark' | 'sidebar';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'light',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const baseStyles =
    'h2-focus-ring inline-flex items-center justify-center gap-2 rounded-[var(--h2-radius-md)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[40px] px-3.5 py-2';

  const variantStyles = {
    light: 'bg-[var(--h2-accent-primary)] hover:bg-[var(--h2-accent-primary-hover)] text-[var(--h2-accent-ink)] shadow-xs',
    dark: 'bg-[var(--h2-surface-2)] hover:bg-[var(--h2-surface-3)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)]',
    sidebar: 'w-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200',
  }[variant];

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Installer l&apos;application</span>
      </button>

      <CommandModal
        isOpen={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        size="sm"
        title="Installer sur iPhone / iPad"
        description="Accédez à AT Forage directement depuis votre écran d'accueil."
        footer={
          <ActionButton variant="primary" fullWidth onClick={() => setShowIOSGuide(false)}>
            Compris
          </ActionButton>
        }
      >
        <ol className="space-y-3 text-xs text-[var(--h2-text-secondary)] leading-relaxed">
          <li className="flex items-start gap-2.5">
            <Share className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              1. Appuyez sur le bouton <strong className="text-[var(--h2-text-primary)]">Partager</strong> dans la barre de Safari.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <PlusSquare className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              2. Faites défiler puis sélectionnez <strong className="text-[var(--h2-text-primary)]">Sur l&apos;écran d&apos;accueil</strong>.
            </span>
          </li>
        </ol>
      </CommandModal>
    </>
  );
};
