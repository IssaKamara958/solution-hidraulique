/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DocumentRecord } from '../../types';
import { FolderArchive, FileText, Download, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { addAuditLog } from '../../services/store';

interface DocumentsVaultProps {
  documents: DocumentRecord[];
  onAddDocument: (doc: DocumentRecord) => void;
  currentRole: string;
}

export const DocumentsVaultView: React.FC<DocumentsVaultProps> = ({
  documents,
  onAddDocument,
  currentRole,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New doc form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentRecord['category']>('drilling_log');
  const [relatedEntity, setRelatedEntity] = useState('');
  const [fileName, setFileName] = useState('');

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.relatedEntity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'all' || doc.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleCreateDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !relatedEntity.trim()) return;

    const newDoc: DocumentRecord = {
      id: `doc-${Date.now()}`,
      title: title.trim(),
      category,
      relatedEntity: relatedEntity.trim(),
      fileName: fileName.trim() || `${title.replace(/\s+/g, '_')}.pdf`,
      fileSizeKb: Math.floor(Math.random() * 1500) + 450,
      uploadedBy: currentRole === 'director' ? 'Adama Touré' : 'Moussa Diouf',
      createdAt: new Date().toISOString(),
    };

    onAddDocument(newDoc);
    addAuditLog(
      currentRole as any,
      'documents@adamatoure-forage.sn',
      'DOCUMENT_UPLOADED',
      'Document',
      newDoc.id,
      `Dépôt du document technique : "${newDoc.title}" (${newDoc.fileName}) lié à ${newDoc.relatedEntity}.`
    );

    setShowAddModal(false);
    setTitle('');
    setRelatedEntity('');
    setFileName('');
  };

  const getCategoryBadge = (cat: DocumentRecord['category']) => {
    switch (cat) {
      case 'drilling_log': return 'Coupe & Essai de Forage';
      case 'water_analysis': return 'Analyse Laboratoire';
      case 'contract': return 'Contrat & Convention';
      case 'hydrogeology_study': return 'Étude Hydrogéologique';
      case 'invoice': return 'Facture / Bordereau';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Coffre-fort Documents & Rapports Techniques
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Archivage sécurisé des coupes lithologiques, certificats d'analyse d'eau et conventions signées.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Classer un Document</span>
        </button>
      </div>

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
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'Tous les documents' : getCategoryBadge(cat as any)}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDocs.map((doc) => (
          <div key={doc.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-teal-500/50 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                  {getCategoryBadge(doc.category)}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {doc.fileSizeKb} KB
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 mb-1 leading-snug">
                {doc.title}
              </h3>
              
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
                onClick={() => alert(`Téléchargement de : ${doc.fileName}`)}
                className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-800 font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Classer un Nouveau Document</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDocument} className="space-y-3.5 text-xs">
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
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                >
                  <option value="drilling_log">Coupe lithologique & Essai de débit</option>
                  <option value="water_analysis">Certificat d'analyse de laboratoire</option>
                  <option value="contract">Contrat & Convention signée</option>
                  <option value="hydrogeology_study">Étude géophysique préalable</option>
                  <option value="invoice">Bordereau de livraison / Facture</option>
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
                  placeholder="Ex: CHT-2026-018 ou Coopérative Niayes"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Nom du fichier numérique (PDF / Scan)
                </label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="Ex: Rapport_Essai_Pompage_Kayar.pdf"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-mono"
                />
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
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer"
                >
                  Enregistrer Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
