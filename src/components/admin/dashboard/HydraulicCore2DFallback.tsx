/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HYDRAULIC_HOTSPOTS, HydraulicComponentId } from './hydraulicCoreSpecs';

interface HydraulicCore2DFallbackProps {
  selectedId: HydraulicComponentId;
  onSelectComponent: (id: HydraulicComponentId) => void;
}

export const HydraulicCore2DFallback: React.FC<HydraulicCore2DFallbackProps> = ({
  selectedId,
  onSelectComponent,
}) => {
  const isSelected = (id: HydraulicComponentId) => selectedId === id;

  return (
    <div className="space-y-4">
      <div className="rounded-[var(--h2-radius-lg)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] p-3 sm:p-4 overflow-x-auto">
        <svg
          viewBox="0 0 760 400"
          role="img"
          aria-label="Schéma technique en coupe 2D d'un mini-forage avec pompage solaire et château d'eau"
          className="w-full min-w-[520px] h-[290px] sm:h-[330px] select-none"
        >
          {/* Ciel / Surface */}
          <rect x="0" y="0" width="760" height="170" fill="var(--h2-surface-2)" opacity="0.45" />

          {/* Couches géologiques */}
          <rect x="0" y="170" width="760" height="44" fill="#b4693e" opacity="0.28" />
          <text x="16" y="196" fill="var(--h2-text-secondary)" fontSize="11" fontFamily="var(--h2-font-mono)">
            Strate 1 · Latérite de surface
          </text>

          <rect x="0" y="214" width="760" height="52" fill="#6c584c" opacity="0.32" />
          <text x="16" y="244" fill="var(--h2-text-secondary)" fontSize="11" fontFamily="var(--h2-font-mono)">
            Strate 2 · Argile imperméable
          </text>

          <rect x="0" y="266" width="760" height="56" fill="#64748b" opacity="0.26" />
          <text x="16" y="298" fill="var(--h2-text-secondary)" fontSize="11" fontFamily="var(--h2-font-mono)">
            Strate 3 · Grès fracturé
          </text>

          {/* Nappe aquifère (cliquable) */}
          <g
            tabIndex={0}
            role="button"
            aria-label="Inspecter Nappe Aquifère"
            onClick={() => onSelectComponent('aquifer')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('aquifer');
              }
            }}
            className="cursor-pointer outline-none"
          >
            <rect
              x="0"
              y="322"
              width="760"
              height="78"
              fill="#0891b2"
              opacity={isSelected('aquifer') ? '0.45' : '0.28'}
              stroke={isSelected('aquifer') ? 'var(--h2-accent-primary)' : 'none'}
              strokeWidth="2"
            />
            <text x="16" y="365" fill="var(--h2-text-primary)" fontSize="12" fontWeight="700" fontFamily="var(--h2-font-mono)">
              Strate 4 · Nappe Aquifère Captive
            </text>
          </g>

          {/* Sol / Radier surface */}
          <line x1="0" y1="170" x2="760" y2="170" stroke="var(--h2-border-strong)" strokeWidth="2" />

          {/* Champ Solaire Photovoltaïque */}
          <g
            tabIndex={0}
            role="button"
            aria-label="Inspecter Champ Solaire Photovoltaïque"
            onClick={() => onSelectComponent('solar')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('solar');
              }
            }}
            className="cursor-pointer outline-none"
          >
            <rect x="132" y="114" width="10" height="56" fill="#64748b" />
            <polygon
              points="76,108 188,78 198,96 86,126"
              fill="#1d4ed8"
              stroke={isSelected('solar') ? 'var(--h2-accent-primary)' : '#93c5fd'}
              strokeWidth={isSelected('solar') ? '3' : '1.5'}
            />
            <text x="72" y="64" fill="var(--h2-text-primary)" fontSize="11" fontWeight="700">
              Panneaux Solaires PV
            </text>
          </g>

          {/* Ligne électrique solaire -> station */}
          <polyline
            points="142,144 338,144 338,136"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />

          {/* Tubage & Crépine */}
          <g
            tabIndex={0}
            role="button"
            aria-label="Inspecter Tubage et Crépine"
            onClick={() => onSelectComponent('casing')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('casing');
              }
            }}
            className="cursor-pointer outline-none"
          >
            <rect
              x="362"
              y="165"
              width="36"
              height="215"
              rx="4"
              fill="var(--h2-surface-1)"
              fillOpacity="0.65"
              stroke={isSelected('casing') ? 'var(--h2-accent-primary)' : '#475569'}
              strokeWidth={isSelected('casing') ? '3' : '2'}
            />
            {/* Crépine perforée en bas */}
            {[330, 340, 350, 360, 370].map((y) => (
              <line key={y} x1="364" y1={y} x2="396" y2={y} stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="4 3" />
            ))}
          </g>

          {/* Tuyau de refoulement */}
          <polyline
            points="380,336 380,126 575,126 575,78"
            fill="none"
            stroke="var(--h2-accent-cyan)"
            strokeWidth="5"
            strokeLinejoin="round"
          />

          {/* Pompe immergée */}
          <g
            tabIndex={0}
            role="button"
            aria-label="Inspecter Pompe Immergée"
            onClick={() => onSelectComponent('pump')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('pump');
              }
            }}
            className="cursor-pointer outline-none"
          >
            <rect
              x="370"
              y="330"
              width="20"
              height="36"
              rx="4"
              fill="#0284c7"
              stroke={isSelected('pump') ? '#ffffff' : '#bae6fd'}
              strokeWidth={isSelected('pump') ? '2.5' : '1.5'}
            />
            <text x="410" y="352" fill="var(--h2-text-primary)" fontSize="11" fontWeight="700">
              Pompe Immergée
            </text>
          </g>

          {/* Tête de forage & coffret */}
          <g
            tabIndex={0}
            role="button"
            aria-label="Inspecter Tête de Forage et Station de Surface"
            onClick={() => onSelectComponent('surface_station')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('surface_station');
              }
            }}
            className="cursor-pointer outline-none"
          >
            <rect x="330" y="158" width="98" height="14" rx="2" fill="#94a3b8" />
            <rect
              x="318"
              y="114"
              width="34"
              height="44"
              rx="4"
              fill="var(--h2-surface-3)"
              stroke={isSelected('surface_station') ? 'var(--h2-accent-primary)' : 'var(--h2-border-strong)'}
              strokeWidth={isSelected('surface_station') ? '2.5' : '1.5'}
            />
            <circle cx="380" cy="144" r="10" fill="var(--h2-accent-primary)" />
            <text x="278" y="102" fill="var(--h2-text-primary)" fontSize="11" fontWeight="700">
              Tête &amp; Coffret MPPT
            </text>
          </g>

          {/* Château d'eau */}
          <g
            tabIndex={0}
            role="button"
            aria-label="Inspecter Château d'Eau"
            onClick={() => onSelectComponent('tank')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectComponent('tank');
              }
            }}
            className="cursor-pointer outline-none"
          >
            <line x1="560" y1="92" x2="544" y2="170" stroke="#64748b" strokeWidth="4" />
            <line x1="636" y1="92" x2="652" y2="170" stroke="#64748b" strokeWidth="4" />
            <line x1="552" y1="130" x2="644" y2="130" stroke="#64748b" strokeWidth="2.5" />
            <rect
              x="546"
              y="34"
              width="104"
              height="58"
              rx="8"
              fill="#0ea5e9"
              fillOpacity="0.3"
              stroke={isSelected('tank') ? 'var(--h2-accent-primary)' : '#38bdf8'}
              strokeWidth={isSelected('tank') ? '3' : '2'}
            />
            <rect x="548" y="54" width="100" height="36" rx="4" fill="#0ea5e9" fillOpacity="0.6" />
            <text x="556" y="24" fill="var(--h2-text-primary)" fontSize="11" fontWeight="700">
              Château d’Eau Surélevé
            </text>
          </g>
        </svg>
      </div>

      {/* Boutons d'inspection rapides */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Composants du schéma 2D">
        {HYDRAULIC_HOTSPOTS.map((spot) => {
          const active = spot.id === selectedId;
          return (
            <button
              key={spot.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectComponent(spot.id)}
              className={`h2-focus-ring min-h-[34px] px-3 py-1 rounded-[var(--h2-radius-md)] text-xs font-semibold cursor-pointer transition-colors border ${
                active
                  ? 'bg-[var(--h2-accent-soft)] border-[var(--h2-accent-primary)] text-[var(--h2-accent-primary)]'
                  : 'bg-[var(--h2-surface-1)] border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)]'
              }`}
            >
              {spot.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
