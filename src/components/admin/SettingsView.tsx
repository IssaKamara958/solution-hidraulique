/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CompanySettings } from '../../types';
import { Settings, Save, CheckCircle2, Database, RefreshCw } from 'lucide-react';
import { isSupabaseConfigured, checkSupabaseConnection } from '../../services/supabase';
import { addAuditLog } from '../../services/store';

interface SettingsViewProps {
  settings: CompanySettings;
  onUpdateSettings: (newSettings: CompanySettings) => void;
  currentRole: string;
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
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseStatusMsg, setSupabaseStatusMsg] = useState<string | null>(null);

  const handleChange = (field: keyof CompanySettings, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    addAuditLog(
      currentRole as any,
      'direction@adamatoure-forage.sn',
      'COMPANY_SETTINGS_UPDATED',
      'CompanySettings',
      'global',
      `Mise à jour des coordonnées et paramètres d'entreprise (${formData.companyName}).`
    );
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Configuration & Paramètres de l'Entreprise
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Personnalisation des coordonnées officielles, des bases opérationnelles et du raccordement base de données.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 text-xs text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>Paramètres enregistrés avec succès !</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        
        {/* Identité Légale */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            Identité Commerciale & Direction
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Raison Sociale / Nom Commercial *
              </label>
              <input
                type="text"
                required
                value={formData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Nom du Dirigeant & Fondateur *
              </label>
              <input
                type="text"
                required
                value={formData.directorName}
                onChange={(e) => handleChange('directorName', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Slogan / Accroche Métier
            </label>
            <input
              type="text"
              value={formData.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Numéro RCCM (Registre du Commerce)
              </label>
              <input
                type="text"
                value={formData.rccm}
                onChange={(e) => handleChange('rccm', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Numéro NINEA Fiscal
              </label>
              <input
                type="text"
                value={formData.ninea}
                onChange={(e) => handleChange('ninea', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Coordonnées & Bases Opérationnelles */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            Coordonnées Directes & Adresses au Sénégal
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Téléphone Appel Direct *
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Numéro WhatsApp Technique *
              </label>
              <input
                type="text"
                required
                value={formData.whatsapp}
                onChange={(e) => handleChange('whatsapp', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Email Officiel *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Base Opérationnelle Dakar
              </label>
              <input
                type="text"
                value={formData.addressDakar}
                onChange={(e) => handleChange('addressDakar', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Base Opérationnelle Thiès
              </label>
              <input
                type="text"
                value={formData.addressThies}
                onChange={(e) => handleChange('addressThies', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        {/* Facturation & Fiscalité */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            Paramètres de Devis & Fiscalité
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Devise Monétaire
              </label>
              <input
                type="text"
                disabled
                value={formData.currency}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Taux de TVA Standard (%)
              </label>
              <input
                type="number"
                value={formData.vatRatePercent}
                onChange={(e) => handleChange('vatRatePercent', Number(e.target.value))}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Bannière d'alerte publique
              </label>
              <input
                type="text"
                value={formData.bannerNotice}
                onChange={(e) => handleChange('bannerNotice', e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        {/* Statut Supabase PostgreSQL */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-teal-600" />
              <span>Base de Données & Supabase</span>
            </h2>

            <button
              type="button"
              onClick={handleCheckConnection}
              disabled={testingSupabase}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingSupabase ? 'animate-spin' : ''}`} />
              <span>Tester la connexion</span>
            </button>
          </div>

          <p className="text-xs text-slate-600">
            L'architecture de l'application prend en charge le raccordement direct avec une instance Supabase Cloud via les clés <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code>. En l'absence de clés distantes, l'application fonctionne de manière autonome et persistante.
          </p>

          {supabaseStatusMsg && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
              {supabaseStatusMsg}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer les Paramètres d'Entreprise</span>
          </button>
        </div>

      </form>

    </div>
  );
};
