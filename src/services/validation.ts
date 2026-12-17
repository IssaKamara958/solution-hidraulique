/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { z } from 'zod';

export const leadCreateSchema = z.object({
  fullName: z.string().trim().min(2, 'Veuillez saisir un nom complet valide (min. 2 caractères).').max(150),
  phone: z.string().trim().min(6, 'Veuillez saisir un numéro de téléphone valide.').max(50),
  email: z
    .string()
    .trim()
    .email('Adresse email invalide.')
    .optional()
    .or(z.literal('')),
  region: z.string().trim().min(2).max(100),
  locality: z.string().trim().min(2, 'Veuillez préciser la localité.').max(150),
  waterUse: z.enum(['domestic', 'agriculture', 'livestock', 'industrial', 'community']),
  estimatedDepthM: z.number().min(5).max(500),
  energySource: z.enum(['solar', 'grid', 'generator', 'hybrid']),
  requiresStorage: z.boolean(),
  estimatedAmount: z.number().min(0),
  source: z.enum(['website', 'whatsapp', 'referral', 'partner', 'direct']),
  assignedTo: z.string().trim().optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional(),
});

export const leadUpdateSchema = leadCreateSchema.extend({
  status: z.enum(['new', 'contacted', 'quoted', 'converted', 'lost']),
});

export const clientUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Nom complet du client requis (min. 2 caractères).').max(150),
  company: z.string().trim().max(150).optional().or(z.literal('')),
  phone: z.string().trim().min(6, 'Numéro de téléphone client requis.').max(50),
  email: z
    .string()
    .trim()
    .email('Adresse email client invalide.')
    .optional()
    .or(z.literal('')),
  address: z.string().trim().min(2, 'Adresse ou localité requise.').max(300),
  region: z.string().trim().min(2, 'Région requise.').max(100),
  clientType: z.enum(['individual', 'farmer', 'enterprise', 'community']),
  ninea: z.string().trim().max(100).optional().or(z.literal('')),
});

export const quoteFormSchema = z.object({
  clientId: z.string().min(1, 'Veuillez sélectionner un client.'),
  projectTitle: z.string().trim().min(3, "L'intitulé du projet doit contenir au moins 3 caractères.").max(255),
  region: z.string().trim().min(2, 'Région requise.').max(100),
  taxRatePercent: z.number().min(0, 'TVA minimale 0 %.').max(100, 'TVA maximale 100 %.'),
  validityDays: z.number().int('Durée entière requise.').min(1, 'Validité minimale : 1 jour.').max(365, 'Validité maximale : 365 jours.'),
  notes: z.string().trim().max(2000),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(2, 'Chaque ligne doit avoir une désignation.').max(500),
        quantity: z.number().positive('La quantité de chaque ligne doit être positive.'),
        unit: z.string().trim().min(1, 'Unité requise.').max(50),
        unitPrice: z.number().min(0, 'Le prix unitaire ne peut pas être négatif.'),
      })
    )
    .min(1, 'Le devis doit comporter au moins une ligne de prestation.'),
});

export const companySettingsSchema = z.object({
  companyName: z.string().trim().min(2, 'Raison sociale requise.').max(255),
  directorName: z.string().trim().min(2, 'Nom du dirigeant requis.').max(150),
  tagline: z.string().trim().max(500),
  rccm: z.string().trim().max(100),
  ninea: z.string().trim().max(100),
  phone: z.string().trim().min(6, 'Téléphone requis.').max(50),
  whatsapp: z.string().trim().min(6, 'Numéro WhatsApp requis.').max(50),
  email: z.string().trim().email('Email officiel invalide.').max(150),
  addressDakar: z.string().trim().max(300),
  addressThies: z.string().trim().max(300),
  vatRatePercent: z.number().min(0, 'TVA minimale 0 %.').max(100, 'TVA maximale 100 %.'),
  bannerNotice: z.string().trim().max(500),
});

export const expenseCreateSchema = z.object({
  category: z.enum(['fuel', 'equipment_parts', 'casing_pipes', 'labor', 'transport', 'analysis_lab', 'general']),
  description: z.string().trim().min(3, 'Description requise.').max(500),
  amount: z.number().positive('Le montant doit être strictement positif.'),
  siteId: z.string().optional(),
  paidTo: z.string().trim().min(2, 'Bénéficiaire requis.').max(150),
  paymentMethod: z.enum(['cash', 'wave', 'orange_money', 'bank_transfer', 'check']),
});

export const paymentCreateSchema = z.object({
  quoteId: z.string().optional(),
  clientId: z.string().min(1, 'Un client associé est requis.'),
  amount: z.number().positive('Le montant encaissé doit être strictement positif.'),
  paymentMethod: z.enum(['wave', 'orange_money', 'bank_transfer', 'check', 'cash']),
  referenceNumber: z.string().trim().min(2, 'Référence de transaction requise.').max(100),
  notes: z.string().trim().max(500).optional(),
});

export const inventoryItemCreateSchema = z.object({
  sku: z.string().trim().min(2, 'Code SKU requis.').max(50),
  name: z.string().trim().min(2, 'Désignation du matériel requise.').max(200),
  category: z.string().trim().min(2, 'Catégorie requise.').max(80),
  unit: z.string().trim().min(1, 'Unité requise.').max(40),
  quantityOnHand: z.number().min(0, 'La quantité initiale ne peut pas être négative.'),
  minThreshold: z.number().min(0, 'Le seuil d’alerte ne peut pas être négatif.'),
  unitCost: z.number().min(0, 'Le coût unitaire ne peut pas être négatif.'),
  warehouseLocation: z.string().trim().min(2, 'Lieu de stockage requis.').max(100),
});

export const stockMovementCreateSchema = z.object({
  itemId: z.string().min(1, 'Sélectionnez un article.'),
  siteId: z.string().optional(),
  movementType: z.enum(['in', 'out', 'adjustment']),
  quantity: z.number().positive('La quantité du mouvement doit être strictement positive.'),
  reason: z.string().trim().min(3, 'Veuillez indiquer le motif du mouvement.').max(500),
});

export const supplierOrderCreateSchema = z.object({
  partnerId: z.string().min(1, 'Sélectionnez un fournisseur partenaire.'),
  siteId: z.string().optional(),
  category: z.string().trim().min(2, 'Catégorie requise.').max(80),
  itemsSummary: z.string().trim().min(3, 'Détail de la commande requis.').max(1000),
  amount: z.number().min(0, 'Le montant ne peut pas être négatif.'),
  expectedDeliveryDate: z.string().optional(),
});

export const partnerInteractionCreateSchema = z.object({
  partnerId: z.string().min(1),
  interactionType: z.enum(['call', 'meeting', 'quote_request', 'site_visit', 'contract']),
  summary: z.string().trim().min(3, 'Résumé de l’échange requis.').max(1000),
  nextAction: z.string().trim().max(300).optional(),
  date: z.string().min(4),
});

export const ohadaDoubleEntrySchema = z
  .object({
    entryDate: z.string().min(4, 'Date comptable requise.'),
    journalCode: z.enum(['VE', 'AC', 'BQ', 'CA', 'OD']),
    lines: z
      .array(
        z.object({
          accountCode: z.string().min(1, 'Compte OHADA requis.'),
          label: z.string().trim().min(2, 'Libellé de ligne requis.').max(300),
          debit: z.number().min(0),
          credit: z.number().min(0),
        })
      )
      .min(2, 'Une écriture comptable nécessite au moins 2 lignes (Débit / Crédit).'),
  })
  .refine(
    (data) =>
      data.lines.every(
        (l) => (l.debit > 0 && l.credit === 0) || (l.credit > 0 && l.debit === 0)
      ),
    { message: 'Chaque ligne doit comporter soit un Débit soit un Crédit strictement positif.' }
  )
  .refine(
    (data) => {
      const totalDebit = data.lines.reduce((sum, l) => sum + l.debit, 0);
      const totalCredit = data.lines.reduce((sum, l) => sum + l.credit, 0);
      return totalDebit > 0 && Math.abs(totalDebit - totalCredit) < 0.01;
    },
    { message: 'L’écriture doit être équilibrée (Total Débit = Total Crédit > 0).' }
  );
