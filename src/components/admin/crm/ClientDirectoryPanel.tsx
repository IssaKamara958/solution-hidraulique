/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Client, DocumentRecord, Payment, Quote, Site, UserRole } from '../../../types';
import { canAccessTab, hasPermission } from '../../../services/permissions';
import { ActionButton, H2Select, StatusBadge } from '../../ui';
import { Building2, Eye, FilePlus, Phone, Search } from 'lucide-react';
import { CLIENT_TYPE_LABELS, computeClient360Summary, SENEGAL_REGIONS } from './crmUtils';

interface ClientDirectoryPanelProps {
  clients: Client[];
  quotes: Quote[];
  sites: Site[];
  payments: Payment[];
  documents: DocumentRecord[];
  currentRole: UserRole;
  onSelectClient: (client: Client) => void;
  onCreateQuoteForClient?: (client: Client) => void;
}

export const ClientDirectoryPanel: React.FC<ClientDirectoryPanelProps> = ({
  clients,
  quotes,
  sites,
  payments,
  documents,
  currentRole,
  onSelectClient,
  onCreateQuoteForClient,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [activityFilter, setActivityFilter] = useState<string>('all');

  const canQuotes = canAccessTab(currentRole, 'quotes');
  const canFinances = canAccessTab(currentRole, 'finances');
  const canCreateQuote = hasPermission(currentRole, 'quotes:write');

  const enrichedClients = useMemo(() => {
    return clients.map((client) => ({
      client,
      summary: computeClient360Summary({
        client,
        quotes,
        sites,
        payments,
        documents,
        auditLogs: [],
        currentRole,
      }),
    }));
  }, [clients, quotes, sites, payments, documents, currentRole]);

  const availableRegions = useMemo(() => {
    const set = new Set(SENEGAL_REGIONS);
    clients.forEach((c) => {
      if (c.region) set.add(c.region);
    });
    return Array.from(set);
  }, [clients]);

  const filtered = enrichedClients.filter(({ client, summary }) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      client.fullName.toLowerCase().includes(q) ||
      (client.company || '').toLowerCase().includes(q) ||
      client.phone.toLowerCase().includes(q) ||
      (client.email || '').toLowerCase().includes(q) ||
      client.address.toLowerCase().includes(q) ||
      (client.ninea || '').toLowerCase().includes(q);

    const matchesRegion = regionFilter === 'all' || client.region === regionFilter;
    const matchesType = typeFilter === 'all' || client.clientType === typeFilter;
    const matchesActivity =
      activityFilter === 'all' ||
      (activityFilter === 'accepted_quotes' && summary.acceptedQuotes.length > 0) ||
      (activityFilter === 'with_quotes' && summary.clientQuotes.length > 0) ||
      (activityFilter === 'no_quotes' && summary.clientQuotes.length === 0);

    return matchesSearch && matchesRegion && matchesType && matchesActivity;
  });

  return (
    <div className="space-y-4">
      {/* Barre de recherche & filtres multi-critères */}
      <div className="h2-surface p-4 rounded-[var(--h2-radius-lg)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div className="relative">
          <label className="block text-[11px] font-semibold text-[var(--h2-text-muted)] mb-1">
            Recherche Annuaire Clients
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--h2-text-muted)] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Rechercher un client"
              placeholder="Nom, entreprise, NINEA, tél..."
              className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
            />
          </div>
        </div>

        <H2Select
          label="Région"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          options={[
            { value: 'all', label: 'Toutes les régions' },
            ...availableRegions.map((r) => ({ value: r, label: r })),
          ]}
        />

        <H2Select
          label="Typologie client"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={[
            { value: 'all', label: 'Tous les types' },
            ...Object.entries(CLIENT_TYPE_LABELS).map(([value, label]) => ({ value, label })),
          ]}
        />

        <H2Select
          label="Activité devis"
          value={activityFilter}
          onChange={(e) => setActivityFilter(e.target.value)}
          options={[
            { value: 'all', label: 'Tous les dossiers' },
            { value: 'accepted_quotes', label: 'Avec devis validé(s)' },
            { value: 'with_quotes', label: 'Avec devis (tous statuts)' },
            { value: 'no_quotes', label: 'Sans devis associé' },
          ]}
        />
      </div>

      {/* Tableau Annuaire Clients */}
      <div className="h2-surface rounded-[var(--h2-radius-xl)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--h2-surface-2)] border-b border-[var(--h2-border-subtle)] text-[var(--h2-text-muted)] uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Client &amp; Structure</th>
                <th className="py-3 px-4">Coordonnées &amp; NINEA</th>
                <th className="py-3 px-4">Zone &amp; Typologie</th>
                <th className="py-3 px-4 text-right">Engagements sur devis validés</th>
                <th className="py-3 px-4 text-right">
                  {canFinances ? 'Encaissé / Reste sur devis' : 'Chantiers & GED'}
                </th>
                <th className="py-3 px-4 text-right">Actions 360°</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--h2-border-subtle)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--h2-text-muted)] text-xs">
                    Aucun client ne correspond aux critères sélectionnés.
                  </td>
                </tr>
              ) : (
                filtered.map(({ client, summary }) => (
                  <tr key={client.id} className="hover:bg-[var(--h2-surface-2)] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[var(--h2-text-primary)] text-sm">{client.fullName}</div>
                      {client.company && (
                        <div className="text-[11px] text-[var(--h2-text-secondary)] flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{client.company}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[var(--h2-text-primary)] flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
                        <span>{client.phone}</span>
                      </div>
                      <div className="text-[11px] text-[var(--h2-text-muted)] mt-0.5">
                        {client.email || 'Email non renseigné'}
                        {client.ninea ? ` · NINEA ${client.ninea}` : ''}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[var(--h2-text-primary)]">{client.region}</div>
                      <div className="text-[11px] text-[var(--h2-text-muted)]">
                        {client.address} · {CLIENT_TYPE_LABELS[client.clientType]}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {canQuotes ? (
                        <div>
                          <div className="font-mono font-bold text-[var(--h2-accent-primary)] tabular-nums">
                            {summary.acceptedCommitmentsTotal.toLocaleString('fr-FR')} FCFA
                          </div>
                          <div className="text-[11px] text-[var(--h2-text-muted)]">
                            {summary.acceptedQuotes.length} validé(s) / {summary.clientQuotes.length} devis
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[var(--h2-text-muted)]">Accès restreint</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {canFinances && summary.collectedAmount !== null && summary.remainingOnQuotes !== null ? (
                        <div>
                          <div className="font-mono font-semibold text-[var(--h2-status-nominal)] tabular-nums">
                            {summary.collectedAmount.toLocaleString('fr-FR')} F
                          </div>
                          <div className="text-[11px] text-[var(--h2-text-muted)] font-mono tabular-nums">
                            Reste : {summary.remainingOnQuotes.toLocaleString('fr-FR')} F
                          </div>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <StatusBadge
                            tone="neutral"
                            label={`${summary.clientDocuments?.length ?? 0} doc(s) · ${summary.archivedInvoiceDocsCount ?? 0} fact.`}
                          />
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {canCreateQuote && onCreateQuoteForClient && (
                          <button
                            type="button"
                            onClick={() => onCreateQuoteForClient(client)}
                            title="Établir un nouveau devis pour ce client"
                            aria-label={`Nouveau devis pour ${client.fullName}`}
                            className="h2-focus-ring p-2 text-[var(--h2-accent-primary)] hover:bg-[var(--h2-accent-soft)] rounded-[var(--h2-radius-sm)] transition-colors cursor-pointer"
                          >
                            <FilePlus className="w-4 h-4" />
                          </button>
                        )}
                        <ActionButton
                          variant="secondary"
                          size="sm"
                          icon={<Eye className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" />}
                          onClick={() => onSelectClient(client)}
                        >
                          Fiche 360°
                        </ActionButton>
                      </div>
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
