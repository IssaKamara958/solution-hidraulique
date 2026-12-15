/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuditLogEntry } from '../../types';
import { ShieldCheck, Search, Filter } from 'lucide-react';
import { ROLE_LABELS } from '../../services/permissions';
import { StatusBadge } from '../ui';

interface AuditLogViewProps {
  auditLogs: AuditLogEntry[];
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ auditLogs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || log.userRole === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
            <span>Journal d&apos;Audit &amp; Sécurité Opérationnelle</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Traçabilité immuable de chaque écriture, validation de devis, décaissement et modification de statut.
          </p>
        </div>

        <div className="h2-surface text-xs font-mono tabular-nums text-[var(--h2-text-secondary)] px-3.5 py-2 rounded-[var(--h2-radius-md)] self-start sm:self-auto">
          {auditLogs.length} événements consignés
        </div>
      </div>

      {/* Filter and Search Bar */}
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
            aria-label="Rechercher dans le journal d'audit"
            placeholder="Rechercher action, utilisateur, entité..."
            className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-[var(--h2-text-muted)] shrink-0" aria-hidden="true" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filtrer par rôle"
            className="h2-focus-ring min-h-[40px] px-3 py-2 bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)] text-xs cursor-pointer"
          >
            <option value="all">Tous les rôles</option>
            {Object.entries(ROLE_LABELS).map(([roleKey, label]) => (
              <option key={roleKey} value={roleKey}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Audit Table */}
      <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Horodatage (UTC/GMT)</th>
                <th className="py-3 px-4">Auteur &amp; Rôle</th>
                <th className="py-3 px-4">Action Sécurisée</th>
                <th className="py-3 px-4">Entité / Réf</th>
                <th className="py-3 px-4">Détails de l&apos;Opération</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--h2-border-subtle)] font-mono text-[11px]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center font-sans text-[var(--h2-text-muted)] text-xs">
                    Aucun événement d&apos;audit enregistré pour ce filtre.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                    <td className="py-3 px-4 tabular-nums text-[var(--h2-text-muted)] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 font-sans whitespace-nowrap">
                      <div className="font-semibold text-[var(--h2-text-primary)] text-xs">{log.userEmail}</div>
                      <div className="text-[10px] text-[var(--h2-text-muted)] uppercase tracking-wider font-semibold">
                        {ROLE_LABELS[log.userRole as keyof typeof ROLE_LABELS] || log.userRole}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <StatusBadge tone="info" label={log.action} />
                    </td>
                    <td className="py-3 px-4 text-[var(--h2-text-secondary)] whitespace-nowrap">
                      {log.entityType} ({log.entityId})
                    </td>
                    <td className="py-3 px-4 font-sans text-[var(--h2-text-primary)] text-xs leading-relaxed">
                      {log.details}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
