/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CompanySettings, Lead } from '../../types';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageSquare, Building } from 'lucide-react';
import { leadCreateSchema } from '../../services/validation';
import { ActionButton, H2AlertBanner, H2Input, H2Select, H2Textarea } from '../ui';

interface ContactSectionProps {
  settings: CompanySettings;
  onLeadCreated: (newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
}

const CONTACT_REGION_OPTIONS = [
  { value: 'Thiès', label: 'Thiès (Niayes, Pout, Mbour, Tivaouane)' },
  { value: 'Dakar', label: 'Dakar & Banlieue' },
  { value: 'Fatick', label: 'Fatick & Sine Saloum' },
  { value: 'Diourbel', label: 'Diourbel & Touba' },
  { value: 'Saint-Louis', label: 'Saint-Louis & Fleuve' },
  { value: 'Louga', label: 'Louga & Ferlo' },
  { value: 'Autre', label: 'Autre région du Sénégal' },
];

export const ContactSection: React.FC<ContactSectionProps> = ({ settings, onLeadCreated }) => {
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [region, setRegion] = useState<string>('Thiès');
  const [message, setMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!message.trim()) {
      setErrorMsg('Veuillez décrire brièvement votre besoin ou les détails de votre terrain.');
      return;
    }

    const candidate = {
      fullName: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      region,
      locality: region,
      waterUse: 'domestic' as const,
      estimatedDepthM: 30,
      energySource: 'solar' as const,
      requiresStorage: false,
      notes: message.trim(),
      estimatedAmount: 0,
      source: 'website' as const,
    };

    const parsed = leadCreateSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Veuillez vérifier les informations saisies.');
      return;
    }

    try {
      setSubmitting(true);
      await onLeadCreated(candidate);
      setSentSuccess(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Erreur lors de l'envoi de votre message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-16 lg:py-24 bg-[var(--h2-surface-1)] border-b border-[var(--h2-border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--h2-accent-primary)] mb-2">
            Disponibilité opérationnelle
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--h2-text-primary)] tracking-tight text-balance">
            Contactez nos équipes d&apos;ingénierie et de forage
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--h2-text-secondary)] leading-relaxed">
            Une question technique, une étude d&apos;implantation ou un besoin de visite sur votre terrain ? Nous vous
            répondons sous 24h ouvrées.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-[var(--h2-radius-xl)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] space-y-5">
              <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)]">
                Coordonnées officielles de l&apos;entreprise
              </h3>

              <div className="space-y-4 text-xs sm:text-sm text-[var(--h2-text-secondary)]">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-semibold uppercase tracking-wider">
                      Téléphone direct
                    </div>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="h2-focus-ring rounded-sm font-mono font-semibold text-[var(--h2-text-primary)] hover:text-[var(--h2-accent-primary)] transition-colors"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-semibold uppercase tracking-wider">
                      WhatsApp technique
                    </div>
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h2-focus-ring rounded-sm font-mono font-semibold text-[var(--h2-text-primary)] hover:text-[var(--h2-accent-primary)] transition-colors"
                    >
                      {settings.whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-semibold uppercase tracking-wider">
                      Email officiel
                    </div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="h2-focus-ring rounded-sm font-semibold text-[var(--h2-text-primary)] hover:text-[var(--h2-accent-primary)] transition-colors break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                    <Building className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-semibold uppercase tracking-wider">
                      Base Dakar
                    </div>
                    <div className="font-semibold text-[var(--h2-text-primary)]">{settings.addressDakar}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-semibold uppercase tracking-wider">
                      Base Thiès
                    </div>
                    <div className="font-semibold text-[var(--h2-text-primary)]">{settings.addressThies}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[var(--h2-radius-md)] bg-[var(--h2-accent-soft)] text-[var(--h2-accent-primary)] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--h2-text-muted)] font-semibold uppercase tracking-wider">
                      Horaires d&apos;ouverture
                    </div>
                    <div className="font-semibold text-[var(--h2-text-primary)]">
                      Du Lundi au Samedi : 07h30 - 18h30
                    </div>
                    <div className="text-[var(--h2-text-muted)] text-xs">Urgences chantiers : 24h/24</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--h2-border-subtle)] text-[11px] text-[var(--h2-text-muted)] space-y-1">
                <div>
                  RCCM : <span className="font-mono text-[var(--h2-text-secondary)]">{settings.rccm}</span>
                </div>
                <div>
                  NINEA : <span className="font-mono text-[var(--h2-text-secondary)]">{settings.ninea}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-8 rounded-[var(--h2-radius-xl)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
              {sentSuccess ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-14 h-14 bg-[var(--h2-status-nominal-bg)] text-[var(--h2-status-nominal)] border border-[var(--h2-status-nominal-border)] rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--h2-text-primary)]">
                    Message bien transmis !
                  </h3>
                  <p className="text-sm text-[var(--h2-text-secondary)] max-w-md mx-auto">
                    Votre message a été enregistré dans notre suivi client. Un responsable d&apos;équipe vous appellera
                    au <strong className="font-mono text-[var(--h2-text-primary)]">{phone}</strong> dans la journée.
                  </p>
                  <ActionButton
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setSentSuccess(false);
                      setMessage('');
                    }}
                  >
                    Envoyer un autre message
                  </ActionButton>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--h2-text-primary)] mb-1">
                      Écrivez-nous directement
                    </h3>
                    <p className="text-xs text-[var(--h2-text-muted)]">
                      Remplissez les informations ci-dessous pour être rappelé par nos ingénieurs.
                    </p>
                  </div>

                  {errorMsg && (
                    <H2AlertBanner tone="critical" title="Validation requise" message={errorMsg} />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <H2Input
                      label="Nom et Prénom"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Babacar Seck"
                    />

                    <H2Input
                      label="Numéro de téléphone WhatsApp"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <H2Input
                      label="Adresse email (facultatif)"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre.email@domaine.sn"
                    />

                    <H2Select
                      label="Région de votre terrain"
                      required
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      options={CONTACT_REGION_OPTIONS}
                    />
                  </div>

                  <H2Textarea
                    label="Votre demande ou détails du projet"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Indiquez la superficie de votre terrain, la présence d'arbres, l'accès pour un camion foreuse ou vos questions spécifiques..."
                  />

                  <ActionButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={submitting}
                    icon={<Send className="w-3.5 h-3.5" />}
                  >
                    {submitting ? 'Transmission en cours...' : 'Envoyer ma demande à Adama Touré Forage'}
                  </ActionButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
