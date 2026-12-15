/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Calculator, Send, Sun, CheckCircle2 } from 'lucide-react';
import { Lead, WaterUse, EnergyType } from '../../types';
import { leadCreateSchema } from '../../services/validation';

interface QuoteCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  onLeadCreated: (newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
  companyPhone: string;
  companyWhatsapp: string;
}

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

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden my-2 sm:my-8 max-h-[94dvh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Calculateur de Devis de Forage &amp; Pompage</h3>
              <p className="text-xs text-slate-400">
                Estimation immédiate en FCFA selon la géologie de votre zone au Sénégal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le calculateur"
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {submittedLead ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-xl font-bold text-slate-900">Demande de devis enregistrée avec succès !</h4>
              <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                Merci {submittedLead.fullName}. Notre équipe technique et Adama Touré ont bien reçu votre demande
                d&apos;estimation pour{' '}
                <span className="font-semibold text-slate-800">
                  {submittedLead.locality} ({submittedLead.region})
                </span>
                .
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 max-w-md mx-auto text-left space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Estimation prévisionnelle indicative :</span>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {submittedLead.estimatedAmount.toLocaleString('fr-FR')} FCFA
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Profondeur &amp; Tubage :</span>
                <span className="font-medium text-slate-800">
                  {submittedLead.estimatedDepthM} m · Ø{casingDiameter}mm
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Énergie :</span>
                <span className="font-medium text-slate-800">
                  {submittedLead.energySource === 'solar' ? 'Pompage solaire autonome' : 'Réseau / Mixte'}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`https://wa.me/${companyWhatsapp.replace(/[^0-9]/g, '')}?text=Bonjour%20Adama%20Tour%C3%A9,%20je%20viens%20de%20soumettre%20une%20demande%20de%20forage%20pour%20${encodeURIComponent(submittedLead.locality)}%20d'un%20montant%20estimatif%20de%20${submittedLead.estimatedAmount.toLocaleString('fr-FR')}%20FCFA.`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>Accélérer sur WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Nouvelle simulation
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 overflow-y-auto">
            {/* Step Indicators */}
            <div className="grid grid-cols-4 gap-1 text-center sm:flex sm:items-center sm:justify-between mb-6 pb-4 border-b border-slate-100 text-[11px] sm:text-xs font-medium text-slate-500">
              <span className={step >= 1 ? 'text-teal-600 font-bold' : ''}>1. Zone</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className={step >= 2 ? 'text-teal-600 font-bold' : ''}>2. Forage</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className={step >= 3 ? 'text-teal-600 font-bold' : ''}>3. Équipement</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className={step >= 4 ? 'text-teal-600 font-bold' : ''}>4. Validation</span>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Région d&apos;implantation au Sénégal
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="Thiès">Thiès (Niayes, Pout, Kayar, Mbour, Saly)</option>
                    <option value="Dakar">Dakar (Sébikotane, Sangalkam, Rufisque, Banlieue)</option>
                    <option value="Fatick">Fatick (Foundiougne, Sokone, Passy, Gossas)</option>
                    <option value="Diourbel">Diourbel (Touba, Mbacké, Bambey)</option>
                    <option value="Saint-Louis">Saint-Louis (Podor, Dagana, Vallée du Fleuve)</option>
                    <option value="Louga">Louga (Kébémer, Linguère, Vallée du Ferlo)</option>
                    <option value="Kaolack">Kaolack (Nioro du Rip, Guinguinéo)</option>
                    <option value="Autre région">Autre région (Kolda, Ziguinchor, Tambacounda)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Commune ou Localité précise
                  </label>
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Ex: Kayar, Somone, Touba Forage, Pout..."
                    className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Usage principal de l&apos;eau
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: 'agriculture', label: 'Maraîchage & Agriculture' },
                      { key: 'domestic', label: 'Résidentiel & Villa' },
                      { key: 'livestock', label: 'Élevage & Pastoralisme' },
                      { key: 'industrial', label: 'Chantier BTP & Industrie' },
                    ].map((item) => (
                      <button
                        type="button"
                        key={item.key}
                        onClick={() => setWaterUse(item.key as WaterUse)}
                        className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                          waterUse === item.key
                            ? 'border-teal-500 bg-teal-50/50 font-semibold text-slate-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Profondeur de forage estimée
                    </label>
                    <span className="font-mono font-bold text-teal-700 text-sm">{depthM} mètres</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="100"
                    step="5"
                    value={depthM}
                    onChange={(e) => setDepthM(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>15m (Nappe superficielle)</span>
                    <span>45m (Zone standard Niayes)</span>
                    <span>100m (Aquifère profond)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Diamètre du tubage PVC alimentaire
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setCasingDiameter('125')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                        casingDiameter === '125'
                          ? 'border-teal-500 bg-teal-50/50 font-semibold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="font-bold">Ø 125 mm (Standard)</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Idéal débits jusqu&apos;à 6 m³/h</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCasingDiameter('160')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                        casingDiameter === '160'
                          ? 'border-teal-500 bg-teal-50/50 font-semibold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="font-bold">Ø 160 mm (Grand débit)</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Idéal débits de 8 à 15 m³/h</div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Source d&apos;énergie du pompage
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setEnergySource('solar')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                        energySource === 'solar'
                          ? 'border-teal-500 bg-teal-50/50 font-semibold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-amber-700">
                        <Sun className="w-4 h-4" />
                        <span>Solaire 100% Autonome</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">Générateur photovoltaïque MPPT sans facture</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEnergySource('grid')}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                        energySource === 'grid'
                          ? 'border-teal-500 bg-teal-50/50 font-semibold text-slate-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="font-bold text-slate-900">Électrique Senelec / Groupe</div>
                      <div className="text-[11px] text-slate-500 mt-1">Pompe monophasée ou triphasée</div>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeTower}
                      onChange={(e) => setIncludeTower(e.target.checked)}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-slate-900">
                        Ajouter un château d&apos;eau métallique 6m + cuve 3 000 L
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        Permet une pression constante sans faire tourner la pompe en permanence
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeFiltration}
                      onChange={(e) => setIncludeFiltration(e.target.checked)}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-slate-900">
                        Ajouter un filtre à sédiments et stérilisateur UV
                      </div>
                      <div className="text-slate-500 text-[11px]">Garantit une eau 100% consommable sans bactéries</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {step === 4 && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-300">Estimation totale prévisionnelle</span>
                    <span className="text-xl sm:text-2xl font-bold font-mono text-teal-400 tabular-nums">
                      {estimatedTotal.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                    <div>
                      <div className="text-slate-400">Forage ({depthM}m) :</div>
                      <div className="font-mono font-medium">
                        {(drillingSubtotal + casingSubtotal).toLocaleString('fr-FR')} F
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Pompage :</div>
                      <div className="font-mono font-medium">{pumpCost.toLocaleString('fr-FR')} F</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Stockage :</div>
                      <div className="font-mono font-medium">{towerCost.toLocaleString('fr-FR')} F</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Traitement/Essais :</div>
                      <div className="font-mono font-medium">
                        {(filtrationCost + wellHeadAndTesting).toLocaleString('fr-FR')} F
                      </div>
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Votre Nom complet *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex: El Hadji Ndiaye"
                      className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Numéro de téléphone (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Adresse Email (Optionnelle)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@exemple.sn"
                      className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Détails ou contraintes de terrain
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Accès camion foreuse étroit, besoin urgent..."
                      className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-tight">
                  En soumettant ce formulaire, vous recevrez une proposition technique détaillée et un conseiller vous
                  contactera pour planifier la visite de site.
                </p>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Précédent</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {submitting ? 'Envoi en cours...' : 'Transmettre ma demande et fixer un rendez-vous'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {step < 4 && (
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Précédent</span>
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Continuer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
