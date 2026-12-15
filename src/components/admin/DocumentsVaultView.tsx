/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DocumentRecord, UserRole } from '../../types';
import { FileText, Download, Plus, Search, Upload } from 'lucide-react';
import { hasPermission } from '../../services/permissions';
import {
  ActionButton,
  CommandModal,
  H2AlertBanner,
  H2Input,
  H2Select,
  StatusBadge,
} from '../ui';

interface DocumentsVaultProps {
  documents: DocumentRecord[];
  onUploadDocument: (
    file: File,
    meta: {
      title: string;
      category: DocumentRecord['category'];
      relatedEntity: string;
    }
  ) => Promise<void>;
  onDownloadDocument: (doc: DocumentRecord) => Promise<void>;
  currentRole: UserRole;
}

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

export const DocumentsVaultView: React.FC<DocumentsVaultProps> = ({
  documents,
  onUploadDocument,
  onDownloadDocument,
  currentRole,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const canUpload = hasPermission(currentRole, 'documents:upload');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentRecord['category']>('drilling_log');
  const [relatedEntity, setRelatedEntity] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.relatedEntity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'all' || doc.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg('Le fichier dépasse la taille maximale autorisée de 20 Mo.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUpload) return;
    setErrorMsg(null);

    if (!title.trim() || !relatedEntity.trim()) {
      setErrorMsg("Veuillez renseigner l'intitulé et l'entité associée.");
      return;
    }
    if (!selectedFile) {
      setErrorMsg('Veuillez sélectionner un fichier réel à archiver (PDF, image ou document).');
      return;
    }

    try {
      setUploading(true);
      await onUploadDocument(selectedFile, {
        title: title.trim(),
        category,
        relatedEntity: relatedEntity.trim(),
      });
      setShowAddModal(false);
      setTitle('');
      setRelatedEntity('');
      setSelectedFile(null);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Échec du téléversement dans le coffre-fort.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc: DocumentRecord) => {
    setErrorMsg(null);
    try {
      setDownloadingId(doc.id);
      await onDownloadDocument(doc);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Impossible de télécharger ce document.');
    } finally {
      setDownloadingId(null);
    }
  };

  const getCategoryBadge = (cat: DocumentRecord['category']) => {
    switch (cat) {
      case 'drilling_log':
        return 'Coupe & Essai de Forage';
      case 'water_analysis':
        return 'Analyse Laboratoire';
      case 'contract':
        return 'Contrat & Convention';
      case 'hydrogeology_study':
        return 'Étude Hydrogéologique';
      case 'invoice':
        return 'Facture / Bordereau';
      default:
        return 'Document Technique';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--h2-text-primary)] tracking-tight">
            Coffre-fort Documents &amp; Rapports Techniques
          </h1>
          <p className="text-xs sm:text-sm text-[var(--h2-text-secondary)] mt-1">
            Archivage privé et chiffré des coupes lithologiques, certificats d&apos;analyse d&apos;eau et conventions signées.
          </p>
        </div>

        {canUpload && (
          <ActionButton
            variant="primary"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setErrorMsg(null);
              setShowAddModal(true);
            }}
            className="self-start sm:self-auto"
          >
            Classer un Document
          </ActionButton>
        )}
      </div>

      {errorMsg && !showAddModal && (
        <H2AlertBanner
          tone="critical"
          title="Erreur documentaire"
          message={errorMsg}
          onDismiss={() => setErrorMsg(null)}
        />
      )}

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
            aria-label="Rechercher un document"
            placeholder="Rechercher document, chantier, client..."
            className="h2-focus-ring w-full pl-9 pr-3 min-h-[40px] py-2 text-xs bg-[var(--h2-surface-2)] text-[var(--h2-text-primary)] placeholder:text-[var(--h2-text-muted)] border border-[var(--h2-border-subtle)] rounded-[var(--h2-radius-md)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {['all', 'drilling_log', 'water_analysis', 'contract', 'hydrogeology_study'].map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`h2-focus-ring px-3 min-h-[36px] py-1.5 rounded-[var(--h2-radius-md)] font-semibold cursor-pointer border transition-colors ${
                categoryFilter === cat
                  ? 'bg-[var(--h2-accent-primary)] text-[var(--h2-accent-ink)] border-[var(--h2-accent-primary)]'
                  : 'bg-[var(--h2-surface-2)] text-[var(--h2-text-secondary)] border-[var(--h2-border-subtle)] hover:text-[var(--h2-text-primary)]'
              }`}
            >
              {cat === 'all' ? 'Tous les documents' : getCategoryBadge(cat as DocumentRecord['category'])}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="h2-surface rounded-[var(--h2-radius-xl)] p-10 text-center text-xs text-[var(--h2-text-muted)]">
          Aucun document archivé dans le coffre-fort pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="h2-surface p-5 rounded-[var(--h2-radius-xl)] flex flex-col justify-between hover:border-[var(--h2-border-strong)] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <StatusBadge tone="info" label={getCategoryBadge(doc.category)} />
                  <span className="font-mono tabular-nums text-[11px] text-[var(--h2-text-muted)]">
                    {doc.fileSizeKb} KB
                  </span>
                </div>

                <h3 className="font-display text-sm font-bold text-[var(--h2-text-primary)] mb-1 leading-snug">
                  {doc.title}
                </h3>

                <div className="text-xs text-[var(--h2-text-muted)] mb-3">
                  Rattaché à : <span className="font-semibold text-[var(--h2-text-primary)]">{doc.relatedEntity}</span>
                </div>

                <div className="p-2.5 bg-[var(--h2-surface-2)] rounded-[var(--h2-radius-md)] border border-[var(--h2-border-subtle)] flex items-center gap-2 text-xs font-mono text-[var(--h2-text-secondary)] truncate">
                  <FileText className="w-4 h-4 text-[var(--h2-accent-primary)] shrink-0" aria-hidden="true" />
                  <span className="truncate">{doc.fileName}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--h2-border-subtle)] mt-4 flex items-center justify-between gap-2 text-[11px] text-[var(--h2-text-muted)]">
                <span className="truncate">Par {doc.uploadedBy}</span>
                <ActionButton
                  variant="ghost"
                  size="sm"
                  disabled={downloadingId === doc.id}
                  loading={downloadingId === doc.id}
                  icon={<Download className="w-3.5 h-3.5 text-[var(--h2-accent-primary)]" />}
                  onClick={() => handleDownload(doc)}
                >
                  {downloadingId === doc.id ? 'Lien...' : 'Télécharger'}
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Document Modal */}
      <CommandModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        size="sm"
        title="Classer un Nouveau Document"
        description="Téléversement sécurisé dans le coffre-fort Supabase Storage"
      >
        <form onSubmit={handleCreateDocument} className="space-y-4">
          {errorMsg && <H2AlertBanner tone="critical" title="Archivage impossible" message={errorMsg} />}

          <H2Input
            label="Intitulé du document"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Analyse d'eau potabilité Kayar..."
          />

          <H2Select
            label="Catégorie de document"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value as DocumentRecord['category'])}
            options={[
              { value: 'drilling_log', label: 'Coupe lithologique & Essai de débit' },
              { value: 'water_analysis', label: "Certificat d'analyse de laboratoire" },
              { value: 'contract', label: 'Contrat & Convention signée' },
              { value: 'hydrogeology_study', label: 'Étude géophysique préalable' },
              { value: 'invoice', label: 'Bordereau de livraison / Facture' },
              { value: 'other', label: 'Autre pièce jointe' },
            ]}
          />

          <H2Input
            label="Chantier ou Partenaire rattaché"
            type="text"
            required
            value={relatedEntity}
            onChange={(e) => setRelatedEntity(e.target.value)}
            placeholder="Ex: CHT-2026-001 ou Coopérative Niayes"
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--h2-text-secondary)]">
              Fichier à archiver (PDF, Image, Office — max 20 Mo)
              <span className="text-[var(--h2-status-critical)] ml-1" aria-hidden="true">
                *
              </span>
            </span>
            <label className="h2-focus-ring flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-[var(--h2-border-strong)] rounded-[var(--h2-radius-lg)] bg-[var(--h2-surface-2)] hover:border-[var(--h2-accent-primary)] cursor-pointer text-center transition-colors">
              <Upload className="w-5 h-5 text-[var(--h2-accent-primary)]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[var(--h2-text-primary)]">
                {selectedFile ? selectedFile.name : 'Sélectionner un fichier sur cet appareil'}
              </span>
              {selectedFile && (
                <span className="font-mono tabular-nums text-[11px] text-[var(--h2-text-muted)]">
                  {Math.max(1, Math.round(selectedFile.size / 1024))} Ko
                </span>
              )}
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.csv"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <ActionButton type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Annuler
            </ActionButton>
            <ActionButton type="submit" variant="primary" size="sm" loading={uploading}>
              Archiver Document
            </ActionButton>
          </div>
        </form>
      </CommandModal>
    </div>
  );
};
