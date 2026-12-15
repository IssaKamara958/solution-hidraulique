/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Calculator,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageSquare,
  MoreHorizontal,
  Send,
  UserCheck,
} from 'lucide-react';
import { EnergyType, Lead, WaterUse } from '../../types';
import { leadCreateSchema } from '../../services/validation';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  H2Textarea,
} from '../ui';

export type WhatsAppContextType = 'partenariat' | 'renseignement' | 'devis' | 'autres';

export interface WhatsAppContactModalProps {
  isOpen: boolean;
  initialContext?: WhatsAppContextType;
  whatsappNumber: string;
  onClose: () => void;
  onLeadCreated: (newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
}

const CONTEXT_META: Record<
  WhatsAppContextType,
  {
    label: string;
    shortLabel: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  partenariat: {
    label: 'Partenariat',
    shortLabel: 'Partenariat',
    description: 'Fournisseurs, coopératives agricoles, bureaux d’études, BTP ou institutions.',
    icon: Briefcase,
  },
  renseignement: {
    label: 'Renseignement',
    shortLabel: 'Renseignement',
    description: 'Questions techniques sur le forage, pompage solaire, études ou zones couvertes.',
    icon: HelpCircle,
  },
  devis: {
    label: 'Demande de devis',
    shortLabel: 'Demande de devis',
    description: 'Chiffrage personnalisé selon région, profondeur, diamètre et énergie.',
    icon: Calculator,
  },
  autres: {
    label: 'Autres',
    shortLabel: 'Autres',
    description: 'Suivi de dossier, SAV, urgence chantier, recrutement ou autre demande.',
    icon: MoreHorizontal,
  },
};

const REGION_OPTIONS = [
  { value: 'Thiès', label: 'Thiès (Niayes, Pout, Kayar, Mbour)' },
  { value: 'Dakar', label: 'Dakar & Banlieue (Rufisque, Sangalkam)' },
  { value: 'Fatick', label: 'Fatick & Sine Saloum' },
  { value: 'Diourbel', label: 'Diourbel (Touba, Mbacké, Bambey)' },
  { value: 'Saint-Louis', label: 'Saint-Louis & Vallée du Fleuve' },
  { value: 'Louga', label: 'Louga & Ferlo' },
  { value: 'Kaolack', label: 'Kaolack & Nioro' },
  { value: 'Autre région', label: 'Autre région du Sénégal (Kolda, Ziguinchor, Tambacounda)' },
];

const WATER_USE_OPTIONS: Array<{ value: WaterUse; label: string }> = [
  { value: 'agriculture', label: 'Maraîchage & Agriculture' },
  { value: 'domestic', label: 'Résidentiel & Villa' },
  { value: 'livestock', label: 'Élevage & Pastoralisme' },
  { value: 'industrial', label: 'Chantier BTP & Industrie' },
  { value: 'community', label: 'Hydraulique villageoise / Communautaire' },
];

const PARTNER_CATEGORY_OPTIONS = [
  { value: "Fournisseur d'équipements hydrauliques / solaires", label: "Fournisseur d'équipements hydrauliques / solaires" },
  { value: 'Coopérative ou GIE agricole', label: 'Coopérative ou GIE agricole' },
  { value: "Bureau d'études hydrogéologiques", label: "Bureau d'études hydrogéologiques" },
  { value: 'Entreprise BTP / Génie Civil', label: 'Entreprise BTP / Génie Civil' },
  { value: 'ONG / Institution de développement', label: 'ONG / Institution de développement' },
  { value: 'Autre partenaire professionnel', label: 'Autre partenaire professionnel' },
];

const INQUIRY_TOPIC_OPTIONS = [
  { value: 'Forage rotary & tubage PVC alimentaire', label: 'Forage rotary & tubage PVC alimentaire' },
  { value: 'Pompage solaire autonome MPPT', label: 'Pompage solaire autonome MPPT' },
  { value: 'Étude hydrogéologique & sondage géophysique', label: 'Étude hydrogéologique & sondage géophysique' },
  { value: "Château d'eau métallique & stockage", label: "Château d'eau métallique & stockage" },
  { value: 'Maintenance, air-lift & réhabilitation', label: 'Maintenance, air-lift & réhabilitation' },
  { value: "Zones d'intervention et délais", label: "Zones d'intervention et délais" },
];

const ENERGY_OPTIONS: Array<{ value: EnergyType; label: string }> = [
  { value: 'solar', label: 'Pompage Solaire 100% Autonome (MPPT)' },
  { value: 'grid', label: 'Électrique Réseau Senelec' },
  { value: 'generator', label: 'Groupe électrogène' },
  { value: 'hybrid', label: 'Système Hybride (Solaire + Réseau/Groupe)' },
];

const URGENCY_OPTIONS = [
  { value: 'Standard (sous 24h ouvrées)', label: 'Standard (sous 24h ouvrées)' },
  { value: 'Prioritaire (intervention ou réponse sous 48h)', label: 'Prioritaire (sous 48h)' },
  { value: 'Urgence chantier / dépannage immédiat', label: 'Urgence chantier / dépannage immédiat' },
];

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export const WhatsAppContactModal: React.FC<WhatsAppContactModalProps> = ({
  isOpen,
  initialContext = 'renseignement',
  whatsappNumber,
  onClose,
  onLeadCreated,
}) => {
  const [context, setContext] = useState<WhatsAppContextType>(initialContext);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('Thiès');
  const [locality, setLocality] = useState('');

  // Contexte Partenariat
  const [organization, setOrganization] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [partnerCategory, setPartnerCategory] = useState(PARTNER_CATEGORY_OPTIONS[0].value);

  // Contexte Renseignement
  const [inquiryTopic, setInquiryTopic] = useState(INQUIRY_TOPIC_OPTIONS[0].value);

  // Contexte Devis & technique
  const [waterUse, setWaterUse] = useState<WaterUse>('agriculture');
  const [estimatedDepthM, setEstimatedDepthM] = useState<number>(40);
  const [casingDiameter, setCasingDiameter] = useState<'125' | '160'>('125');
  const [energySource, setEnergySource] = useState<EnergyType>('solar');
  const [requiresStorage, setRequiresStorage] = useState<boolean>(false);

  // Contexte Autres
  const [customSubject, setCustomSubject] = useState('');
  const [urgency, setUrgency] = useState(URGENCY_OPTIONS[0].value);

  // Détails obligatoires tous contextes
  const [details, setDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [preparedPayload, setPreparedPayload] = useState<{
    message: string;
    waUrl: string;
    contextLabel: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setContext(initialContext);
      setErrorMsg(null);
    }
  }, [isOpen, initialContext]);

  const formatDetailedMessage = (): string => {
    const contextLabel = CONTEXT_META[context].label.toUpperCase();
    const lines: string[] = [
      `Bonjour Issa KAMARA (Assistant d'Adama Touré),`,
      `Je vous contacte via le portail officiel Adama Touré Mini Forage & Solutions Hydrauliques.`,
      ``,
      `*CONTEXTE :* ${contextLabel}`,
      `*CONTACT COMPLET :*`,
      `- Nom & Prénom : ${fullName.trim()}`,
      `- Téléphone / WhatsApp : ${phone.trim()}`,
      `- Email : ${email.trim() || 'Non renseigné'}`,
      `- Région / Localité : ${region} — ${locality.trim()}`,
    ];

    if (context === 'partenariat') {
      lines.push(
        ``,
        `*DÉTAILS PARTENARIAT :*`,
        `- Organisation / Entreprise : ${organization.trim()}`,
        `- Fonction : ${jobTitle.trim()}`,
        `- Catégorie : ${partnerCategory}`,
        `- Proposition / Synergie : ${details.trim()}`
      );
    } else if (context === 'renseignement') {
      const waterLabel = WATER_USE_OPTIONS.find((o) => o.value === waterUse)?.label || waterUse;
      lines.push(
        ``,
        `*DÉTAILS DU RENSEIGNEMENT :*`,
        `- Thème : ${inquiryTopic}`,
        `- Usage envisagé : ${waterLabel}`,
        `- Question / Précisions : ${details.trim()}`
      );
    } else if (context === 'devis') {
      const waterLabel = WATER_USE_OPTIONS.find((o) => o.value === waterUse)?.label || waterUse;
      const energyLabel = ENERGY_OPTIONS.find((o) => o.value === energySource)?.label || energySource;
      lines.push(
        ``,
        `*CAHIER DES CHARGES (DEMANDE DE DEVIS) :*`,
        `- Usage de l'eau : ${waterLabel}`,
        `- Profondeur estimée : ${estimatedDepthM} mètres`,
        `- Tubage souhaité : Ø ${casingDiameter} mm`,
        `- Énergie de pompage : ${energyLabel}`,
        `- Château d'eau / Cuve de stockage : ${requiresStorage ? 'Oui' : 'Non'}`,
        `- Contraintes terrain & précisions : ${details.trim()}`
      );
    } else {
      lines.push(
        ``,
        `*DÉTAILS DE LA DEMANDE :*`,
        `- Objet précis : ${customSubject.trim()}`,
        `- Priorité : ${urgency}`,
        `- Message détaillé : ${details.trim()}`
      );
    }

    return lines.join('\n');
  };

  const handlePrepareWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Veuillez renseigner votre nom et prénom complets.');
      return;
    }
    if (phone.trim().length < 6) {
      setErrorMsg('Veuillez renseigner un numéro de téléphone WhatsApp valide.');
      return;
    }
    if (locality.trim().length < 2) {
      setErrorMsg('Veuillez préciser votre commune, quartier ou localité.');
      return;
    }

    if (context === 'partenariat') {
      if (organization.trim().length < 2) {
        setErrorMsg("Veuillez renseigner le nom de votre entreprise, organisation ou coopérative.");
        return;
      }
      if (jobTitle.trim().length < 2) {
        setErrorMsg('Veuillez indiquer votre fonction ou rôle au sein de votre organisation.');
        return;
      }
    }

    if (context === 'autres' && customSubject.trim().length < 3) {
      setErrorMsg("Veuillez préciser l'objet de votre demande.");
      return;
    }

    if (details.trim().length < 10) {
      setErrorMsg('Veuillez détailler votre demande (minimum 10 caractères) afin que Issa KAMARA puisse traiter votre dossier.');
      return;
    }

    const formattedMessage = formatDetailedMessage();
    const candidate = {
      fullName: context === 'partenariat' ? `${organization.trim()} (${fullName.trim()})` : fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      region,
      locality: locality.trim(),
      waterUse: context === 'partenariat' ? ('industrial' as const) : waterUse,
      estimatedDepthM: context === 'devis' ? Math.max(5, Math.min(500, Number(estimatedDepthM) || 40)) : 30,
      energySource: context === 'devis' ? energySource : ('solar' as const),
      requiresStorage: context === 'devis' ? requiresStorage : false,
      estimatedAmount: 0,
      source: 'website' as const,
      notes: `[WHATSAPP ISSA KAMARA | CONTEXTE: ${CONTEXT_META[context].label.toUpperCase()}]\n${formattedMessage}`,
    };

    const parsed = leadCreateSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Veuillez vérifier les informations saisies.');
      return;
    }

    try {
      setSubmitting(true);
      await onLeadCreated(candidate);
      setPreparedPayload({
        message: formattedMessage,
        waUrl: buildWhatsAppUrl(whatsappNumber, formattedMessage),
        contextLabel: CONTEXT_META[context].label,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer votre fiche de contact pour le moment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setPreparedPayload(null);
    setErrorMsg(null);
    setDetails('');
    setCustomSubject('');
  };

  return (
    <CommandModal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Contact WhatsApp — Assistant d'Adama Touré"
      description={`Transmission directe à Issa KAMARA (${whatsappNumber}) avec fiche contextuelle complète`}
    >
      {preparedPayload ? (
        <div className="space-y-5 py-2">
          <div className="flex items-start gap-3 p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-status-nominal-bg)] border border-[var(--h2-status-nominal-border)]">
            <CheckCircle2 className="w-5 h-5 text-[var(--h2-status-nominal)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs space-y-1">
              <div className="font-bold text-[var(--h2-text-primary)]">
                Fiche « {preparedPayload.contextLabel} » enregistrée et prête pour Issa KAMARA
              </div>
              <p className="text-[var(--h2-text-secondary)] leading-relaxed">
                Votre demande complète a été consignée dans notre suivi client et le message WhatsApp structuré est prêt à être envoyé sur le numéro officiel de l&apos;assistant d&apos;Adama Touré ({whatsappNumber}).
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--h2-text-secondary)]">
              Aperçu du message structuré transmis à Issa KAMARA
            </div>
            <pre className="p-4 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] text-xs text-[var(--h2-text-primary)] whitespace-pre-wrap font-sans leading-relaxed max-h-60 overflow-y-auto">
              {preparedPayload.message}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={handleReset} className="w-full sm:w-auto">
              Modifier / Nouveau message
            </ActionButton>

            <a
              href={preparedPayload.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h2-focus-ring w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-[var(--h2-status-nominal)] hover:opacity-90 text-white rounded-[var(--h2-radius-md)] text-xs font-semibold shadow-sm transition-opacity cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Envoyer sur WhatsApp à Issa KAMARA</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handlePrepareWhatsApp} noValidate className="space-y-5">
          {/* Assistant Header Strip */}
          <div className="p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <div className="font-bold text-[var(--h2-text-primary)]">
                  Issa KAMARA — Assistant d&apos;Adama Touré
                </div>
                <div className="text-[11px] text-[var(--h2-text-muted)]">
                  Chaque contact WhatsApp doit être entièrement renseigné selon son contexte.
                </div>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-[var(--h2-accent-primary)] shrink-0">
              {whatsappNumber}
            </span>
          </div>

          {/* Context Selection */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[var(--h2-text-secondary)]">
              Contexte du contact WhatsApp <span className="text-[var(--h2-status-critical)]">*</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Contexte du contact WhatsApp"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              {(Object.keys(CONTEXT_META) as WhatsAppContextType[]).map((key) => {
                const meta = CONTEXT_META[key];
                const Icon = meta.icon;
                const selected = context === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setContext(key);
                      setErrorMsg(null);
                    }}
                    className={`h2-focus-ring flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-[var(--h2-radius-md)] border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[var(--h2-accent-soft)] border-[var(--h2-accent-primary)] text-[var(--h2-text-primary)]'
                        : 'bg-[var(--h2-surface-2)] border-[var(--h2-border-subtle)] text-[var(--h2-text-secondary)] hover:border-[var(--h2-border-strong)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span className="truncate">{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--h2-text-muted)]">{CONTEXT_META[context].description}</p>
          </div>

          {errorMsg && <H2AlertBanner tone="critical" title="Informations requises" message={errorMsg} />}

          {/* Common Identity Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <H2Input
              label="Nom et Prénom complets"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex: Moussa Ndiaye"
            />
            <H2Input
              label="Votre numéro WhatsApp / Téléphone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+221 77 000 00 00"
              className="font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <H2Input
              label="Adresse email (facultatif)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.sn"
            />
            <H2Select
              label="Région"
              required
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              options={REGION_OPTIONS}
            />
            <H2Input
              label="Commune / Localité précise"
              type="text"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Ex: Pout, Rufisque, Saly..."
            />
          </div>

          {/* Context-specific structured fields */}
          {context === 'partenariat' && (
            <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <H2Input
                  label="Entreprise / Coopérative / Organisation"
                  type="text"
                  required
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Ex: GIE Niayes Maraîchage"
                />
                <H2Input
                  label="Votre fonction"
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Ex: Gérant, Responsable achats..."
                />
              </div>
              <H2Select
                label="Type de partenariat proposé"
                required
                value={partnerCategory}
                onChange={(e) => setPartnerCategory(e.target.value)}
                options={PARTNER_CATEGORY_OPTIONS}
              />
            </div>
          )}

          {context === 'renseignement' && (
            <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <H2Select
                label="Thème du renseignement"
                required
                value={inquiryTopic}
                onChange={(e) => setInquiryTopic(e.target.value)}
                options={INQUIRY_TOPIC_OPTIONS}
              />
              <H2Select
                label="Usage envisagé"
                required
                value={waterUse}
                onChange={(e) => setWaterUse(e.target.value as WaterUse)}
                options={WATER_USE_OPTIONS}
              />
            </div>
          )}

          {context === 'devis' && (
            <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <H2Select
                  label="Usage de l'eau"
                  required
                  value={waterUse}
                  onChange={(e) => setWaterUse(e.target.value as WaterUse)}
                  options={WATER_USE_OPTIONS}
                />
                <H2Input
                  label="Profondeur estimée (m)"
                  type="number"
                  min={10}
                  max={300}
                  required
                  value={estimatedDepthM}
                  onChange={(e) => setEstimatedDepthM(Number(e.target.value))}
                  className="font-mono"
                />
                <H2Select
                  label="Diamètre tubage souhaité"
                  required
                  value={casingDiameter}
                  onChange={(e) => setCasingDiameter(e.target.value as '125' | '160')}
                  options={[
                    { value: '125', label: 'Ø 125 mm (Standard)' },
                    { value: '160', label: 'Ø 160 mm (Grand débit)' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                <H2Select
                  label="Énergie de pompage"
                  required
                  value={energySource}
                  onChange={(e) => setEnergySource(e.target.value as EnergyType)}
                  options={ENERGY_OPTIONS}
                />
                <label className="flex items-center gap-2.5 min-h-[42px] px-3 rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] bg-[var(--h2-surface-1)] text-xs text-[var(--h2-text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requiresStorage}
                    onChange={(e) => setRequiresStorage(e.target.checked)}
                    className="w-4 h-4 accent-[var(--h2-accent-primary)] rounded"
                  />
                  <span>Inclure château d&apos;eau / cuve de stockage</span>
                </label>
              </div>
            </div>
          )}

          {context === 'autres' && (
            <div className="p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <H2Input
                label="Objet précis de votre demande"
                type="text"
                required
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Ex: Suivi dossier devis, intervention SAV..."
              />
              <H2Select
                label="Niveau de priorité"
                required
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                options={URGENCY_OPTIONS}
              />
            </div>
          )}

          <H2Textarea
            label={
              context === 'partenariat'
                ? 'Proposition détaillée de partenariat et documents disponibles (NINEA, catalogue, agrément)'
                : context === 'devis'
                  ? 'Contraintes de terrain, accès camion foreuse et besoins précis'
                  : 'Détails complets de votre demande'
            }
            required
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Renseignez tous les éléments utiles pour que l'assistant d'Adama Touré puisse vous répondre immédiatement..."
          />

          <div className="flex items-center justify-end gap-3 pt-1">
            <ActionButton type="button" variant="ghost" size="sm" onClick={onClose}>
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              variant="primary"
              size="md"
              loading={submitting}
              icon={<Send className="w-3.5 h-3.5" />}
            >
              {submitting ? 'Préparation...' : 'Valider et préparer le message WhatsApp'}
            </ActionButton>
          </div>
        </form>
      )}
    </CommandModal>
  );
};
