/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Compass, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { Site } from '../../../types';
import { StatusBadge, Viewer3DFrame } from '../../ui';
import { HydraulicCore2DFallback } from './HydraulicCore2DFallback';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  HYDRAULIC_HOTSPOTS,
  HydraulicComponentId,
} from './hydraulicCoreSpecs';

const LazyHydraulicCoreWebGL = lazy(() => import('./HydraulicCoreWebGL'));

interface HydraulicCore3DProps {
  canViewSites: boolean;
  sites: Site[];
}

export const HydraulicCore3D: React.FC<HydraulicCore3DProps> = ({
  canViewSites,
  sites,
}) => {
  const { resolvedTheme } = useTheme();
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const [selectedComponent, setSelectedComponent] = useState<HydraulicComponentId>('pump');
  const [activePreset, setActivePreset] = useState<CameraPresetId | null>('overview');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [flowPlaying, setFlowPlaying] = useState(!reducedMotion);
  const [contextLost, setContextLost] = useState(false);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);

  const selectedSpec =
    HYDRAULIC_HOTSPOTS.find((h) => h.id === selectedComponent) ?? HYDRAULIC_HOTSPOTS[0];

  const handleSelectHotspot = (id: HydraulicComponentId) => {
    setActivePreset(null);
    setSelectedComponent(id);
    setFocusTrigger((n) => n + 1);
  };

  const handlePresetClick = (preset: CameraPresetId) => {
    setActivePreset(preset);
    setFocusTrigger((n) => n + 1);
  };

  const handleResetView = () => {
    setActivePreset('overview');
    setSelectedComponent('pump');
    setFocusTrigger((n) => n + 1);
  };

  const averageTargetDepth =
    canViewSites && sites.length > 0
      ? Math.round(sites.reduce((s, site) => s + (site.targetDepthM || 0), 0) / sites.length)
      : null;

  const scene3DNode = (
    <div className="space-y-4">
      <Suspense
        fallback={
          <div className="w-full h-[360px] sm:h-[430px] rounded-[var(--h2-radius-lg)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] flex flex-col items-center justify-center gap-2 text-xs text-[var(--h2-text-muted)]">
            <Layers className="w-6 h-6 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>Chargement du moteur 3D Hydraulic Core...</span>
          </div>
        }
      >
        <LazyHydraulicCoreWebGL
          themeMode={resolvedTheme}
          selectedComponent={selectedComponent}
          activePreset={activePreset}
          focusTrigger={focusTrigger}
          flowPlaying={flowPlaying}
          reducedMotion={reducedMotion}
          onSelectComponent={handleSelectHotspot}
          onContextLost={() => setContextLost(true)}
          onSoftwareRendererDetected={setIsSoftwareGl}
        />
      </Suspense>

      {/* Barre de contrôles opaque sous le canvas (zéro backdrop-filter sur WebGL) */}
      <div className="rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-subtle)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Angles de caméra Hydraulic Core"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--h2-text-muted)] mr-1">
              <Compass className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              Caméra :
            </span>
            {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
              const active = activePreset === presetKey;
              return (
                <button
                  key={presetKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handlePresetClick(presetKey)}
                  className={`h2-focus-ring min-h-[32px] px-2.5 py-1 rounded-[var(--h2-radius-sm)] text-xs font-semibold cursor-pointer transition-colors border ${
                    active
                      ? 'bg-[var(--h2-accent-soft)] border-[var(--h2-accent-primary)] text-[var(--h2-accent-primary)]'
                      : 'bg-[var(--h2-surface-2)] border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)]'
                  }`}
                >
                  {CAMERA_PRESETS[presetKey].label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {!reducedMotion && !isSoftwareGl && (
              <button
                type="button"
                onClick={() => setFlowPlaying((p) => !p)}
                className="h2-focus-ring inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-xs font-semibold text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-3)] cursor-pointer"
              >
                {flowPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>Pause flux</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>Animer flux</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleResetView}
              className="h2-focus-ring inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-xs font-semibold text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>
        </div>

        {/* Sélecteur des 6 composants hydrauliques */}
        <div
          role="group"
          aria-label="Composants hydrauliques interactifs"
          className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--h2-border-subtle)]"
        >
          {HYDRAULIC_HOTSPOTS.map((spot) => {
            const active = spot.id === selectedComponent;
            return (
              <button
                key={spot.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectHotspot(spot.id)}
                className={`h2-focus-ring min-h-[32px] px-2.5 py-1 rounded-[var(--h2-radius-sm)] text-xs font-semibold cursor-pointer transition-colors border ${
                  active
                    ? 'bg-[var(--h2-accent-primary)] border-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)]'
                    : 'bg-[var(--h2-surface-2)] border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)]'
                }`}
              >
                {spot.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Viewer3DFrame
        title="HYDRAULIC CORE 3D"
        subtitle="Architecture complète d’un forage équipé (coupe géologique, pompage solaire & château d’eau)"
        defaultMode={reducedMotion ? '2d' : '3d'}
        webglReady={!contextLost}
        dataDisclaimer="Visualisation technique illustrative HYDROGEN 2037 — les cotes géologiques et composants sont génériques et ne remplacent pas les relevés terrain."
        fallback2D={
          <HydraulicCore2DFallback
            selectedId={selectedComponent}
            onSelectComponent={(id) => setSelectedComponent(id)}
          />
        }
        scene3D={scene3DNode}
      />

      {/* Fiche technique du composant sélectionné + repère réel chantiers si autorisé */}
      <div className="h2-surface rounded-[var(--h2-radius-xl)] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="info" label={selectedSpec.category} />
            <h3 className="font-display text-sm sm:text-base font-bold text-[var(--h2-text-primary)]">
              {selectedSpec.label}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)]">
            {selectedSpec.summary}
          </p>
          <p className="text-xs text-[var(--h2-text-muted)]">
            Repère ingénierie : {selectedSpec.technicalNote}
          </p>
        </div>

        {canViewSites && averageTargetDepth !== null && (
          <div className="px-4 py-2.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] shrink-0 tabular-nums">
            <div className="text-[10px] font-mono uppercase tracking-[0.08em] text-[var(--h2-text-muted)]">
              Repère parc chantiers
            </div>
            <div className="font-display text-sm font-bold text-[var(--h2-text-primary)]">
              Profondeur cible moyenne : {averageTargetDepth} m
            </div>
            <div className="text-[11px] text-[var(--h2-text-muted)]">
              Calculée sur {sites.length} chantier(s) enregistré(s)
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
