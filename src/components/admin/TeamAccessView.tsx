/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Partner, UserProfile, UserRole } from '../../types';
import { ROLE_LABELS, hasPermission } from '../../services/permissions';
import { Search, ShieldCheck, UserCog, Users, CheckCircle2, Clock } from 'lucide-react';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  KpiCard,
  StatusBadge,
} from '../ui';

interface TeamAccessViewProps {
  profiles: UserProfile[];
  partners: Partner[];
  currentProfile: UserProfile;
  onUpdateProfileAccess: (
    profileId: string,
    updates: {
      role: UserRole;
      isActive: boolean;
      title?: string;
      department?: string;
      partnerId?: string | null;
    }
  ) => Promise<void>;
}

const ALL_ROLES = Object.keys(ROLE_LABELS) as UserRole[];

export const TeamAccessView: React.FC<TeamAccessViewProps> = ({
  profiles,
  partners,
  currentProfile,
  onUpdateProfileAccess,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);

  const [editRole, setEditRole] = useState<UserRole>('sales');
  const [editIsActive, setEditIsActive] = useState<boolean>(false);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editDepartment, setEditDepartment] = useState<string>('');
  const [editPartnerId, setEditPartnerId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const canManageTeam = hasPermission(currentProfile.role, 'team:manage');

  const activeCount = profiles.filter((p) => p.isActive).length;
  const pendingCount = profiles.filter((p) => !p.isActive).length;
  const distinctRolesCount = new Set(profiles.map((p) => p.role)).size;

  const filteredProfiles = profiles.filter((p) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.title || '').toLowerCase().includes(q) ||
      (ROLE_LABELS[p.role] || p.role).toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && p.isActive) ||
      (statusFilter === 'pending' && !p.isActive);
    return matchesSearch && matchesStatus;
  });

  const openEditor = (p: UserProfile) => {
    setFormError(null);
    setEditingProfile(p);
    setEditRole(p.role);
    setEditIsActive(p.isActive);
    setEditTitle(p.title || '');
    setEditDepartment(p.department || '');
    setEditPartnerId(p.partnerId || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile || !canManageTeam) return;

    const isSelf = editingProfile.id === currentProfile.id;
    if (isSelf && !editIsActive) {
      setFormError('Vous ne pouvez pas désactiver votre propre compte administrateur.');
      return;
    }
    if (isSelf && editRole !== 'director' && editRole !== 'super_admin') {
      setFormError('Par sécurité, vous ne pouvez pas rétrograder votre propre rôle de Direction.');
      return;
    }
    if (editRole === 'partner' && partners.length > 0 && !editPartnerId) {
      setFormError('Sélectionnez la structure partenaire associée à ce compte externe.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      await onUpdateProfileAccess(editingProfile.id, {
        role: editRole,
        isActive: editIsActive,
        title: editTitle.trim() || undefined,
        department: editDepartment.trim() || undefined,
        partnerId: editRole === 'partner' ? editPartnerId || null : null,
      });
      setEditingProfile(null);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du profil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Équipe, Rôles &amp; Contrôle d&apos;Accès (14 Rôles)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Validation des inscriptions collaborateurs, affectation des 14 rôles métiers et liaison des portails partenaires.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Comptes"
          value={profiles.length}
          unit="profils"
          icon={<Users className="w-5 h-5" />}
          status={{ tone: 'info', label: 'Annuaire' }}
        />
        <KpiCard
          title="Accès Actifs"
          value={activeCount}
          unit="actifs"
          icon={<CheckCircle2 className="w-5 h-5" />}
          status={{ tone: 'nominal', label: 'Autorisés' }}
        />
        <KpiCard
          title="En Attente d'Activation"
          value={pendingCount}
          unit="demandes"
          icon={<Clock className="w-5 h-5" />}
          status={{
            tone: pendingCount > 0 ? 'warning' : 'nominal',
            label: pendingCount > 0 ? 'À valider' : 'Aucune attente',
          }}
        />
        <KpiCard
          title="Rôles Actifs / Catalogue"
          value={`${distinctRolesCount} / 14`}
          unit="rôles"
          icon={<ShieldCheck className="w-5 h-5" />}
          status={{ tone: 'info', label: 'Matrice RBAC' }}
        />
      </div>

      {/* Onboarding Note */}
      <H2AlertBanner
        tone="info"
        title="Procédure d'ajout d'un collaborateur"
        message="Le collaborateur crée son accès depuis l'écran Espace Pro → Créer un compte. Son profil apparaît ici en statut En attente, puis la Direction lui attribue son rôle exact et active son accès."
      />

      {/* Filter Bar */}
      <div className="h2-surface p-4 rounded-[var(--h2-radius-lg)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[var(--h2-text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Rechercher un collaborateur"
            placeholder="Rechercher par nom, email, fonction ou rôle..."
            className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
          {(
            [
              { id: 'all', label: `Tous (${profiles.length})` },
              { id: 'pending', label: `En attente (${pendingCount})` },
              { id: 'active', label: `Actifs (${activeCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                statusFilter === f.id
                  ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                  : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Profiles Table */}
      <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Collaborateur</th>
                <th className="py-3 px-4">Rôle RBAC</th>
                <th className="py-3 px-4">Fonction &amp; Service</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--h2-border-subtle)]">
              {filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[var(--h2-text-muted)]">
                    Aucun compte collaborateur ne correspond à votre filtre.
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((p) => {
                  const linkedPartner = p.partnerId
                    ? partners.find((pt) => pt.id === p.partnerId)
                    : undefined;
                  return (
                    <tr key={p.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[var(--h2-text-primary)]">
                          {p.name}
                          {p.id === currentProfile.id && (
                            <span className="ml-2 text-[10px] font-semibold text-[var(--h2-accent-primary)]">
                              (Vous)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--h2-text-muted)] font-mono">
                          {p.email}
                          {p.phone ? ` · ${p.phone}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[var(--h2-text-primary)]">
                          {ROLE_LABELS[p.role] || p.role}
                        </div>
                        <div className="text-[10px] font-mono text-[var(--h2-text-muted)]">{p.role}</div>
                        {linkedPartner && (
                          <div className="text-[11px] text-[var(--h2-accent-primary)] mt-0.5">
                            Partenaire : {linkedPartner.companyName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--h2-text-secondary)]">
                        <div>{p.title || '—'}</div>
                        {p.department && (
                          <div className="text-[11px] text-[var(--h2-text-muted)]">{p.department}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge
                          tone={p.isActive ? 'nominal' : 'warning'}
                          label={p.isActive ? 'Actif' : 'En attente'}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {canManageTeam ? (
                          <ActionButton
                            variant="secondary"
                            size="sm"
                            icon={<UserCog className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" />}
                            onClick={() => openEditor(p)}
                          >
                            Gérer l&apos;accès
                          </ActionButton>
                        ) : (
                          <span className="text-[11px] text-[var(--h2-text-muted)]">Lecture seule</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Profile Access Modal */}
      <CommandModal
        isOpen={Boolean(editingProfile)}
        onClose={() => setEditingProfile(null)}
        size="sm"
        title="Gérer les Droits d'Accès"
        description={editingProfile ? editingProfile.email : undefined}
      >
        {editingProfile && (
          <form onSubmit={handleSave} className="space-y-4">
            {formError && <H2AlertBanner tone="critical" title="Modification refusée" message={formError} />}

            <H2Select
              label="Rôle Opérationnel"
              required
              value={editRole}
              onChange={(e) => setEditRole(e.target.value as UserRole)}
              options={ALL_ROLES.map((r) => ({
                value: r,
                label: `${ROLE_LABELS[r]} (${r})`,
              }))}
            />

            {editRole === 'partner' && (
              <H2Select
                label="Structure Partenaire Associée"
                value={editPartnerId}
                onChange={(e) => setEditPartnerId(e.target.value)}
                options={[
                  { value: '', label: 'Sélectionner un partenaire...' },
                  ...partners.map((pt) => ({
                    value: pt.id,
                    label: `${pt.companyName} (${pt.region})`,
                  })),
                ]}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <H2Input
                label="Intitulé de poste"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Ex: Chef de chantier"
              />
              <H2Input
                label="Département"
                type="text"
                value={editDepartment}
                onChange={(e) => setEditDepartment(e.target.value)}
                placeholder="Ex: Opérations Terrain"
              />
            </div>

            <label className="h2-focus-ring flex items-center justify-between gap-3 p-3.5 rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] border border-[var(--h2-border-subtle)] cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-[var(--h2-text-primary)]">
                  Compte actif dans l&apos;ERP
                </div>
                <div className="text-[11px] text-[var(--h2-text-muted)] mt-0.5">
                  Autorise l&apos;accès aux modules correspondant au rôle attribué.
                </div>
              </div>
              <input
                type="checkbox"
                checked={editIsActive}
                onChange={(e) => setEditIsActive(e.target.checked)}
                className="w-4 h-4 accent-[var(--h2-accent-primary)] cursor-pointer shrink-0"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setEditingProfile(null)}
              >
                Annuler
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="sm" loading={submitting}>
                Enregistrer les Droits
              </ActionButton>
            </div>
          </form>
        )}
      </CommandModal>
    </div>
  );
};
