/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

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
    'inline-flex items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[40px] px-3.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500';

  const variantStyles = {
    light: 'bg-teal-600 hover:bg-teal-700 text-white shadow-xs',
    dark: 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700',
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
        <Download className="w-4 h-4 shrink-0" />
        <span>Installer l&apos;application</span>
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-2xl border border-slate-200 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 id="ios-install-title" className="text-base font-bold text-slate-900">
                  Installer sur iPhone / iPad
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Accédez à AT Forage directement depuis votre écran d&apos;accueil.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fermer"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-slate-700 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <Share className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  1. Appuyez sur le bouton <strong>Partager</strong> dans la barre de Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <PlusSquare className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  2. Faites défiler puis sélectionnez <strong>Sur l&apos;écran d&apos;accueil</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
