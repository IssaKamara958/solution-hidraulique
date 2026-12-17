/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Box, Layers, Info } from 'lucide-react';

export type ViewerRenderMode = '2d' | '3d';

export interface Viewer3DFrameProps {
  /** Titre du module de visualisation */
  title: string;
  /** Sous-titre technique */
  subtitle: string;
  /** Mode initial (par défaut 2D tant que le moteur 3D F5 n'est pas activé) */
  defaultMode?: ViewerRenderMode;
  /** Indique si le moteur WebGL/R3F est monté dans ce conteneur */
  webglReady?: boolean;
  /** Mention obligatoire distinguant données illustratives et mesures réelles */
  dataDisclaimer?: string;
  /** Vue 2D alternative obligatoire pour accessibilité et PC modestes */
  fallback2D: React.ReactNode;
  /** Conteneur de scène 3D (utilisé en lot F5) */
  scene3D?: React.ReactNode;
  className?: string;
}

export const Viewer3DFrame: React.FC<Viewer3DFrameProps> = ({
  title,
  subtitle,
  defaultMode = '2d',
  webglReady = false,
  dataDisclaimer = 'Schéma technique illustratif — aucune mesure réelle terrain n’est remplacée.',
  fallback2D,
  scene3D,
  className = '',
}) => {
  const [mode, setMode] = useState<ViewerRenderMode>(defaultMode);

  return (
    <section
      aria-label={title}
      className={`h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden ${className}`}
    >
      <div className="px-5 py-4 border-b border-[var(--h2-border-subtle)] flex items-center justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h3 className="font-display text-base font-bold text-[var(--h2-text-primary)] truncate">
            {title}
          </h3>
          <p className="text-xs text-[var(--h2-text-muted)] truncate">{subtitle}</p>
        </div>

        <div
          role="group"
          aria-label="Mode de visualisation technique"
          className="inline-flex items-center gap-1 p-1 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]"
        >
          <button
            type="button"
            aria-pressed={mode === '2d'}
            onClick={() => setMode('2d')}
            className={`h2-focus-ring inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-[calc(var(--h2-radius-md)-4px)] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === '2d'
                ? 'bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)]'
                : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coupe 2D</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === '3d'}
            onClick={() => setMode('3d')}
            className={`h2-focus-ring inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-[calc(var(--h2-radius-md)-4px)] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === '3d'
                ? 'bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)]'
                : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)]'
            }`}
          >
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Vue 3D</span>
          </button>
        </div>
      </div>

      {/* Zone de rendu (jamais de backdrop-filter directement au-dessus d'un canvas WebGL actif) */}
      <div className="relative min-h-[260px] bg-[var(--h2-surface-2)] p-5">
        {mode === '3d' && webglReady && scene3D ? (
          scene3D
        ) : mode === '3d' ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center p-6 rounded-[var(--h2-radius-lg)] border border-dashed border-[var(--h2-border-strong)] bg-[var(--h2-surface-1)]">
            <Box className="w-8 h-8 text-[var(--h2-accent-primary)] mb-2" aria-hidden="true" />
            <p className="font-display text-sm font-bold text-[var(--h2-text-primary)]">
              Rendu 3D indisponible sur cet appareil
            </p>
            <p className="mt-1 text-xs text-[var(--h2-text-muted)] max-w-md">
              Le contexte WebGL n’est pas actif ou a été suspendu. Utilisez l’onglet Coupe 2D pour consulter le schéma technique complet.
            </p>
          </div>
        ) : (
          fallback2D
        )}
      </div>

      <div className="px-5 py-2.5 border-t border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] flex items-center gap-2 text-xs text-[var(--h2-text-muted)]">
        <Info className="w-3.5 h-3.5 shrink-0 text-[var(--h2-accent-primary)]" aria-hidden="true" />
        <span>{dataDisclaimer}</span>
      </div>
    </section>
  );
};
