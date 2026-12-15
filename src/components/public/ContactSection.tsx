/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CompanySettings, Lead } from '../../types';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageSquare, Building } from 'lucide-react';
import { leadCreateSchema } from '../../services/validation';

interface ContactSectionProps {
  settings: CompanySettings;
  onLeadCreated: (newLead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<void> | void;
}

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
    <section id="contact" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 mb-2">
            Disponibilité opérationnelle
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            Contactez nos équipes d&apos;ingénierie et de forage
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Une question technique, une étude d&apos;implantation ou un besoin de visite sur votre terrain ? Nous vous
            répondons sous 24h ouvrées.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
              <h3 className="text-lg font-bold text-slate-900">Coordonnées officielles de l&apos;entreprise</h3>

              <div className="space-y-4 text-xs sm:text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                      Téléphone direct
                    </div>
                    <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="font-semibold text-slate-900 hover:text-teal-600">
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                      WhatsApp technique
                    </div>
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-slate-900 hover:text-teal-600"
                    >
                      {settings.whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Email officiel</div>
                    <a href={`mailto:${settings.email}`} className="font-semibold text-slate-900 hover:text-teal-600">
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Base Dakar</div>
                    <div className="font-semibold text-slate-900">{settings.addressDakar}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Base Thiès</div>
                    <div className="font-semibold text-slate-900">{settings.addressThies}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                      Horaires d&apos;ouverture
                    </div>
                    <div className="font-semibold text-slate-900">Du Lundi au Samedi : 07h30 - 18h30</div>
                    <div className="text-slate-500 text-xs">Urgences chantiers : 24h/24</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 space-y-1">
                <div>
                  RCCM : <span className="font-mono text-slate-700">{settings.rccm}</span>
                </div>
                <div>
                  NINEA : <span className="font-mono text-slate-700">{settings.ninea}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200">
              {sentSuccess ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-14 h-14 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-900">Message bien transmis !</h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Votre message a été enregistré dans notre suivi client. Un responsable d&apos;équipe vous appellera
                    au <strong>{phone}</strong> dans la journée.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSentSuccess(false);
                      setMessage('');
                    }}
                    className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Écrivez-nous directement</h3>
                  <p className="text-slate-500 mb-4">
                    Remplissez les informations ci-dessous pour être rappelé par nos ingénieurs.
                  </p>

                  {errorMsg && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        Nom et Prénom *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Babacar Seck"
                        className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        Numéro de téléphone WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+221 77 000 00 00"
                        className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        Adresse email (facultatif)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="votre.email@domaine.sn"
                        className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        Région de votre terrain *
                      </label>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="Thiès">Thiès (Niayes, Pout, Mbour, Tivaouane)</option>
                        <option value="Dakar">Dakar &amp; Banlieue</option>
                        <option value="Fatick">Fatick &amp; Sine Saloum</option>
                        <option value="Diourbel">Diourbel &amp; Touba</option>
                        <option value="Saint-Louis">Saint-Louis &amp; Fleuve</option>
                        <option value="Louga">Louga &amp; Ferlo</option>
                        <option value="Autre">Autre région du Sénégal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Votre demande ou détails du projet *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Indiquez la superficie de votre terrain, la présence d'arbres, l'accès pour un camion foreuse ou vos questions spécifiques..."
                      className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Transmission en cours...' : 'Envoyer ma demande à Adama Touré Forage'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
