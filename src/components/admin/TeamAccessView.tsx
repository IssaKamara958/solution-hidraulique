/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Partner, UserProfile, UserRole } from '../../types';
import { ROLE_LABELS, hasPermission } from '../../services/permissions';
import { Search, ShieldCheck, UserCog, X, CheckCircle2, Clock } from 'lucide-react';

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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Équipe, Rôles &amp; Contrôle d&apos;Accès (14 Rôles)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Validation des inscriptions collaborateurs, affectation des 14 rôles métiers et liaison des portails partenaires.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Total Comptes
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
            {profiles.length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Accès Actifs
          </div>
          <div className="text-2xl font-extrabold text-teal-700 font-mono tabular-nums mt-1">
            {activeCount}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            En Attente d&apos;Activation
          </div>
          <div className="text-2xl font-extrabold text-amber-600 font-mono tabular-nums mt-1">
            {pendingCount}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Rôles Actifs / Catalogue
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
            {distinctRolesCount} <span className="text-xs font-normal text-slate-400">/ 14</span>
          </div>
        </div>
      </div>

      {/* Onboarding Note */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-slate-900">Procédure d&apos;ajout d&apos;un collaborateur : </span>
          le collaborateur crée son accès depuis l&apos;écran <strong>Espace Pro → Créer un compte</strong>. Son profil apparaît ici en statut <em>En attente</em>, puis la Direction lui attribue son rôle exact et active son accès.
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par nom, email, fonction ou rôle..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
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
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === f.id
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Profiles Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Collaborateur</th>
                <th className="py-3 px-4">Rôle RBAC</th>
                <th className="py-3 px-4">Fonction &amp; Service</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Aucun compte collaborateur ne correspond à votre filtre.
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((p) => {
                  const linkedPartner = p.partnerId ? partners.find((pt) => pt.id === p.partnerId) : undefined;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">
                          {p.name}
                          {p.id === currentProfile.id && (
                            <span className="ml-2 text-[10px] font-semibold text-teal-700">(Vous)</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {p.email}
                          {p.phone ? ` · ${p.phone}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{ROLE_LABELS[p.role] || p.role}</div>
                        <div className="text-[10px] font-mono text-slate-400">{p.role}</div>
                        {linkedPartner && (
                          <div className="text-[11px] text-teal-700 mt-0.5">
                            Partenaire : {linkedPartner.companyName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div>{p.title || '—'}</div>
                        {p.department && <div className="text-[11px] text-slate-400">{p.department}</div>}
                      </td>
                      <td className="py-3.5 px-4">
                        {p.isActive ? (
                          <span className="inline-flex items-center gap-1 text-teal-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Actif</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            <span>En attente</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {canManageTeam ? (
                          <button
                            type="button"
                            onClick={() => openEditor(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold cursor-pointer whitespace-nowrap"
                          >
                            <UserCog className="w-3.5 h-3.5 text-teal-600" />
                            <span>Gérer l&apos;accès</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">Lecture seule</span>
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
      {editingProfile && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Gérer les Droits d&apos;Accès</h3>
                <p className="text-[11px] text-slate-500 font-mono">{editingProfile.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Rôle Opérationnel *
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]} ({r})
                    </option>
                  ))}
                </select>
              </div>

              {editRole === 'partner' && (
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Structure Partenaire Associée
                  </label>
                  <select
                    value={editPartnerId}
                    onChange={(e) => setEditPartnerId(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value="">Sélectionner un partenaire...</option>
                    {partners.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {pt.companyName} ({pt.region})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Intitulé de poste
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Ex: Chef de chantier"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Département
                  </label>
                  <input
                    type="text"
                    value={editDepartment}
                    onChange={(e) => setEditDepartment(e.target.value)}
                    placeholder="Ex: Opérations Terrain"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <div>
                  <div className="font-semibold text-slate-900">Compte actif dans l&apos;ERP</div>
                  <div className="text-[11px] text-slate-500">
                    Autorise l&apos;accès aux modules correspondant au rôle attribué.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={editIsActive}
                  onChange={(e) => setEditIsActive(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 cursor-pointer"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                >
                  {submitting ? 'Enregistrement...' : 'Enregistrer les Droits'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
