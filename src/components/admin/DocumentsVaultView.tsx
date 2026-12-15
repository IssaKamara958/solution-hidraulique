/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DocumentRecord, UserRole } from '../../types';
import { FileText, Download, Plus, Search, Upload, X } from 'lucide-react';
import { hasPermission } from '../../services/permissions';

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
      setErrorMsg(err instanceof Error ? err.message : "Échec du téléversement dans le coffre-fort.");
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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Coffre-fort Documents &amp; Rapports Techniques
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Archivage privé et chiffré des coupes lithologiques, certificats d&apos;analyse d&apos;eau et conventions signées.
          </p>
        </div>

        {canUpload && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Classer un Document</span>
          </button>
        )}
      </div>

      {errorMsg && !showAddModal && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {errorMsg}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher document, chantier, client..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {['all', 'drilling_log', 'water_analysis', 'contract', 'hydrogeology_study'].map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'Tous les documents' : getCategoryBadge(cat as DocumentRecord['category'])}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
          Aucun document archivé dans le coffre-fort pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-teal-500/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                    {getCategoryBadge(doc.category)}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{doc.fileSizeKb} KB</span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-1 leading-snug">{doc.title}</h3>

                <div className="text-xs text-slate-500 mb-3">
                  Rattaché à : <span className="font-semibold text-slate-800">{doc.relatedEntity}</span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2 text-xs font-mono text-slate-700 truncate">
                  <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="truncate">{doc.fileName}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px] text-slate-400">
                <span>Par {doc.uploadedBy}</span>
                <button
                  type="button"
                  disabled={downloadingId === doc.id}
                  onClick={() => handleDownload(doc)}
                  className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-800 disabled:opacity-50 font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingId === doc.id ? 'Lien...' : 'Télécharger'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Classer un Nouveau Document</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDocument} className="space-y-3.5 text-xs">
              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Intitulé du document *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Analyse d'eau potabilité Kayar..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Catégorie de document *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DocumentRecord['category'])}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                >
                  <option value="drilling_log">Coupe lithologique &amp; Essai de débit</option>
                  <option value="water_analysis">Certificat d&apos;analyse de laboratoire</option>
                  <option value="contract">Contrat &amp; Convention signée</option>
                  <option value="hydrogeology_study">Étude géophysique préalable</option>
                  <option value="invoice">Bordereau de livraison / Facture</option>
                  <option value="other">Autre pièce jointe</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Chantier ou Partenaire rattaché *
                </label>
                <input
                  type="text"
                  required
                  value={relatedEntity}
                  onChange={(e) => setRelatedEntity(e.target.value)}
                  placeholder="Ex: CHT-2026-001 ou Coopérative Niayes"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Fichier à archiver (PDF, Image, Office — max 20 Mo) *
                </label>
                <label className="flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer text-center">
                  <Upload className="w-5 h-5 text-teal-600" />
                  <span className="font-semibold text-slate-700">
                    {selectedFile ? selectedFile.name : 'Sélectionner un fichier sur cet appareil'}
                  </span>
                  {selectedFile && (
                    <span className="font-mono text-[11px] text-slate-500">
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
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg font-semibold cursor-pointer"
                >
                  {uploading ? 'Téléversement...' : 'Archiver Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
