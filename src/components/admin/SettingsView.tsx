/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CompanySettings, UserRole } from '../../types';
import { Save, Database, RefreshCw, Download, Palette } from 'lucide-react';
import { checkSupabaseConnection } from '../../services/supabase';
import { companySettingsSchema } from '../../services/validation';
import { hasPermission } from '../../services/permissions';
import { IMAGES } from '../../assets/images';
import { ActionButton, H2AlertBanner, H2Input, ThemeSwitcher } from '../ui';

interface SettingsViewProps {
  settings: CompanySettings;
  onUpdateSettings: (newSettings: CompanySettings) => Promise<void> | void;
  currentRole: UserRole;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  currentRole,
}) => {
  const [formData, setFormData] = useState<CompanySettings>(settings);
  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const canWriteSettings = hasPermission(currentRole, 'settings:write');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseStatusMsg, setSupabaseStatusMsg] = useState<string | null>(null);

  const handleChange = (field: keyof CompanySettings, value: string | number) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteSettings) return;
    setErrorMsg(null);

    const parsed = companySettingsSchema.safeParse({
      companyName: formData.companyName,
      directorName: formData.directorName,
      tagline: formData.tagline,
      rccm: formData.rccm,
      ninea: formData.ninea,
      phone: formData.phone,
      whatsapp: formData.whatsapp,
      email: formData.email,
      addressDakar: formData.addressDakar,
      addressThies: formData.addressThies,
      vatRatePercent: Number(formData.vatRatePercent),
      bannerNotice: formData.bannerNotice,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Veuillez vérifier les paramètres saisis.');
      return;
    }

    try {
      setSaving(true);
      await onUpdateSettings({ ...formData, ...parsed.data });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleCheckConnection = async () => {
    setTestingSupabase(true);
    const res = await checkSupabaseConnection();
    setSupabaseStatusMsg(res.message);
    setTestingSupabase(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Configuration &amp; Paramètres de l&apos;Entreprise
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Personnalisation des coordonnées officielles, des bases opérationnelles et du raccordement base de données.
          </p>
        </div>
      </div>

      {savedSuccess && (
        <H2AlertBanner
          tone="nominal"
          title="Paramètres enregistrés"
          message="La configuration officielle de l'entreprise a été sauvegardée et synchronisée."
          onDismiss={() => setSavedSuccess(false)}
        />
      )}

      {errorMsg && (
        <H2AlertBanner
          tone="critical"
          title="Erreur d'enregistrement"
          message={errorMsg}
          onDismiss={() => setErrorMsg(null)}
        />
      )}

      {/* Apparence & Thème Interface (HYDROGEN 2037) */}
      <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
            <span>Apparence &amp; Thème Interface (HYDROGEN 2037)</span>
          </h2>
          <p className="text-xs text-[var(--h2-text-muted)]">
            Basculez entre NEURAL DARK, CRYSTAL LIGHT ou le réglage automatique du système sur cet appareil.
          </p>
        </div>
        <ThemeSwitcher />
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Identité Légale */}
        <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] border-b border-[var(--h2-border-subtle)] pb-2.5">
            Identité Commerciale &amp; Direction
          </h2>

          {/* Brand Logo Preview & Export */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)]">
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-20 h-20 rounded-[var(--h2-radius-md)] bg-white border border-[var(--h2-border-subtle)] p-2 flex items-center justify-center shadow-xs">
                <img
                  src={IMAGES.brandLogoFull}
                  alt={`Logo complet ${formData.companyName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="w-16 h-16 rounded-[var(--h2-radius-md)] bg-white border border-[var(--h2-border-subtle)] p-1.5 flex items-center justify-center shadow-xs">
                <img
                  src={IMAGES.brandLogoMark}
                  alt={`Emblème ${formData.companyName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <div className="font-bold text-[var(--h2-text-primary)] text-xs">
                  Logo officiel &amp; icône d&apos;application
                </div>
                <p className="text-[11px] text-[var(--h2-text-secondary)] mt-0.5">
                  Utilisé dans l&apos;en-tête, le pied de page, l&apos;espace ERP, les devis imprimables et les icônes installables (favicon / PWA).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={IMAGES.brandLogoFull}
                  download="logo-adama-toure-forage.png"
                  className="h2-focus-ring inline-flex items-center gap-1.5 px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-1)] hover:border-[var(--h2-border-strong)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-primary)] text-[11px] font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                  <span>Logo complet (PNG)</span>
                </a>
                <a
                  href={IMAGES.brandLogoMark}
                  download="embleme-adama-toure-forage.png"
                  className="h2-focus-ring inline-flex items-center gap-1.5 px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-1)] hover:border-[var(--h2-border-strong)] border border-[var(--h2-border-subtle)] text-[var(--h2-text-primary)] text-[11px] font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                  <span>Emblème (PNG)</span>
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <H2Input
              label="Raison Sociale / Nom Commercial"
              type="text"
              required
              disabled={!canWriteSettings}
              value={formData.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
            />
            <H2Input
              label="Nom du Dirigeant & Fondateur"
              type="text"
              required
              disabled={!canWriteSettings}
              value={formData.directorName}
              onChange={(e) => handleChange('directorName', e.target.value)}
            />
          </div>

          <H2Input
            label="Slogan / Accroche Métier"
            type="text"
            disabled={!canWriteSettings}
            value={formData.tagline}
            onChange={(e) => handleChange('tagline', e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <H2Input
              label="Numéro RCCM (Registre du Commerce)"
              type="text"
              disabled={!canWriteSettings}
              value={formData.rccm}
              onChange={(e) => handleChange('rccm', e.target.value)}
              className="font-mono"
            />
            <H2Input
              label="Numéro NINEA Fiscal"
              type="text"
              disabled={!canWriteSettings}
              value={formData.ninea}
              onChange={(e) => handleChange('ninea', e.target.value)}
              className="font-mono"
            />
          </div>
        </div>

        {/* Coordonnées & Bases Opérationnelles */}
        <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] border-b border-[var(--h2-border-subtle)] pb-2.5">
            Coordonnées Directes &amp; Adresses au Sénégal
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <H2Input
              label="Téléphone Appel Direct"
              type="text"
              required
              disabled={!canWriteSettings}
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="font-mono"
            />
            <H2Input
              label="Numéro WhatsApp Assistant"
              type="text"
              required
              disabled={!canWriteSettings}
              value={formData.whatsapp}
              onChange={(e) => handleChange('whatsapp', e.target.value)}
              className="font-mono"
            />
            <H2Input
              label="Email Officiel"
              type="email"
              required
              disabled={!canWriteSettings}
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <H2Input
              label="Base Opérationnelle Dakar"
              type="text"
              disabled={!canWriteSettings}
              value={formData.addressDakar}
              onChange={(e) => handleChange('addressDakar', e.target.value)}
            />
            <H2Input
              label="Base Opérationnelle Thiès"
              type="text"
              disabled={!canWriteSettings}
              value={formData.addressThies}
              onChange={(e) => handleChange('addressThies', e.target.value)}
            />
          </div>
        </div>

        {/* Facturation & Fiscalité */}
        <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] border-b border-[var(--h2-border-subtle)] pb-2.5">
            Paramètres de Devis &amp; Fiscalité
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <H2Input
              label="Devise Monétaire"
              type="text"
              disabled
              value={formData.currency}
              className="font-mono"
            />
            <H2Input
              label="Taux de TVA Standard (%)"
              type="number"
              min={0}
              max={100}
              disabled={!canWriteSettings}
              value={formData.vatRatePercent}
              onChange={(e) => handleChange('vatRatePercent', Number(e.target.value))}
              className="font-mono"
            />
            <H2Input
              label="Bannière d'alerte publique"
              type="text"
              disabled={!canWriteSettings}
              value={formData.bannerNotice}
              onChange={(e) => handleChange('bannerNotice', e.target.value)}
            />
          </div>
        </div>

        {/* Statut Supabase PostgreSQL */}
        <div className="h2-surface p-6 rounded-[var(--h2-radius-xl)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
              <Database className="w-5 h-5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              <span>Base de Données &amp; Supabase</span>
            </h2>

            <ActionButton
              type="button"
              variant="secondary"
              size="sm"
              loading={testingSupabase}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={handleCheckConnection}
            >
              Tester la connexion
            </ActionButton>
          </div>

          <p className="text-xs text-[var(--h2-text-secondary)]">
            L&apos;application est raccordée à PostgreSQL, Auth et Storage via les variables d&apos;environnement configurées côté déploiement.
          </p>

          {supabaseStatusMsg && (
            <div className="p-3 bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] text-xs font-mono text-[var(--h2-text-primary)]">
              {supabaseStatusMsg}
            </div>
          )}
        </div>

        {/* Submit */}
        {canWriteSettings && (
          <div className="flex justify-end pt-2">
            <ActionButton
              type="submit"
              variant="primary"
              size="lg"
              loading={saving}
              icon={<Save className="w-4 h-4" />}
            >
              Enregistrer les Paramètres d&apos;Entreprise
            </ActionButton>
          </div>
        )}
      </form>
    </div>
  );
};
