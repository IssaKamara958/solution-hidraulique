/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  ShieldAlert,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';
import { supabase } from '../../services/supabase';
import { UserProfile } from '../../types';
import { IMAGES } from '../../assets/images';

interface AdminAuthGateProps {
  loading: boolean;
  authenticatedEmail: string | null;
  profile: UserProfile | null;
  authError: string | null;
  onRefreshProfile: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onExitToPublic: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  loading,
  authenticatedEmail,
  profile,
  authError,
  onRefreshProfile,
  onSignOut,
  onExitToPublic,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [signupNotice, setSignupNotice] = useState<string | null>(null);

  const switchMode = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setFormError(null);
    setSignupNotice(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setFormError("La connexion Supabase n'est pas configurée dans cet environnement.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setSignupNotice(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setFormError('Identifiants invalides ou compte non confirmé.');
    }
    setSubmitting(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setFormError("La connexion Supabase n'est pas configurée dans cet environnement.");
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setFormError('Veuillez renseigner votre nom complet (minimum 2 caractères).');
      return;
    }
    if (password.length < 8) {
      setFormError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Les mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setSignupNotice(null);

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
          phone: phone.trim(),
        },
      },
    });

    if (error) {
      setFormError(error.message || 'Impossible de créer le compte collaborateur.');
      setSubmitting(false);
      return;
    }

    if (!data.session) {
      setSignupNotice(
        "Demande d'accès enregistrée. Vérifiez votre boîte email si une confirmation est requise, puis informez la Direction Générale pour activer votre profil et vous attribuer votre rôle."
      );
      setPassword('');
      setConfirmPassword('');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-dvh bg-slate-900 flex flex-col justify-center items-center p-4 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={IMAGES.brandLogoMark}
              alt="Logo Adama Touré ERP"
              referrerPolicy="no-referrer"
              className="w-10 h-10 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-sm truncate">
                Adama Touré <span className="text-teal-600">ERP</span>
              </div>
              <div className="text-[11px] text-slate-500">Accès Opérationnel Sécurisé</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToPublic}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Site</span>
          </button>
        </div>

        {loading ? (
          <div className="py-10 text-center space-y-3 text-xs text-slate-600">
            <RefreshCw className="w-6 h-6 text-teal-600 animate-spin mx-auto" />
            <div>Vérification de votre session et de vos autorisations...</div>
          </div>
        ) : authenticatedEmail ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {profile && !profile.isActive
                    ? 'Compte en attente d’activation par la Direction'
                    : 'Profil ERP introuvable ou accès non activé'}
                </span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                Vous êtes connecté avec <strong>{authenticatedEmail}</strong>, mais ce profil n&apos;est pas encore activé. La Direction Générale doit vous attribuer un rôle et activer votre accès dans l&apos;onglet <strong>Équipe &amp; Accès</strong>.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {authError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onRefreshProfile}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Vérifier l&apos;activation</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Se déconnecter</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 text-xs">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authMode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authMode === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Créer un compte
              </button>
            </div>

            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1">
                  <h1 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-teal-600" />
                    <span>Connexion Espace Pro</span>
                  </h1>
                  <p className="text-slate-500">
                    Authentifiez-vous avec votre compte professionnel vérifié pour accéder aux chantiers, devis et finances.
                  </p>
                </div>

                {(formError || authError) && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">
                    {formError || authError}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Adresse email professionnelle
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@adamatoure-forage.sn"
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full p-2.5 pr-10 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {submitting ? 'Connexion en cours...' : 'Accéder à l’ERP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-3.5">
                <div className="space-y-1">
                  <h1 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-teal-600" />
                    <span>Inscription Collaborateur</span>
                  </h1>
                  <p className="text-slate-500">
                    Créez votre accès personnel. Par sécurité, le compte reste bloqué jusqu&apos;à validation et attribution de rôle par la Direction Générale.
                  </p>
                </div>

                {(formError || authError) && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">
                    {formError || authError}
                  </div>
                )}

                {signupNotice && (
                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{signupNotice}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex: Moussa Diouf"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email professionnel *
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@adamatoure-forage.sn"
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Mot de passe (min. 8) *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Confirmer *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {submitting ? 'Enregistrement...' : 'Créer ma demande d’accès'}
                </button>
              </form>
            )}

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Tout nouvel accès est soumis à validation et attribution de rôle par la Direction Générale.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
