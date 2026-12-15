/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId, useState } from 'react';
import { ArrowRight, ArrowLeft, Send, Sun, CheckCircle2 } from 'lucide-react';
import { Lead, WaterUse, EnergyType } from '../../types';
import { leadCreateSchema } from '../../services/validation';
import { ActionButton, CommandModal, H2AlertBanner, H2Input, H2Select } from '../ui';

interface QuoteCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  onLeadCreated: (newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
  companyPhone: string;
  companyWhatsapp: string;
}

const REGION_OPTIONS = [
  { value: 'Thiès', label: 'Thiès (Niayes, Pout, Kayar, Mbour, Saly)' },
  { value: 'Dakar', label: 'Dakar (Sébikotane, Sangalkam, Rufisque, Banlieue)' },
  { value: 'Fatick', label: 'Fatick (Foundiougne, Sokone, Passy, Gossas)' },
  { value: 'Diourbel', label: 'Diourbel (Touba, Mbacké, Bambey)' },
  { value: 'Saint-Louis', label: 'Saint-Louis (Podor, Dagana, Vallée du Fleuve)' },
  { value: 'Louga', label: 'Louga (Kébémer, Linguère, Vallée du Ferlo)' },
  { value: 'Kaolack', label: 'Kaolack (Nioro du Rip, Guinguinéo)' },
  { value: 'Autre région', label: 'Autre région (Kolda, Ziguinchor, Tambacounda)' },
];

export const InteractiveQuoteCalculator: React.FC<QuoteCalculatorProps> = ({
  isOpen,
  onClose,
  onLeadCreated,
  companyWhatsapp,
}) => {
  const [step, setStep] = useState<number>(1);
  const [region, setRegion] = useState<string>('Thiès');
  const [locality, setLocality] = useState<string>('Pout / Kayar');
  const [waterUse, setWaterUse] = useState<WaterUse>('agriculture');
  const [depthM, setDepthM] = useState<number>(35);
  const [casingDiameter, setCasingDiameter] = useState<'125' | '160'>('125');
  const [energySource, setEnergySource] = useState<EnergyType>('solar');
  const [includeTower, setIncludeTower] = useState<boolean>(true);
  const [includeFiltration, setIncludeFiltration] = useState<boolean>(false);

  // Contact details
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedLead, setSubmittedLead] = useState<Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'> | null>(
    null
  );

  const depthSliderId = useId();

  const drillingRatePerMeter = casingDiameter === '160' ? 44000 : 38000;
  const drillingSubtotal = depthM * drillingRatePerMeter;
  const casingRatePerMeter = casingDiameter === '160' ? 22000 : 18000;
  const casingSubtotal = depthM * casingRatePerMeter;
  const pumpCost = energySource === 'solar' ? (depthM > 40 ? 1950000 : 1450000) : 480000;
  const towerCost = includeTower ? 1650000 : 0;
  const filtrationCost = includeFiltration ? 350000 : 0;
  const wellHeadAndTesting = 250000;
  const estimatedTotal = drillingSubtotal + casingSubtotal + pumpCost + towerCost + filtrationCost + wellHeadAndTesting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const candidate = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      region,
      locality: locality.trim() || region,
      waterUse,
      estimatedDepthM: depthM,
      energySource,
      requiresStorage: includeTower,
      notes: notes.trim() || undefined,
      estimatedAmount: estimatedTotal,
      source: 'website' as const,
    };

    const parsed = leadCreateSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Veuillez vérifier vos coordonnées.');
      return;
    }

    try {
      setSubmitting(true);
      await onLeadCreated(candidate);
      setSubmittedLead(candidate);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Impossible d'enregistrer votre demande pour le moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedLead(null);
    setErrorMsg(null);
    setStep(1);
    setFullName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  return (
    <CommandModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Calculateur de Devis de Forage & Pompage"
      description="Estimation immédiate en FCFA selon la géologie de votre zone au Sénégal"
    >
      {submittedLead ? (
        <div className="py-4 text-center space-y-6">
          <div className="w-16 h-16 bg-[var(--h2-status-nominal-bg)] text-[var(--h2-status-nominal)] border border-[var(--h2-status-nominal-border)] rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
              Demande de devis enregistrée avec succès !
            </h3>
            <p className="text-sm text-[var(--h2-text-secondary)] mt-2 max-w-md mx-auto">
              Merci {submittedLead.fullName}. Notre équipe technique et Adama Touré ont bien reçu votre demande
              d&apos;estimation pour{' '}
              <span className="font-semibold text-[var(--h2-text-primary)]">
                {submittedLead.locality} ({submittedLead.region})
              </span>
              .
            </p>
          </div>

          <div className="bg-[var(--h2-surface-2)] p-4 rounded-[var(--h2-radius-lg)] border border-[var(--h2-border-subtle)] max-w-md mx-auto text-left space-y-2 text-xs">
            <div className="flex justify-between text-[var(--h2-text-secondary)]">
              <span>Estimation prévisionnelle indicative :</span>
              <span className="font-mono tabular-nums font-bold text-[var(--h2-accent-primary)] text-sm">
                {submittedLead.estimatedAmount.toLocaleString('fr-FR')} FCFA
              </span>
            </div>
            <div className="flex justify-between text-[var(--h2-text-secondary)]">
              <span>Profondeur &amp; Tubage :</span>
              <span className="font-mono font-medium text-[var(--h2-text-primary)]">
                {submittedLead.estimatedDepthM} m · Ø{casingDiameter}mm
              </span>
            </div>
            <div className="flex justify-between text-[var(--h2-text-secondary)]">
              <span>Énergie :</span>
              <span className="font-medium text-[var(--h2-text-primary)]">
                {submittedLead.energySource === 'solar' ? 'Pompage solaire autonome' : 'Réseau / Mixte'}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={`https://wa.me/${companyWhatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                [
                  `Bonjour Issa KAMARA (Assistant d'Adama Touré),`,
                  `Je viens de soumettre une demande via le calculateur officiel :`,
                  ``,
                  `*CONTEXTE :* DEMANDE DE DEVIS`,
                  `- Nom & Prénom : ${submittedLead.fullName}`,
                  `- Téléphone / WhatsApp : ${submittedLead.phone}`,
                  `- Email : ${submittedLead.email || 'Non renseigné'}`,
                  `- Région / Localité : ${submittedLead.region} — ${submittedLead.locality}`,
                  `- Usage de l'eau : ${submittedLead.waterUse}`,
                  `- Profondeur & Tubage : ${submittedLead.estimatedDepthM} m · Ø ${casingDiameter} mm`,
                  `- Énergie : ${submittedLead.energySource === 'solar' ? 'Pompage solaire autonome MPPT' : 'Électrique Senelec / Groupe'}`,
                  `- Château d'eau / Cuve : ${includeTower ? 'Oui (6m + 3 000 L)' : 'Non'}`,
                  `- Filtration UV : ${includeFiltration ? 'Oui' : 'Non'}`,
                  `- Estimation indicative : ${submittedLead.estimatedAmount.toLocaleString('fr-FR')} FCFA`,
                  `- Précisions terrain : ${submittedLead.notes || 'Aucune précision complémentaire'}`,
                ].join('\n')
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h2-focus-ring w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 bg-[var(--h2-status-nominal)] hover:opacity-90 text-white rounded-[var(--h2-radius-md)] text-xs font-semibold shadow-sm transition-opacity cursor-pointer"
            >
              <span>Transmettre à Issa KAMARA (WhatsApp)</span>
            </a>

            <ActionButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleReset}
              className="w-full sm:w-auto"
            >
              Nouvelle simulation
            </ActionButton>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Step Indicators */}
          <div className="grid grid-cols-4 gap-1 text-center sm:flex sm:items-center sm:justify-between pb-4 border-b border-[var(--h2-border-subtle)] text-[11px] sm:text-xs font-medium text-[var(--h2-text-muted)]">
            <span className={step >= 1 ? 'text-[var(--h2-accent-primary)] font-bold' : ''}>1. Zone</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className={step >= 2 ? 'text-[var(--h2-accent-primary)] font-bold' : ''}>2. Forage</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className={step >= 3 ? 'text-[var(--h2-accent-primary)] font-bold' : ''}>3. Équipement</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className={step >= 4 ? 'text-[var(--h2-accent-primary)] font-bold' : ''}>4. Validation</span>
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <H2Select
                label="Région d'implantation au Sénégal"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                options={REGION_OPTIONS}
              />

              <H2Input
                label="Commune ou Localité précise"
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="Ex: Kayar, Somone, Touba Forage, Pout..."
              />

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--h2-text-secondary)]">
                  Usage principal de l&apos;eau
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { key: 'agriculture', label: 'Maraîchage & Agriculture' },
                    { key: 'domestic', label: 'Résidentiel & Villa' },
                    { key: 'livestock', label: 'Élevage & Pastoralisme' },
                    { key: 'industrial', label: 'Chantier BTP & Industrie' },
                  ].map((item) => {
                    const selected = waterUse === item.key;
                    return (
                      <button
                        type="button"
                        key={item.key}
                        onClick={() => setWaterUse(item.key as WaterUse)}
                        className={`h2-focus-ring min-h-[44px] p-3 rounded-[var(--h2-radius-md)] border text-left cursor-pointer transition-colors ${
                          selected
                            ? 'border-[var(--h2-accent-primary)] bg-[var(--h2-accent-soft)] font-semibold text-[var(--h2-text-primary)]'
                            : 'border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] text-[var(--h2-text-secondary)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor={depthSliderId}
                    className="text-xs font-semibold text-[var(--h2-text-secondary)]"
                  >
                    Profondeur de forage estimée
                  </label>
                  <span className="font-mono tabular-nums font-bold text-[var(--h2-accent-primary)] text-sm">
                    {depthM} mètres
                  </span>
                </div>
                <input
                  id={depthSliderId}
                  type="range"
                  min="15"
                  max="100"
                  step="5"
                  value={depthM}
                  onChange={(e) => setDepthM(Number(e.target.value))}
                  className="h2-focus-ring w-full h-2 bg-[var(--h2-surface-3)] rounded-lg appearance-none cursor-pointer accent-[var(--h2-accent-primary)]"
                />
                <div className="flex justify-between text-[11px] text-[var(--h2-text-muted)] mt-1.5">
                  <span>15m (Nappe superficielle)</span>
                  <span>45m (Zone standard Niayes)</span>
                  <span>100m (Aquifère profond)</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--h2-text-secondary)]">
                  Diamètre du tubage PVC alimentaire
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setCasingDiameter('125')}
                    className={`h2-focus-ring p-3.5 rounded-[var(--h2-radius-md)] border text-left cursor-pointer transition-colors ${
                      casingDiameter === '125'
                        ? 'border-[var(--h2-accent-primary)] bg-[var(--h2-accent-soft)] font-semibold text-[var(--h2-text-primary)]'
                        : 'border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] text-[var(--h2-text-secondary)]'
                    }`}
                  >
                    <div className="font-bold text-[var(--h2-text-primary)]">Ø 125 mm (Standard)</div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] mt-0.5">
                      Idéal débits jusqu&apos;à 6 m³/h
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCasingDiameter('160')}
                    className={`h2-focus-ring p-3.5 rounded-[var(--h2-radius-md)] border text-left cursor-pointer transition-colors ${
                      casingDiameter === '160'
                        ? 'border-[var(--h2-accent-primary)] bg-[var(--h2-accent-soft)] font-semibold text-[var(--h2-text-primary)]'
                        : 'border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] text-[var(--h2-text-secondary)]'
                    }`}
                  >
                    <div className="font-bold text-[var(--h2-text-primary)]">Ø 160 mm (Grand débit)</div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] mt-0.5">
                      Idéal débits de 8 à 15 m³/h
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--h2-text-secondary)]">
                  Source d&apos;énergie du pompage
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setEnergySource('solar')}
                    className={`h2-focus-ring p-3.5 rounded-[var(--h2-radius-md)] border text-left cursor-pointer transition-colors ${
                      energySource === 'solar'
                        ? 'border-[var(--h2-accent-primary)] bg-[var(--h2-accent-soft)] font-semibold text-[var(--h2-text-primary)]'
                        : 'border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] text-[var(--h2-text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[var(--h2-status-warning)]">
                      <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Solaire 100% Autonome</span>
                    </div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] mt-1">
                      Générateur photovoltaïque MPPT sans facture
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEnergySource('grid')}
                    className={`h2-focus-ring p-3.5 rounded-[var(--h2-radius-md)] border text-left cursor-pointer transition-colors ${
                      energySource === 'grid'
                        ? 'border-[var(--h2-accent-primary)] bg-[var(--h2-accent-soft)] font-semibold text-[var(--h2-text-primary)]'
                        : 'border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] text-[var(--h2-text-secondary)]'
                    }`}
                  >
                    <div className="font-bold text-[var(--h2-text-primary)]">Électrique Senelec / Groupe</div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] mt-1">
                      Pompe monophasée ou triphasée
                    </div>
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-[var(--h2-border-subtle)]">
                <label className="flex items-center gap-3 p-3 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeTower}
                    onChange={(e) => setIncludeTower(e.target.checked)}
                    className="w-4 h-4 accent-[var(--h2-accent-primary)] rounded"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[var(--h2-text-primary)]">
                      Ajouter un château d&apos;eau métallique 6m + cuve 3 000 L
                    </div>
                    <div className="text-[var(--h2-text-muted)] text-[11px]">
                      Permet une pression constante sans faire tourner la pompe en permanence
                    </div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-border-strong)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeFiltration}
                    onChange={(e) => setIncludeFiltration(e.target.checked)}
                    className="w-4 h-4 accent-[var(--h2-accent-primary)] rounded"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[var(--h2-text-primary)]">
                      Ajouter un filtre à sédiments et stérilisateur UV
                    </div>
                    <div className="text-[var(--h2-text-muted)] text-[11px]">
                      Garantit une eau 100% consommable sans bactéries
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-strong)] space-y-3">
                <div className="flex justify-between items-center gap-3 flex-wrap">
                  <span className="text-xs font-medium text-[var(--h2-text-secondary)]">
                    Estimation totale prévisionnelle
                  </span>
                  <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--h2-accent-primary)] tabular-nums">
                    {estimatedTotal.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2.5 border-t border-[var(--h2-border-subtle)] text-[11px]">
                  <div>
                    <div className="text-[var(--h2-text-muted)]">Forage ({depthM}m) :</div>
                    <div className="font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                      {(drillingSubtotal + casingSubtotal).toLocaleString('fr-FR')} F
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--h2-text-muted)]">Pompage :</div>
                    <div className="font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                      {pumpCost.toLocaleString('fr-FR')} F
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--h2-text-muted)]">Stockage :</div>
                    <div className="font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                      {towerCost.toLocaleString('fr-FR')} F
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--h2-text-muted)]">Traitement/Essais :</div>
                    <div className="font-mono tabular-nums font-semibold text-[var(--h2-text-primary)]">
                      {(filtrationCost + wellHeadAndTesting).toLocaleString('fr-FR')} F
                    </div>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <H2AlertBanner tone="critical" title="Validation requise" message={errorMsg} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <H2Input
                  label="Votre Nom complet"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: El Hadji Ndiaye"
                />

                <H2Input
                  label="Téléphone (WhatsApp)"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+221 77 000 00 00"
                  className="font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <H2Input
                  label="Adresse Email (Optionnelle)"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.sn"
                />

                <H2Input
                  label="Détails ou contraintes de terrain"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Accès camion foreuse étroit..."
                />
              </div>

              <p className="text-[11px] text-[var(--h2-text-muted)] leading-tight">
                En soumettant ce formulaire, vous recevrez une proposition technique détaillée et un conseiller vous
                contactera pour planifier la visite de site.
              </p>

              <div className="flex items-center justify-between gap-3 pt-2">
                <ActionButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep(3)}
                  icon={<ArrowLeft className="w-3.5 h-3.5" />}
                >
                  Précédent
                </ActionButton>

                <ActionButton
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={submitting}
                  icon={<Send className="w-4 h-4" />}
                  className="flex-1"
                >
                  {submitting ? 'Envoi en cours...' : 'Transmettre ma demande'}
                </ActionButton>
              </div>
            </form>
          )}

          {step < 4 && (
            <div className="pt-4 border-t border-[var(--h2-border-subtle)] flex items-center justify-between">
              {step > 1 ? (
                <ActionButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep(step - 1)}
                  icon={<ArrowLeft className="w-3.5 h-3.5" />}
                >
                  Précédent
                </ActionButton>
              ) : (
                <div />
              )}

              <ActionButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setStep(step + 1)}
                iconRight={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Continuer
              </ActionButton>
            </div>
          )}
        </div>
      )}
    </CommandModal>
  );
};
