/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId, useState } from 'react';
import {
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  UserPlus,
} from 'lucide-react';
import { supabase } from '../../services/supabase';
import { UserProfile } from '../../types';
import { IMAGES } from '../../assets/images';
import { ActionButton, H2AlertBanner, H2Input, ThemeSwitcher } from '../ui';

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

  const loginPasswordId = useId();
  const signupPasswordId = useId();
  const signupConfirmId = useId();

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
    <div className="h2-canvas h2-grid-backdrop min-h-dvh flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="h2-glass w-full max-w-md rounded-[var(--h2-radius-xl)] shadow-[var(--h2-shadow-glow)] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--h2-border-subtle)] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--h2-radius-md)] bg-white p-1 border border-[var(--h2-border-subtle)] flex items-center justify-center shrink-0">
              <img
                src={IMAGES.brandLogoMark}
                alt="Logo Adama Touré ERP"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-[var(--h2-text-primary)] text-sm truncate">
                Adama Touré <span className="text-[var(--h2-accent-primary)]">ERP</span>
              </div>
              <div className="text-[11px] text-[var(--h2-text-muted)] truncate">
                Accès Opérationnel Sécurisé
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeSwitcher variant="cycle" />
            <button
              type="button"
              onClick={onExitToPublic}
              className="h2-focus-ring inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-[var(--h2-radius-md)] text-xs font-semibold text-[var(--h2-text-secondary)] hover:text-[var(--h2-text-primary)] hover:bg-[var(--h2-surface-2)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Site</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center space-y-3 text-xs text-[var(--h2-text-secondary)]" role="status">
            <RefreshCw className="w-6 h-6 text-[var(--h2-accent-primary)] animate-spin mx-auto" aria-hidden="true" />
            <div>Vérification de votre session et de vos autorisations...</div>
          </div>
        ) : authenticatedEmail ? (
          <div className="space-y-4">
            <H2AlertBanner
              tone="warning"
              title={
                profile && !profile.isActive
                  ? 'Compte en attente d’activation par la Direction'
                  : 'Profil ERP introuvable ou accès non activé'
              }
              message={`Vous êtes connecté avec ${authenticatedEmail}, mais ce profil n'est pas encore activé. La Direction Générale doit vous attribuer un rôle et activer votre accès dans l'onglet Équipe & Accès.`}
            />

            {authError && (
              <H2AlertBanner tone="critical" title="Erreur d'authentification" message={authError} />
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <ActionButton
                type="button"
                variant="primary"
                onClick={onRefreshProfile}
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                className="flex-1"
              >
                Vérifier l&apos;activation
              </ActionButton>
              <ActionButton
                type="button"
                variant="secondary"
                onClick={onSignOut}
                icon={<LogOut className="w-3.5 h-3.5" />}
              >
                Se déconnecter
              </ActionButton>
            </div>
          </div>
        ) : (
          <div className="space-y-5 text-xs">
            {/* Mode Switch */}
            <div
              role="tablist"
              aria-label="Mode d'accès collaborateur"
              className="grid grid-cols-2 gap-1 p-1 bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'signin'}
                onClick={() => switchMode('signin')}
                className={`h2-focus-ring min-h-[38px] py-2 px-3 rounded-[calc(var(--h2-radius-md)-4px)] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authMode === 'signin'
                    ? 'bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)] border border-[var(--h2-border-subtle)]'
                    : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] border border-transparent'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`h2-focus-ring min-h-[38px] py-2 px-3 rounded-[calc(var(--h2-radius-md)-4px)] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authMode === 'signup'
                    ? 'bg-[var(--h2-surface-1)] text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)] border border-[var(--h2-border-subtle)]'
                    : 'text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] border border-transparent'
                }`}
              >
                Créer un compte
              </button>
            </div>

            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1">
                  <h1 className="font-display text-lg font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>Connexion Espace Pro</span>
                  </h1>
                  <p className="text-[var(--h2-text-secondary)] leading-relaxed">
                    Authentifiez-vous avec votre compte professionnel vérifié pour accéder aux chantiers, devis et finances.
                  </p>
                </div>

                {(formError || authError) && (
                  <H2AlertBanner
                    tone="critical"
                    title="Connexion impossible"
                    message={formError || authError || ''}
                  />
                )}

                <H2Input
                  label="Adresse email professionnelle"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@adamatoure-forage.sn"
                />

                <div className="space-y-1.5">
                  <label
                    htmlFor={loginPasswordId}
                    className="block text-xs font-semibold text-[var(--h2-text-secondary)]"
                  >
                    Mot de passe <span className="text-[var(--h2-status-critical)]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={loginPasswordId}
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="h2-focus-ring w-full min-h-[42px] pl-3.5 pr-11 py-2 rounded-[var(--h2-radius-md)] bg-[var(--h2-surface-1)] text-sm text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] hover:border-[var(--h2-border-strong)] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      className="h2-focus-ring absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[var(--h2-radius-sm)] text-[var(--h2-text-muted)] hover:text-[var(--h2-text-primary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <ActionButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={submitting}
                >
                  {submitting ? 'Connexion en cours...' : 'Accéder à l’ERP'}
                </ActionButton>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-3.5">
                <div className="space-y-1">
                  <h1 className="font-display text-lg font-bold text-[var(--h2-text-primary)] flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-[var(--h2-accent-primary)]" aria-hidden="true" />
                    <span>Inscription Collaborateur</span>
                  </h1>
                  <p className="text-[var(--h2-text-secondary)] leading-relaxed">
                    Créez votre accès personnel. Par sécurité, le compte reste bloqué jusqu&apos;à validation et attribution de rôle par la Direction Générale.
                  </p>
                </div>

                {(formError || authError) && (
                  <H2AlertBanner
                    tone="critical"
                    title="Vérification requise"
                    message={formError || authError || ''}
                  />
                )}

                {signupNotice && (
                  <H2AlertBanner
                    tone="nominal"
                    title="Demande enregistrée"
                    message={signupNotice}
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <H2Input
                    label="Nom complet"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex: Moussa Diouf"
                  />
                  <H2Input
                    label="Téléphone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221 77 000 00 00"
                    className="font-mono"
                  />
                </div>

                <H2Input
                  label="Email professionnel"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prenom.nom@adamatoure-forage.sn"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <H2Input
                    id={signupPasswordId}
                    label="Mot de passe (min. 8)"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                  <H2Input
                    id={signupConfirmId}
                    label="Confirmer"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>

                <ActionButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={submitting}
                >
                  {submitting ? 'Enregistrement...' : 'Créer ma demande d’accès'}
                </ActionButton>
              </form>
            )}

            <p className="text-[11px] text-[var(--h2-text-muted)] text-center leading-relaxed">
              Tout nouvel accès est soumis à validation et attribution de rôle par la Direction Générale.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
