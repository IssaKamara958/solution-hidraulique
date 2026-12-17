/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HydraulicComponentId =
  | 'aquifer'
  | 'pump'
  | 'casing'
  | 'surface_station'
  | 'solar'
  | 'tank';

export type CameraPresetId = 'overview' | 'underground' | 'surface' | 'solar_tank';

export interface HydraulicHotspotSpec {
  id: HydraulicComponentId;
  label: string;
  category: string;
  summary: string;
  technicalNote: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const HYDRAULIC_HOTSPOTS: HydraulicHotspotSpec[] = [
  {
    id: 'aquifer',
    label: 'Nappe Aquifère & Grès',
    category: 'Hydrogéologie',
    summary:
      'Horizon aquifère capté en profondeur sous les couches imperméables de latérite et d’argile.',
    technicalNote:
      'Zone saturée protégée des infiltrations de surface par cimentation annulaire supérieure.',
    cameraPos: [7.5, -2.5, 8.5],
    cameraTarget: [0, -3.2, 0],
  },
  {
    id: 'casing',
    label: 'Tubage & Crépine',
    category: 'Ouvrage de forage',
    summary:
      'Colonne de tubage PVC/acier maintenant les parois du forage avec crépine fendue face à la nappe.',
    technicalNote:
      'Massif filtrant en gravier siliceux calibré pour retenir les sables fins et préserver le débit.',
    cameraPos: [6.8, -0.8, 7.6],
    cameraTarget: [0, -1.6, 0],
  },
  {
    id: 'pump',
    label: 'Pompe Immergée',
    category: 'Pompage hydraulique',
    summary:
      'Groupe électropompe multi-étagé immergé au-dessus de la crépine pour refouler l’eau vers la surface.',
    technicalNote:
      'Protection contre la marche à sec par sonde de niveau bas et clapet anti-retour intégré.',
    cameraPos: [5.4, -2.1, 6.2],
    cameraTarget: [0, -2.8, 0],
  },
  {
    id: 'surface_station',
    label: 'Tête de Forage & Station',
    category: 'Équipement de surface',
    summary:
      'Dalle bétonnée sanitaire, manomètre de pression, vanne d’isolement et coffret régulateur MPPT.',
    technicalNote:
      'Sécurise le comptage, la purge et la régulation électrique entre le champ PV et la pompe.',
    cameraPos: [5.2, 2.2, 6.4],
    cameraTarget: [0.3, 0.8, 0],
  },
  {
    id: 'solar',
    label: 'Champ Solaire Photovoltaïque',
    category: 'Énergie autonome',
    summary:
      'Modules photovoltaïques orientés plein sud alimentant directement le pompage solaire en journée.',
    technicalNote:
      'Solution autonome adaptée aux périmètres agricoles, pastoraux et ruraux hors réseau.',
    cameraPos: [-5.5, 4.2, 7.2],
    cameraTarget: [-2.6, 2.1, -0.2],
  },
  {
    id: 'tank',
    label: 'Château d’Eau / Réservoir',
    category: 'Stockage & Distribution',
    summary:
      'Réservoir surélevé sur pylône métallique assurant réserve tampon et pression gravitaire constante.',
    technicalNote:
      'Permet l’alimentation continue du réseau d’irrigation ou de la borne-fontaine hors ensoleillement.',
    cameraPos: [7.8, 5.2, 8.8],
    cameraTarget: [2.8, 3.0, -0.2],
  },
];

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    label: 'Vue globale',
    pos: [10.8, 5.4, 12.6],
    target: [0.4, 0.2, 0],
  },
  underground: {
    label: 'Sous-sol & Nappe',
    pos: [8.4, -1.5, 9.2],
    target: [0, -2.5, 0],
  },
  surface: {
    label: 'Station surface',
    pos: [5.8, 2.4, 6.8],
    target: [0.4, 0.9, 0],
  },
  solar_tank: {
    label: 'Solaire & Château',
    pos: [1.8, 5.6, 11.4],
    target: [0.2, 2.5, -0.2],
  },
};
