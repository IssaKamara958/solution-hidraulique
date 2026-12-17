/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  CompanySettings,
  UserProfile,
  UserRole,
  Lead,
  Client,
  Quote,
  Site,
  SiteLog,
  Partner,
  PartnerInteraction,
  SupplierOrder,
  SupplierOrderStatus,
  InventoryItem,
  StockMovement,
  StockMovementType,
  Expense,
  Payment,
  AccountingAccount,
  AccountingEntry,
  JournalCode,
  DocumentRecord,
  AuditLogEntry,
  QuoteStatus,
  SiteStatus,
  PartnerStatus,
  LeadStatus,
  QuotePrefillDraft,
  SitePrefillDraft,
} from './types';
import {
  DEFAULT_COMPANY_SETTINGS,
  LOCAL_STORAGE_KEYS,
  getStoredData,
  saveStoredData,
  addLocalAuditLog,
} from './services/store';
import {
  DEMO_PROFILES,
  DEMO_LEADS,
  DEMO_CLIENTS,
  DEMO_QUOTES,
  DEMO_SITES,
  DEMO_SITE_LOGS,
  DEMO_PARTNERS,
  DEMO_PARTNER_INTERACTIONS,
  DEMO_SUPPLIER_ORDERS,
  DEMO_INVENTORY_ITEMS,
  DEMO_STOCK_MOVEMENTS,
  DEMO_EXPENSES,
  DEMO_PAYMENTS,
  DEMO_ACCOUNTING_ACCOUNTS,
  DEMO_ACCOUNTING_ENTRIES,
  DEMO_DOCUMENTS,
  DEMO_AUDIT_LOGS,
} from './services/demoSeeds';
import { isSupabaseConfigured, supabase } from './services/supabase';
import { AdminTabId, canAccessTab, getDefaultTabForRole } from './services/permissions';
import {
  fetchCurrentUserProfile,
  fetchPublicCompanySettings,
  updateCompanySettings,
  updateProfileAccessDb,
  submitPublicLead,
  loadErpWorkspaceData,
  createLeadStaff,
  updateLeadStatusDb,
  updateLeadDb,
  convertLeadToClientDb,
  updateClientDb,
  createQuoteDb,
  updateQuoteDb,
  updateQuoteStatusDb,
  createSiteDb,
  updateSiteStatusDb,
  addSiteLogDb,
  createPartnerDb,
  updatePartnerStatusDb,
  createPartnerInteractionDb,
  createInventoryItemDb,
  recordStockMovementDb,
  createSupplierOrderDb,
  updateSupplierOrderStatusDb,
  createExpenseDb,
  createPaymentDb,
  createOhadaDoubleEntryDb,
  uploadDocumentDb,
  getSignedDocumentUrl,
} from './services/erpRepository';

// Public Components
import { Navbar } from './components/public/Navbar';
import { HeroSection } from './components/public/HeroSection';
import { ServicesSection } from './components/public/ServicesSection';
import { PricingSection } from './components/public/PricingSection';
import { PortfolioSection } from './components/public/PortfolioSection';
import { PartnersPublicSection, PartnerApplicationInput } from './components/public/PartnersPublicSection';
import { BlogNewsSection } from './components/public/BlogNewsSection';
import { AboutSection } from './components/public/AboutSection';
import { ContactSection } from './components/public/ContactSection';
import { InteractiveQuoteCalculator } from './components/public/InteractiveQuoteCalculator';
import { WhatsAppFloatingButton } from './components/public/WhatsAppFloatingButton';
import { WhatsAppContactModal, WhatsAppContextType } from './components/public/WhatsAppContactModal';
import { LegalModal } from './components/public/LegalModal';
import { Footer } from './components/public/Footer';

// Admin ERP Components
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminAuthGate } from './components/admin/AdminAuthGate';
import { DashboardView } from './components/admin/DashboardView';
import { LeadsCRMView } from './components/admin/LeadsCRMView';
import { QuotesView } from './components/admin/QuotesView';
import { SitesOperationalView } from './components/admin/SitesOperationalView';
import { LogisticsView } from './components/admin/LogisticsView';
import { FinancesView } from './components/admin/FinancesView';
import { PartnersAdminView } from './components/admin/PartnersAdminView';
import { DocumentsVaultView } from './components/admin/DocumentsVaultView';
import { TeamAccessView } from './components/admin/TeamAccessView';
import { AuditLogView } from './components/admin/AuditLogView';
import { SettingsView } from './components/admin/SettingsView';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { H2AlertBanner } from './components/ui';
import { HydrogenPreviewPage } from './components/ui/HydrogenPreviewPage';

function isHydrogenPreviewUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('preview') === 'hydrogen-ds' || window.location.hash === '#hydrogen-2037';
}

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<'public' | 'admin'>('public');
  const [previewDsOpen, setPreviewDsOpen] = useState<boolean>(() => isHydrogenPreviewUrl());
  const [publicActiveSection, setPublicActiveSection] = useState<string>('home');
  const [adminTab, setAdminTab] = useState<AdminTabId>('dashboard');
  const [isQuoteCalculatorOpen, setIsQuoteCalculatorOpen] = useState<boolean>(false);
  const [whatsappModalContext, setWhatsappModalContext] = useState<WhatsAppContextType | null>(null);
  const [legalModalType, setLegalModalType] = useState<'mentions' | 'privacy' | null>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      setPreviewDsOpen(isHydrogenPreviewUrl());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const openHydrogenPreview = () => {
    setPreviewDsOpen(true);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('preview', 'hydrogen-ds');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const closeHydrogenPreview = () => {
    setPreviewDsOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('preview');
      if (url.hash === '#hydrogen-2037') url.hash = '';
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Supabase Auth State
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [authenticatedUserId, setAuthenticatedUserId] = useState<string | null>(null);
  const [authenticatedEmail, setAuthenticatedEmail] = useState<string | null>(null);
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(
    isSupabaseConfigured ? null : DEMO_PROFILES[0]
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [erpError, setErpError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | undefined>(() =>
    isSupabaseConfigured ? undefined : new Date().toISOString()
  );
  const [refreshingWorkspace, setRefreshingWorkspace] = useState<boolean>(false);

  // Domain States (Blank [] in Supabase mode until authenticated; Demo fallback only when offline)
  const [settings, setSettings] = useState<CompanySettings>(() =>
    isSupabaseConfigured
      ? DEFAULT_COMPANY_SETTINGS
      : getStoredData(LOCAL_STORAGE_KEYS.SETTINGS, DEFAULT_COMPANY_SETTINGS)
  );
  const [profiles, setProfiles] = useState<UserProfile[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.PROFILES, DEMO_PROFILES)
  );
  const [leads, setLeads] = useState<Lead[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.LEADS, DEMO_LEADS)
  );
  const [clients, setClients] = useState<Client[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.CLIENTS, DEMO_CLIENTS)
  );
  const [quotes, setQuotes] = useState<Quote[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.QUOTES, DEMO_QUOTES)
  );
  const [sites, setSites] = useState<Site[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.SITES, DEMO_SITES)
  );
  const [siteLogs, setSiteLogs] = useState<SiteLog[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.SITE_LOGS, DEMO_SITE_LOGS)
  );
  const [partners, setPartners] = useState<Partner[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.PARTNERS, DEMO_PARTNERS)
  );
  const [partnerInteractions, setPartnerInteractions] = useState<PartnerInteraction[]>(() =>
    isSupabaseConfigured
      ? []
      : getStoredData(LOCAL_STORAGE_KEYS.PARTNER_INTERACTIONS, DEMO_PARTNER_INTERACTIONS)
  );
  const [supplierOrders, setSupplierOrders] = useState<SupplierOrder[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.SUPPLIER_ORDERS, DEMO_SUPPLIER_ORDERS)
  );
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.INVENTORY_ITEMS, DEMO_INVENTORY_ITEMS)
  );
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.STOCK_MOVEMENTS, DEMO_STOCK_MOVEMENTS)
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.EXPENSES, DEMO_EXPENSES)
  );
  const [payments, setPayments] = useState<Payment[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.PAYMENTS, DEMO_PAYMENTS)
  );
  const [accountingAccounts, setAccountingAccounts] = useState<AccountingAccount[]>(() =>
    isSupabaseConfigured
      ? []
      : getStoredData(LOCAL_STORAGE_KEYS.ACCOUNTING_ACCOUNTS, DEMO_ACCOUNTING_ACCOUNTS)
  );
  const [accountingEntries, setAccountingEntries] = useState<AccountingEntry[]>(() =>
    isSupabaseConfigured
      ? []
      : getStoredData(LOCAL_STORAGE_KEYS.ACCOUNTING_ENTRIES, DEMO_ACCOUNTING_ENTRIES)
  );
  const [documents, setDocuments] = useState<DocumentRecord[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.DOCUMENTS, DEMO_DOCUMENTS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    isSupabaseConfigured ? [] : getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS)
  );

  // 1-Click Prefill Workflow Drafts
  const [quotePrefillDraft, setQuotePrefillDraft] = useState<QuotePrefillDraft | null>(null);
  const [sitePrefillDraft, setSitePrefillDraft] = useState<SitePrefillDraft | null>(null);

  const clearSensitiveErpState = useCallback(() => {
    setProfiles([]);
    setLeads([]);
    setClients([]);
    setQuotes([]);
    setSites([]);
    setSiteLogs([]);
    setPartners([]);
    setPartnerInteractions([]);
    setSupplierOrders([]);
    setInventoryItems([]);
    setStockMovements([]);
    setExpenses([]);
    setPayments([]);
    setAccountingAccounts([]);
    setAccountingEntries([]);
    setDocuments([]);
    setAuditLogs([]);
    setQuotePrefillDraft(null);
    setSitePrefillDraft(null);
  }, []);

  const hydrateWorkspace = useCallback(
    async (userId: string | null, email: string | null, silent = false) => {
      if (!isSupabaseConfigured) return;

      if (!silent) {
        setAuthLoading(true);
      }
      setAuthError(null);
      setAuthenticatedUserId(userId);
      setAuthenticatedEmail(email);

      if (!userId) {
        setCurrentProfile(null);
        clearSensitiveErpState();
        setLastSyncedAt(undefined);
        if (!silent) setAuthLoading(false);
        return;
      }

      try {
        const profile = await fetchCurrentUserProfile(userId);
        setCurrentProfile(profile);

        if (!profile || !profile.isActive) {
          clearSensitiveErpState();
          setLastSyncedAt(undefined);
          if (!silent) setAuthLoading(false);
          return;
        }

        const payload = await loadErpWorkspaceData();
        setSettings(payload.settings);
        setProfiles(payload.profiles);
        setLeads(payload.leads);
        setClients(payload.clients);
        setQuotes(payload.quotes);
        setSites(payload.sites);
        setSiteLogs(payload.siteLogs);
        setPartners(payload.partners);
        setPartnerInteractions(payload.partnerInteractions);
        setSupplierOrders(payload.supplierOrders);
        setInventoryItems(payload.inventoryItems);
        setStockMovements(payload.stockMovements);
        setExpenses(payload.expenses);
        setPayments(payload.payments);
        setAccountingAccounts(payload.accountingAccounts);
        setAccountingEntries(payload.accountingEntries);
        setDocuments(payload.documents);
        setAuditLogs(payload.auditLogs);
        setLastSyncedAt(new Date().toISOString());

        setAdminTab((prev) => (canAccessTab(profile.role, prev) ? prev : getDefaultTabForRole(profile.role)));
      } catch (err: unknown) {
        setAuthError(err instanceof Error ? err.message : 'Erreur de chargement du profil ERP.');
        clearSensitiveErpState();
      } finally {
        if (!silent) setAuthLoading(false);
      }
    },
    [clearSensitiveErpState]
  );

  const handleRefreshWorkspace = useCallback(async () => {
    setRefreshingWorkspace(true);
    try {
      if (isSupabaseConfigured && authenticatedUserId) {
        await hydrateWorkspace(authenticatedUserId, authenticatedEmail, true);
      } else {
        setLastSyncedAt(new Date().toISOString());
      }
    } finally {
      setRefreshingWorkspace(false);
    }
  }, [authenticatedUserId, authenticatedEmail, hydrateWorkspace]);

  // Load public settings and listen to Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let isMounted = true;
    fetchPublicCompanySettings()
      .then((publicSettings) => {
        if (isMounted) setSettings(publicSettings);
      })
      .catch(() => {
        // Fallback already populated via DEFAULT_COMPANY_SETTINGS
      });

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      const user = data.session?.user ?? null;
      hydrateWorkspace(user?.id ?? null, user?.email ?? null);
    });

    const { data: subscriptionData } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      const user = session?.user ?? null;
      hydrateWorkspace(user?.id ?? null, user?.email ?? null);
    });

    return () => {
      isMounted = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, [hydrateWorkspace]);

  // Persist locally ONLY in offline demo mode
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.PROFILES, profiles);
  }, [profiles]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.LEADS, leads);
  }, [leads]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.CLIENTS, clients);
  }, [clients]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.QUOTES, quotes);
  }, [quotes]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.SITES, sites);
  }, [sites]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.SITE_LOGS, siteLogs);
  }, [siteLogs]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.PARTNERS, partners);
  }, [partners]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.PARTNER_INTERACTIONS, partnerInteractions);
  }, [partnerInteractions]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.SUPPLIER_ORDERS, supplierOrders);
  }, [supplierOrders]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.INVENTORY_ITEMS, inventoryItems);
  }, [inventoryItems]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.STOCK_MOVEMENTS, stockMovements);
  }, [stockMovements]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.EXPENSES, expenses);
  }, [expenses]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.PAYMENTS, payments);
  }, [payments]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.ACCOUNTING_ACCOUNTS, accountingAccounts);
  }, [accountingAccounts]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.ACCOUNTING_ENTRIES, accountingEntries);
  }, [accountingEntries]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.DOCUMENTS, documents);
  }, [documents]);
  useEffect(() => {
    if (!isSupabaseConfigured) saveStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, auditLogs);
  }, [auditLogs]);

  // Ensure activeTab stays valid for the user role
  useEffect(() => {
    if (currentProfile && !canAccessTab(currentProfile.role, adminTab)) {
      setAdminTab(getDefaultTabForRole(currentProfile.role));
    }
  }, [currentProfile, adminTab]);

  const activeProfile: UserProfile = currentProfile || DEMO_PROFILES[0];

  const handleSignOut = async () => {
    setErpError(null);
    if (supabase) {
      await supabase.auth.signOut();
    }
    clearSensitiveErpState();
    setCurrentProfile(null);
    setAuthenticatedUserId(null);
    setAuthenticatedEmail(null);
    setCurrentView('public');
  };

  // Public lead submission (Calculator & Contact form)
  const handlePublicLeadSubmit = async (input: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    if (isSupabaseConfigured) {
      await submitPublicLead(input);
      if (authenticatedUserId && currentProfile?.isActive) {
        const payload = await loadErpWorkspaceData();
        setLeads(payload.leads);
        setAuditLogs(payload.auditLogs);
      }
      return;
    }

    const now = new Date().toISOString();
    const localLead: Lead = {
      ...input,
      id: `lead-${Date.now()}`,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    };
    setLeads((prev) => [localLead, ...prev]);
    addLocalAuditLog('sales', 'visiteur-public@site.sn', 'LEAD_SUBMITTED_ONLINE', 'Lead', localLead.id, `Demande en ligne : ${localLead.fullName}`);
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  // Public partner application submission
  const handlePublicPartnerSubmit = async (app: PartnerApplicationInput) => {
    if (isSupabaseConfigured) {
      await submitPublicLead({
        fullName: `${app.companyName} (${app.contactPerson})`,
        phone: app.phone,
        email: app.email || undefined,
        region: app.region,
        locality: app.region,
        waterUse: 'industrial',
        estimatedDepthM: 30,
        energySource: 'solar',
        requiresStorage: false,
        estimatedAmount: 0,
        notes: `[CANDIDATURE PARTENAIRE - ${app.category}] Email: ${app.email || 'N/A'} | ${app.notes}`,
      });
      if (authenticatedUserId && currentProfile?.isActive) {
        const payload = await loadErpWorkspaceData();
        setLeads(payload.leads);
      }
      return;
    }

    const now = new Date().toISOString();
    const localPartner: Partner = {
      id: `part-${Date.now()}`,
      companyName: app.companyName,
      category: app.category,
      contactPerson: app.contactPerson,
      phone: app.phone,
      email: app.email,
      region: app.region,
      status: 'under_review',
      verifiedQualifications: false,
      notes: app.notes,
      createdAt: now,
      updatedAt: now,
    };
    setPartners((prev) => [localPartner, ...prev]);
    addLocalAuditLog('director', 'partenariats@site.sn', 'PARTNER_APPLICATION_RECEIVED', 'Partner', localPartner.id, `Candidature partenaire : ${app.companyName}`);
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  // Admin ERP Handlers
  const handleAddLeadStaff = async (input: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const created = await createLeadStaff(input, currentProfile);
        setLeads((prev) => [created, ...prev]);
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const now = new Date().toISOString();
      const localLead: Lead = { ...input, id: `lead-${Date.now()}`, status: 'new', createdAt: now, updatedAt: now };
      setLeads((prev) => [localLead, ...prev]);
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'LEAD_MANUAL_CREATED', 'Lead', localLead.id, `Création prospect : ${input.fullName}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la création du prospect.');
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: LeadStatus) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateLeadStatusDb(leadId, status, currentProfile);
        setLeads((prev) => prev.map((l) => (l.id === leadId ? updated : l)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status, updatedAt: new Date().toISOString() } : l))
      );
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'LEAD_STATUS_UPDATED', 'Lead', leadId, `Statut prospect modifié à : ${status}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du prospect.');
    }
  };

  const handleUpdateLead = async (
    leadId: string,
    updates: {
      fullName: string;
      phone: string;
      email?: string;
      region: string;
      locality: string;
      waterUse: Lead['waterUse'];
      estimatedDepthM: number;
      energySource: Lead['energySource'];
      requiresStorage: boolean;
      estimatedAmount: number;
      status: LeadStatus;
      source: Lead['source'];
      assignedTo?: string;
      notes?: string;
    }
  ) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateLeadDb(leadId, updates, currentProfile);
        setLeads((prev) => prev.map((l) => (l.id === leadId ? updated : l)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                ...updates,
                updatedAt: new Date().toISOString(),
              }
            : l
        )
      );
      addLocalAuditLog(
        activeProfile.role,
        activeProfile.email,
        'LEAD_UPDATED',
        'Lead',
        leadId,
        `Fiche prospect mise à jour : ${updates.fullName} (${updates.region}, statut=${updates.status})`
      );
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la fiche prospect.';
      setErpError(msg);
      throw err instanceof Error ? err : new Error(msg);
    }
  };

  const handleUpdateClient = async (
    clientId: string,
    updates: {
      fullName: string;
      company?: string;
      phone: string;
      email?: string;
      address: string;
      region: string;
      clientType: Client['clientType'];
      ninea?: string;
    }
  ) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateClientDb(clientId, updates, currentProfile);
        setClients((prev) => prev.map((c) => (c.id === clientId ? updated : c)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setClients((prev) => prev.map((c) => (c.id === clientId ? { ...c, ...updates } : c)));
      addLocalAuditLog(
        activeProfile.role,
        activeProfile.email,
        'CLIENT_UPDATED',
        'Client',
        clientId,
        `Fiche client mise à jour : ${updates.fullName}`
      );
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la fiche client.';
      setErpError(msg);
      throw err instanceof Error ? err : new Error(msg);
    }
  };

  const handleConvertToClient = async (lead: Lead) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const { client, updatedLead } = await convertLeadToClientDb(lead, currentProfile);
        setClients((prev) => [client, ...prev]);
        setLeads((prev) => prev.map((l) => (l.id === lead.id ? updatedLead : l)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const newClient: Client = {
        id: `cli-${Date.now()}`,
        leadId: lead.id,
        fullName: lead.fullName,
        phone: lead.phone,
        email: lead.email,
        address: lead.locality,
        region: lead.region,
        clientType: lead.waterUse === 'agriculture' ? 'farmer' : 'individual',
        createdAt: new Date().toISOString(),
      };
      setClients((prev) => [newClient, ...prev]);
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, status: 'converted', updatedAt: new Date().toISOString() } : l))
      );
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'LEAD_CONVERTED_CLIENT', 'Client', newClient.id, `Prospect ${lead.fullName} converti en client.`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la conversion en client.');
    }
  };

  const handleCreateQuoteForLead = async (lead: Lead) => {
    if (!canAccessTab(activeProfile.role, 'quotes')) return;
    setErpError(null);

    try {
      let targetClient = clients.find(
        (c) => c.leadId === lead.id || (lead.phone && c.phone === lead.phone)
      );

      if (!targetClient) {
        if (isSupabaseConfigured && currentProfile) {
          const { client, updatedLead } = await convertLeadToClientDb(lead, currentProfile);
          setClients((prev) => [client, ...prev]);
          setLeads((prev) => prev.map((l) => (l.id === lead.id ? updatedLead : l)));
          targetClient = client;
        } else {
          targetClient = {
            id: `cli-${Date.now()}`,
            leadId: lead.id,
            fullName: lead.fullName,
            phone: lead.phone,
            email: lead.email,
            address: lead.locality,
            region: lead.region,
            clientType: lead.waterUse === 'agriculture' ? 'farmer' : 'individual',
            createdAt: new Date().toISOString(),
          };
          setClients((prev) => [targetClient!, ...prev]);
          setLeads((prev) =>
            prev.map((l) =>
              l.id === lead.id ? { ...l, status: 'converted', updatedAt: new Date().toISOString() } : l
            )
          );
          addLocalAuditLog(
            activeProfile.role,
            activeProfile.email,
            'LEAD_CONVERTED_CLIENT',
            'Client',
            targetClient.id,
            `Prospect ${lead.fullName} converti en client pour devis.`
          );
          setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
        }
      }

      const depth = Math.max(10, lead.estimatedDepthM || 35);
      const draftItems = [
        {
          description: `Foration rotary diamètre 140mm en terrain sédimentaire (${lead.locality})`,
          quantity: depth,
          unit: 'mètre',
          unitPrice: 40000,
        },
        {
          description: 'Tubage PVC pression alimentaire Ø125mm 16 bars avec crépines usinées',
          quantity: depth,
          unit: 'mètre',
          unitPrice: 18000,
        },
        {
          description:
            lead.energySource === 'solar'
              ? 'Générateur solaire photovoltaïque avec pompe immergée MPPT'
              : 'Électropompe immergée & coffret de protection',
          quantity: 1,
          unit: 'kit',
          unitPrice: lead.energySource === 'solar' ? 1650000 : 950000,
        },
      ];
      if (lead.requiresStorage) {
        draftItems.push({
          description: 'Cuve de stockage / château d’eau et raccordement hydraulique',
          quantity: 1,
          unit: 'forfait',
          unitPrice: 450000,
        });
      }

      setQuotePrefillDraft({
        clientId: targetClient.id,
        region: lead.region,
        projectTitle: `Forage ${lead.waterUse} ${depth}m (${lead.energySource}) — ${lead.locality}`,
        items: draftItems,
      });
      setCurrentView('admin');
      setAdminTab('quotes');
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la préparation du devis.');
    }
  };

  const handleCreateQuoteForClient = (client: Client) => {
    if (!canAccessTab(activeProfile.role, 'quotes')) return;
    setQuotePrefillDraft({
      clientId: client.id,
      region: client.region,
      projectTitle: `Forage & équipement hydraulique — ${client.company || client.fullName} (${client.address})`,
      items: [
        {
          description: `Foration rotary diamètre 140mm en terrain sédimentaire (${client.address})`,
          quantity: 35,
          unit: 'mètre',
          unitPrice: 40000,
        },
        {
          description: 'Tubage PVC pression alimentaire Ø125mm 16 bars avec crépines usinées',
          quantity: 35,
          unit: 'mètre',
          unitPrice: 18000,
        },
        {
          description: 'Générateur solaire photovoltaïque avec pompe immergée MPPT',
          quantity: 1,
          unit: 'kit',
          unitPrice: 1650000,
        },
      ],
    });
    setCurrentView('admin');
    setAdminTab('quotes');
  };

  const handleLaunchSiteFromQuote = (quote: Quote) => {
    if (!canAccessTab(activeProfile.role, 'sites')) return;
    const meterItem = quote.items.find((it) => it.unit.toLowerCase().includes('m'));
    const targetDepthM = meterItem && meterItem.quantity > 0 ? Math.round(meterItem.quantity) : 45;

    setSitePrefillDraft({
      quoteId: quote.id,
      clientId: quote.clientId,
      name: quote.projectTitle,
      region: quote.region,
      locality: quote.region,
      targetDepthM,
      notes: `Chantier ouvert depuis le devis validé ${quote.quoteNumber}.`,
    });
    setCurrentView('admin');
    setAdminTab('sites');
  };

  const handleAddQuote = async (input: {
    quoteNumber: string;
    clientId: string;
    projectTitle: string;
    region: string;
    taxRatePercent: number;
    validityDays: number;
    notes: string;
    items: Array<{ description: string; quantity: number; unit: string; unitPrice: number }>;
  }) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const created = await createQuoteDb(input, clients, currentProfile);
        setQuotes((prev) => [created, ...prev]);
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const client = clients.find((c) => c.id === input.clientId);
      const subtotal = input.items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
      const taxAmount = Math.round((subtotal * input.taxRatePercent) / 100);
      const quoteId = `q-${Date.now()}`;
      const localQuote: Quote = {
        id: quoteId,
        quoteNumber: input.quoteNumber,
        clientId: input.clientId,
        clientName: client?.fullName || 'Client',
        clientPhone: client?.phone || '',
        projectTitle: input.projectTitle,
        region: input.region,
        status: 'draft',
        subtotal,
        taxRatePercent: input.taxRatePercent,
        taxAmount,
        total: subtotal + taxAmount,
        validityDays: input.validityDays,
        notes: input.notes,
        createdBy: activeProfile.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: input.items.map((it, idx) => ({
          id: `qi-${Date.now()}-${idx}`,
          quoteId,
          description: it.description,
          quantity: it.quantity,
          unit: it.unit,
          unitPrice: it.unitPrice,
          totalPrice: it.quantity * it.unitPrice,
        })),
      };
      setQuotes((prev) => [localQuote, ...prev]);
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'QUOTE_CREATED', 'Quote', quoteId, `Création devis ${localQuote.quoteNumber}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la création du devis.');
    }
  };

  const handleUpdateQuoteStatus = async (quoteId: string, status: QuoteStatus) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateQuoteStatusDb(quoteId, status, clients, currentProfile);
        setQuotes((prev) => prev.map((q) => (q.id === quoteId ? updated : q)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setQuotes((prev) =>
        prev.map((q) => (q.id === quoteId ? { ...q, status, updatedAt: new Date().toISOString() } : q))
      );
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'QUOTE_STATUS_CHANGED', 'Quote', quoteId, `Statut du devis modifié à : ${status}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du devis.');
    }
  };

  const handleUpdateQuote = async (
    quoteId: string,
    updates: {
      clientId: string;
      projectTitle: string;
      region: string;
      taxRatePercent: number;
      validityDays: number;
      notes: string;
      items: Array<{ description: string; quantity: number; unit: string; unitPrice: number }>;
    }
  ) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateQuoteDb(quoteId, updates, clients, currentProfile);
        setQuotes((prev) => prev.map((q) => (q.id === quoteId ? updated : q)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const existing = quotes.find((q) => q.id === quoteId);
      if (existing && (existing.status === 'accepted' || existing.status === 'rejected')) {
        throw new Error(`Le devis ${existing.quoteNumber} est clôturé (${existing.status}) et ne peut plus être modifié.`);
      }

      const client = clients.find((c) => c.id === updates.clientId);
      const subtotal = updates.items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
      const taxAmount = Math.round((subtotal * updates.taxRatePercent) / 100);
      const total = subtotal + taxAmount;
      const now = new Date().toISOString();

      setQuotes((prev) =>
        prev.map((q) =>
          q.id === quoteId
            ? {
                ...q,
                clientId: updates.clientId,
                clientName: client?.fullName || q.clientName,
                clientPhone: client?.phone || q.clientPhone,
                projectTitle: updates.projectTitle,
                region: updates.region,
                taxRatePercent: updates.taxRatePercent,
                taxAmount,
                subtotal,
                total,
                validityDays: updates.validityDays,
                notes: updates.notes,
                updatedAt: now,
                items: updates.items.map((it, idx) => ({
                  id: q.items[idx]?.id || `qi-${Date.now()}-${idx}`,
                  quoteId,
                  description: it.description,
                  quantity: it.quantity,
                  unit: it.unit,
                  unitPrice: it.unitPrice,
                  totalPrice: it.quantity * it.unitPrice,
                })),
              }
            : q
        )
      );
      addLocalAuditLog(
        activeProfile.role,
        activeProfile.email,
        'QUOTE_UPDATED',
        'Quote',
        quoteId,
        `Modification devis ${existing?.quoteNumber || quoteId} (${total.toLocaleString('fr-FR')} FCFA TTC)`
      );
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la modification du devis.';
      setErpError(msg);
      throw err instanceof Error ? err : new Error(msg);
    }
  };

  const handleAddSite = async (input: {
    quoteId?: string;
    code: string;
    name: string;
    clientId: string;
    region: string;
    locality: string;
    targetDepthM: number;
    startDate: string;
    supervisorName: string;
    notes: string;
  }) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const created = await createSiteDb(input, clients, currentProfile);
        setSites((prev) => [created, ...prev]);
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const client = clients.find((c) => c.id === input.clientId);
      const localSite: Site = {
        id: `site-${Date.now()}`,
        quoteId: input.quoteId,
        clientId: input.clientId,
        code: input.code,
        name: input.name,
        clientName: client?.fullName || 'Client',
        clientPhone: client?.phone || '',
        region: input.region,
        locality: input.locality,
        status: 'scheduled',
        targetDepthM: input.targetDepthM,
        drilledDepthM: 0,
        flowRateM3h: 0,
        startDate: input.startDate,
        supervisorName: input.supervisorName,
        notes: input.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setSites((prev) => [localSite, ...prev]);
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'SITE_OPENED', 'Site', localSite.id, `Ouverture chantier ${localSite.code}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la création du chantier.');
    }
  };

  const handleUpdateSiteStatus = async (siteId: string, status: SiteStatus) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateSiteStatusDb(siteId, status, clients, currentProfile);
        setSites((prev) => prev.map((s) => (s.id === siteId ? updated : s)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setSites((prev) =>
        prev.map((s) => (s.id === siteId ? { ...s, status, updatedAt: new Date().toISOString() } : s))
      );
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'SITE_STATUS_CHANGED', 'Site', siteId, `Statut du chantier modifié à : ${status}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du chantier.');
    }
  };

  const handleAddSiteLog = async (input: {
    site: Site;
    workDone: string;
    drilledDepthTodayM: number;
    flowMeasuredM3h?: number;
    challenges?: string;
    nextSteps?: string;
  }) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const { log, updatedSite } = await addSiteLogDb(input, clients, currentProfile);
        setSiteLogs((prev) => [log, ...prev]);
        setSites((prev) => prev.map((s) => (s.id === updatedSite.id ? updatedSite : s)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const localLog: SiteLog = {
        id: `log-${Date.now()}`,
        siteId: input.site.id,
        authorName: activeProfile.name,
        logDate: new Date().toISOString().split('T')[0],
        workDone: input.workDone,
        drilledDepthTodayM: input.drilledDepthTodayM,
        flowMeasuredM3h: input.flowMeasuredM3h,
        challenges: input.challenges,
        nextSteps: input.nextSteps,
        createdAt: new Date().toISOString(),
      };
      setSiteLogs((prev) => [localLog, ...prev]);
      setSites((prev) =>
        prev.map((s) =>
          s.id === input.site.id
            ? {
                ...s,
                drilledDepthM: Math.min(s.targetDepthM, s.drilledDepthM + input.drilledDepthTodayM),
                flowRateM3h: input.flowMeasuredM3h && input.flowMeasuredM3h > 0 ? input.flowMeasuredM3h : s.flowRateM3h,
                updatedAt: new Date().toISOString(),
              }
            : s
        )
      );
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'SITE_LOG_ENTRY', 'SiteLog', localLog.id, `Journal chantier ${input.site.code}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : "Erreur lors de l'enregistrement du compte-rendu.");
    }
  };

  const handleAddPartner = async (input: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const created = await createPartnerDb(input, currentProfile);
        setPartners((prev) => [created, ...prev]);
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      const now = new Date().toISOString();
      const localPartner: Partner = { ...input, id: `part-${Date.now()}`, createdAt: now, updatedAt: now };
      setPartners((prev) => [localPartner, ...prev]);
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'PARTNER_ADDED', 'Partner', localPartner.id, `Nouveau partenaire : ${input.companyName}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la création du partenaire.');
    }
  };

  const handleUpdatePartnerStatus = async (partnerId: string, status: PartnerStatus) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updatePartnerStatusDb(partnerId, status, currentProfile);
        setPartners((prev) => prev.map((p) => (p.id === partnerId ? updated : p)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setPartners((prev) =>
        prev.map((p) => (p.id === partnerId ? { ...p, status, updatedAt: new Date().toISOString() } : p))
      );
      addLocalAuditLog(activeProfile.role, activeProfile.email, 'PARTNER_STATUS_CHANGED', 'Partner', partnerId, `Statut partenaire : ${status}`);
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du partenaire.');
    }
  };

  const handleAddExpense = async (input: {
    category: Expense['category'];
    description: string;
    amount: number;
    siteId?: string;
    paidTo: string;
    paymentMethod: Expense['paymentMethod'];
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await createExpenseDb(input, sites, currentProfile);
      setExpenses((prev) => [created, ...prev]);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const site = sites.find((s) => s.id === input.siteId);
    const localExpense: Expense = {
      id: `exp-${Date.now()}`,
      category: input.category,
      description: input.description,
      amount: input.amount,
      siteId: site?.id,
      siteName: site?.name,
      paidTo: input.paidTo,
      paymentMethod: input.paymentMethod,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [localExpense, ...prev]);
    addLocalAuditLog(activeProfile.role, activeProfile.email, 'EXPENSE_REGISTERED', 'Expense', localExpense.id, `Dépense : ${input.amount} FCFA`);
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleAddPayment = async (input: {
    quoteId?: string;
    clientId: string;
    amount: number;
    paymentMethod: Payment['paymentMethod'];
    referenceNumber: string;
    notes?: string;
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await createPaymentDb(input, quotes, clients, currentProfile);
      setPayments((prev) => [created, ...prev]);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const quote = quotes.find((q) => q.id === input.quoteId);
    const client = clients.find((c) => c.id === input.clientId);
    const localPayment: Payment = {
      id: `pay-${Date.now()}`,
      quoteId: quote?.id,
      clientId: input.clientId,
      quoteNumber: quote?.quoteNumber,
      clientName: client?.fullName || quote?.clientName || 'Client',
      amount: input.amount,
      paymentMethod: input.paymentMethod,
      referenceNumber: input.referenceNumber,
      date: new Date().toISOString().split('T')[0],
      notes: input.notes,
    };
    setPayments((prev) => [localPayment, ...prev]);
    addLocalAuditLog(activeProfile.role, activeProfile.email, 'PAYMENT_RECEIVED', 'Payment', localPayment.id, `Encaissement : ${input.amount} FCFA`);
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleUploadDocument = async (
    file: File,
    meta: { title: string; category: DocumentRecord['category']; relatedEntity: string }
  ) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await uploadDocumentDb(file, meta, currentProfile);
      setDocuments((prev) => [created, ...prev]);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const localDoc: DocumentRecord = {
      id: `doc-${Date.now()}`,
      title: meta.title,
      category: meta.category,
      relatedEntity: meta.relatedEntity,
      fileName: file.name,
      mimeType: file.type || undefined,
      fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
      uploadedBy: activeProfile.name,
      createdAt: new Date().toISOString(),
    };
    setDocuments((prev) => [localDoc, ...prev]);
    addLocalAuditLog(activeProfile.role, activeProfile.email, 'DOCUMENT_UPLOADED', 'Document', localDoc.id, `Document : ${meta.title}`);
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleDownloadDocument = async (doc: DocumentRecord) => {
    if (!isSupabaseConfigured) {
      throw new Error('Le téléchargement de fichiers chiffrés nécessite le mode Supabase Storage.');
    }
    const signedUrl = await getSignedDocumentUrl(doc);
    const link = document.createElement('a');
    link.href = signedUrl;
    link.download = doc.fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpdateProfileAccess = async (
    profileId: string,
    updates: {
      role: UserRole;
      isActive: boolean;
      title?: string;
      department?: string;
      partnerId?: string | null;
    }
  ) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const updated = await updateProfileAccessDb(profileId, updates, currentProfile);
      setProfiles((prev) => prev.map((p) => (p.id === profileId ? updated : p)));
      if (profileId === currentProfile.id) {
        setCurrentProfile(updated);
      }
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId
          ? {
              ...p,
              role: updates.role,
              isActive: updates.isActive,
              title: updates.title || '',
              department: updates.department,
              partnerId: updates.role === 'partner' ? updates.partnerId || undefined : undefined,
            }
          : p
      )
    );
    addLocalAuditLog(
      activeProfile.role,
      activeProfile.email,
      'PROFILE_ACCESS_UPDATED',
      'Profile',
      profileId,
      `Mise à jour accès utilisateur (${updates.role}, actif=${updates.isActive})`
    );
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleAddPartnerInteraction = async (input: {
    partnerId: string;
    interactionType: PartnerInteraction['interactionType'];
    summary: string;
    nextAction?: string;
    date: string;
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await createPartnerInteractionDb(input, currentProfile);
      setPartnerInteractions((prev) => [created, ...prev]);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const localInteraction: PartnerInteraction = {
      id: `pint-${Date.now()}`,
      partnerId: input.partnerId,
      authorName: activeProfile.name,
      interactionType: input.interactionType,
      summary: input.summary,
      nextAction: input.nextAction,
      date: input.date,
      createdAt: new Date().toISOString(),
    };
    setPartnerInteractions((prev) => [localInteraction, ...prev]);
    addLocalAuditLog(
      activeProfile.role,
      activeProfile.email,
      'PARTNER_INTERACTION_LOGGED',
      'PartnerInteraction',
      localInteraction.id,
      `Échange partenaire (${input.interactionType})`
    );
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleAddInventoryItem = async (input: {
    sku: string;
    name: string;
    category: string;
    unit: string;
    quantityOnHand: number;
    minThreshold: number;
    unitCost: number;
    warehouseLocation: string;
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await createInventoryItemDb(input, currentProfile);
      setInventoryItems((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const now = new Date().toISOString();
    const localItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    setInventoryItems((prev) => [...prev, localItem]);
    addLocalAuditLog(
      activeProfile.role,
      activeProfile.email,
      'INVENTORY_ITEM_CREATED',
      'InventoryItem',
      localItem.id,
      `Article ajouté : ${input.sku} (${input.name})`
    );
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleRecordStockMovement = async (input: {
    itemId: string;
    siteId?: string;
    movementType: StockMovementType;
    quantity: number;
    reason: string;
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const { movement, updatedItem } = await recordStockMovementDb(
        input,
        inventoryItems,
        sites,
        currentProfile
      );
      setStockMovements((prev) => [movement, ...prev]);
      setInventoryItems((prev) => prev.map((it) => (it.id === updatedItem.id ? updatedItem : it)));
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const item = inventoryItems.find((i) => i.id === input.itemId);
    const site = sites.find((s) => s.id === input.siteId);
    if (!item) throw new Error('Article introuvable.');
    const nextQty =
      input.movementType === 'in'
        ? item.quantityOnHand + input.quantity
        : input.movementType === 'out'
          ? item.quantityOnHand - input.quantity
          : input.quantity;
    if (nextQty < 0) throw new Error('Stock insuffisant pour cette sortie.');

    setInventoryItems((prev) =>
      prev.map((it) =>
        it.id === item.id ? { ...it, quantityOnHand: nextQty, updatedAt: new Date().toISOString() } : it
      )
    );
    const localMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      itemId: item.id,
      itemName: item.name,
      itemSku: item.sku,
      siteId: site?.id,
      siteCode: site?.code,
      movementType: input.movementType,
      quantity: input.quantity,
      reason: input.reason,
      createdAt: new Date().toISOString(),
    };
    setStockMovements((prev) => [localMovement, ...prev]);
    addLocalAuditLog(
      activeProfile.role,
      activeProfile.email,
      'STOCK_MOVEMENT_RECORDED',
      'StockMovement',
      localMovement.id,
      `Mouvement ${input.movementType} sur ${item.sku}`
    );
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleCreateSupplierOrder = async (input: {
    orderNumber: string;
    partnerId: string;
    siteId?: string;
    category: string;
    itemsSummary: string;
    amount: number;
    expectedDeliveryDate?: string;
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await createSupplierOrderDb(input, partners, sites, currentProfile);
      setSupplierOrders((prev) => [created, ...prev]);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const partner = partners.find((p) => p.id === input.partnerId);
    const site = sites.find((s) => s.id === input.siteId);
    const localOrder: SupplierOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: input.orderNumber,
      partnerId: input.partnerId,
      supplierName: partner?.companyName || 'Fournisseur',
      siteId: site?.id,
      siteCode: site?.code,
      category: input.category,
      itemsSummary: input.itemsSummary,
      amount: input.amount,
      status: 'draft',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: input.expectedDeliveryDate,
      createdAt: new Date().toISOString(),
    };
    setSupplierOrders((prev) => [localOrder, ...prev]);
    addLocalAuditLog(
      activeProfile.role,
      activeProfile.email,
      'SUPPLIER_ORDER_CREATED',
      'SupplierOrder',
      localOrder.id,
      `Bon fournisseur ${input.orderNumber}`
    );
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleUpdateSupplierOrderStatus = async (orderId: string, status: SupplierOrderStatus) => {
    setErpError(null);
    try {
      if (isSupabaseConfigured && currentProfile) {
        const updated = await updateSupplierOrderStatusDb(orderId, status, partners, sites, currentProfile);
        setSupplierOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
        const payload = await loadErpWorkspaceData();
        setAuditLogs(payload.auditLogs);
        return;
      }

      setSupplierOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      addLocalAuditLog(
        activeProfile.role,
        activeProfile.email,
        'SUPPLIER_ORDER_STATUS_CHANGED',
        'SupplierOrder',
        orderId,
        `Statut commande : ${status}`
      );
      setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
    } catch (err: unknown) {
      setErpError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la commande.');
    }
  };

  const handleAddOhadaEntry = async (input: {
    entryDate: string;
    journalCode: JournalCode;
    lines: Array<{ accountCode: string; label: string; debit: number; credit: number }>;
  }) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const created = await createOhadaDoubleEntryDb(input, accountingAccounts, currentProfile);
      setAccountingEntries((prev) => [...created, ...prev]);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    const accountsMap = new Map(accountingAccounts.map((a) => [a.code, a]));
    const now = new Date().toISOString();
    const localEntries: AccountingEntry[] = input.lines.map((line, idx) => ({
      id: `acc-${Date.now()}-${idx}`,
      entryDate: input.entryDate,
      journalCode: input.journalCode,
      accountCode: line.accountCode,
      accountLabel: accountsMap.get(line.accountCode)?.label,
      label: line.label,
      debit: line.debit,
      credit: line.credit,
      createdAt: now,
    }));
    setAccountingEntries((prev) => [...localEntries, ...prev]);
    addLocalAuditLog(
      activeProfile.role,
      activeProfile.email,
      'OHADA_ENTRY_POSTED',
      'AccountingEntry',
      localEntries[0]?.id || 'local',
      `Écriture OHADA (${input.journalCode}) : ${input.lines.length} lignes`
    );
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handleUpdateSettings = async (nextSettings: CompanySettings) => {
    setErpError(null);
    if (isSupabaseConfigured && currentProfile) {
      const updated = await updateCompanySettings(nextSettings, currentProfile);
      setSettings(updated);
      const payload = await loadErpWorkspaceData();
      setAuditLogs(payload.auditLogs);
      return;
    }

    setSettings(nextSettings);
    addLocalAuditLog(activeProfile.role, activeProfile.email, 'COMPANY_SETTINGS_UPDATED', 'CompanySettings', 'global', `Mise à jour paramètres (${nextSettings.companyName})`);
    setAuditLogs(getStoredData(LOCAL_STORAGE_KEYS.AUDIT_LOGS, DEMO_AUDIT_LOGS));
  };

  const handlePublicNavigation = (view: string) => {
    if (view === 'admin') {
      setCurrentView('admin');
      return;
    }
    setPublicActiveSection(view);
    const element = document.getElementById(view);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isAdminAuthorized = !isSupabaseConfigured || Boolean(authenticatedUserId && currentProfile && currentProfile.isActive);
  const canAccessPreview =
    import.meta.env.DEV ||
    (Boolean(authenticatedUserId && currentProfile && currentProfile.isActive) &&
      canAccessTab(activeProfile.role, 'settings'));

  if (previewDsOpen) {
    if (canAccessPreview) {
      return (
        <div className="h2-canvas min-h-dvh flex flex-col">
          <HydrogenPreviewPage onExit={closeHydrogenPreview} />
          <OfflineIndicator />
        </div>
      );
    }

    if (!isAdminAuthorized) {
      return (
        <div className="h2-canvas min-h-dvh flex flex-col">
          <AdminAuthGate
            loading={authLoading}
            authenticatedEmail={authenticatedEmail}
            profile={currentProfile}
            authError={authError}
            onRefreshProfile={() => hydrateWorkspace(authenticatedUserId, authenticatedEmail)}
            onSignOut={handleSignOut}
            onExitToPublic={closeHydrogenPreview}
          />
          <OfflineIndicator />
        </div>
      );
    }
  }

  return (
    <div className="h2-canvas min-h-dvh flex flex-col">
      {currentView === 'public' ? (
        <>
          <Navbar
            settings={settings}
            activeView={publicActiveSection}
            onNavigate={handlePublicNavigation}
            onOpenQuoteModal={() => setIsQuoteCalculatorOpen(true)}
          />

          <main className="flex-1">
            <HeroSection
              settings={settings}
              onOpenCalculator={() => setIsQuoteCalculatorOpen(true)}
              onNavigate={handlePublicNavigation}
            />

            <ServicesSection onOpenCalculator={() => setIsQuoteCalculatorOpen(true)} />

            <PricingSection onOpenCalculator={() => setIsQuoteCalculatorOpen(true)} />

            <PortfolioSection onOpenCalculator={() => setIsQuoteCalculatorOpen(true)} />

            <PartnersPublicSection
              onSubmitPartnerApplication={handlePublicPartnerSubmit}
              whatsappNumber={settings.whatsapp}
            />

            <BlogNewsSection />

            <AboutSection settings={settings} onOpenCalculator={() => setIsQuoteCalculatorOpen(true)} />

            <ContactSection
              settings={settings}
              onLeadCreated={handlePublicLeadSubmit}
              onOpenWhatsApp={(ctx) => setWhatsappModalContext(ctx || 'renseignement')}
            />
          </main>

          <Footer
            settings={settings}
            onNavigate={handlePublicNavigation}
            onOpenLegal={(type) => setLegalModalType(type)}
            onOpenQuoteModal={() => setIsQuoteCalculatorOpen(true)}
          />

          <WhatsAppFloatingButton
            whatsappNumber={settings.whatsapp}
            onOpenWhatsApp={() => setWhatsappModalContext('renseignement')}
          />
        </>
      ) : !isAdminAuthorized ? (
        <AdminAuthGate
          loading={authLoading}
          authenticatedEmail={authenticatedEmail}
          profile={currentProfile}
          authError={authError}
          onRefreshProfile={() => hydrateWorkspace(authenticatedUserId, authenticatedEmail)}
          onSignOut={handleSignOut}
          onExitToPublic={() => setCurrentView('public')}
        />
      ) : (
        <AdminLayout
          currentProfile={activeProfile}
          activeTab={adminTab}
          onSelectTab={(tab) => setAdminTab(tab)}
          onExitAdmin={() => setCurrentView('public')}
          onSignOut={handleSignOut}
          settings={settings}
          navigationData={{
            leads,
            clients,
            quotes,
            sites,
            inventoryItems,
            supplierOrders,
            partners,
            documents,
            profiles,
            auditLogs,
          }}
        >
          {erpError && (
            <H2AlertBanner
              tone="critical"
              title="Incident opérationnel ERP"
              message={erpError}
              onDismiss={() => setErpError(null)}
              className="mb-4"
            />
          )}

          {adminTab === 'dashboard' && canAccessTab(activeProfile.role, 'dashboard') && (
            <DashboardView
              leads={leads}
              quotes={quotes}
              sites={sites}
              expenses={expenses}
              payments={payments}
              partners={partners}
              auditLogs={auditLogs}
              currentProfile={activeProfile}
              onNavigateTab={(tab) => setAdminTab(tab as AdminTabId)}
              clients={clients}
              inventoryItems={inventoryItems}
              supplierOrders={supplierOrders}
              documents={documents}
              settings={settings}
              lastSyncedAt={lastSyncedAt}
              onRefreshData={handleRefreshWorkspace}
              refreshingData={refreshingWorkspace}
            />
          )}

          {adminTab === 'crm' && canAccessTab(activeProfile.role, 'crm') && (
            <LeadsCRMView
              leads={leads}
              clients={clients}
              profiles={profiles}
              currentProfile={activeProfile}
              quotes={quotes}
              sites={sites}
              payments={payments}
              documents={documents}
              auditLogs={auditLogs}
              onUpdateLeadStatus={handleUpdateLeadStatus}
              onUpdateLead={handleUpdateLead}
              onUpdateClient={handleUpdateClient}
              onAddLead={handleAddLeadStaff}
              onConvertToClient={handleConvertToClient}
              onCreateQuoteForLead={handleCreateQuoteForLead}
              onCreateQuoteForClient={handleCreateQuoteForClient}
              onNavigateTab={(tab) => setAdminTab(tab as AdminTabId)}
              currentRole={activeProfile.role}
            />
          )}

          {adminTab === 'quotes' && canAccessTab(activeProfile.role, 'quotes') && (
            <QuotesView
              quotes={quotes}
              clients={clients}
              sites={sites}
              payments={payments}
              documents={documents}
              auditLogs={auditLogs}
              settings={settings}
              onUpdateQuoteStatus={handleUpdateQuoteStatus}
              onUpdateQuote={handleUpdateQuote}
              onAddQuote={handleAddQuote}
              prefillDraft={quotePrefillDraft}
              onClearPrefill={() => setQuotePrefillDraft(null)}
              onLaunchSiteFromQuote={handleLaunchSiteFromQuote}
              currentRole={activeProfile.role}
            />
          )}

          {adminTab === 'sites' && canAccessTab(activeProfile.role, 'sites') && (
            <SitesOperationalView
              sites={sites}
              siteLogs={siteLogs}
              clients={clients}
              onUpdateSiteStatus={handleUpdateSiteStatus}
              onAddSiteLog={handleAddSiteLog}
              onAddSite={handleAddSite}
              prefillDraft={sitePrefillDraft}
              onClearPrefill={() => setSitePrefillDraft(null)}
              currentRole={activeProfile.role}
              defaultSupervisorName={activeProfile.name}
            />
          )}

          {adminTab === 'logistics' && canAccessTab(activeProfile.role, 'logistics') && (
            <LogisticsView
              inventoryItems={inventoryItems}
              stockMovements={stockMovements}
              supplierOrders={supplierOrders}
              partners={partners}
              sites={sites}
              currentRole={activeProfile.role}
              onAddInventoryItem={handleAddInventoryItem}
              onRecordStockMovement={handleRecordStockMovement}
              onCreateSupplierOrder={handleCreateSupplierOrder}
              onUpdateSupplierOrderStatus={handleUpdateSupplierOrderStatus}
            />
          )}

          {adminTab === 'finances' && canAccessTab(activeProfile.role, 'finances') && (
            <FinancesView
              expenses={expenses}
              payments={payments}
              sites={sites}
              quotes={quotes}
              clients={clients}
              accountingAccounts={accountingAccounts}
              accountingEntries={accountingEntries}
              onAddExpense={handleAddExpense}
              onAddPayment={handleAddPayment}
              onAddOhadaEntry={handleAddOhadaEntry}
              currentRole={activeProfile.role}
            />
          )}

          {adminTab === 'partners' && canAccessTab(activeProfile.role, 'partners') && (
            <PartnersAdminView
              partners={partners}
              partnerInteractions={partnerInteractions}
              onUpdatePartnerStatus={handleUpdatePartnerStatus}
              onAddPartner={handleAddPartner}
              onAddPartnerInteraction={handleAddPartnerInteraction}
              currentRole={activeProfile.role}
            />
          )}

          {adminTab === 'documents' && canAccessTab(activeProfile.role, 'documents') && (
            <DocumentsVaultView
              documents={documents}
              onUploadDocument={handleUploadDocument}
              onDownloadDocument={handleDownloadDocument}
              currentRole={activeProfile.role}
            />
          )}

          {adminTab === 'team' && canAccessTab(activeProfile.role, 'team') && (
            <TeamAccessView
              profiles={profiles}
              partners={partners}
              currentProfile={activeProfile}
              onUpdateProfileAccess={handleUpdateProfileAccess}
            />
          )}

          {adminTab === 'audit' && canAccessTab(activeProfile.role, 'audit') && (
            <AuditLogView auditLogs={auditLogs} />
          )}

          {adminTab === 'settings' && canAccessTab(activeProfile.role, 'settings') && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              currentRole={activeProfile.role}
            />
          )}
        </AdminLayout>
      )}

      <InteractiveQuoteCalculator
        isOpen={isQuoteCalculatorOpen}
        onClose={() => setIsQuoteCalculatorOpen(false)}
        onLeadCreated={handlePublicLeadSubmit}
        companyPhone={settings.phone}
        companyWhatsapp={settings.whatsapp}
      />

      <WhatsAppContactModal
        isOpen={whatsappModalContext !== null}
        initialContext={whatsappModalContext || 'renseignement'}
        whatsappNumber={settings.whatsapp}
        onClose={() => setWhatsappModalContext(null)}
        onLeadCreated={handlePublicLeadSubmit}
      />

      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
        settings={settings}
      />

      {import.meta.env.DEV && (
        <aside
          aria-label="Aperçu du Design System HYDROGEN 2037"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-40 no-print"
        >
          <button
            type="button"
            onClick={openHydrogenPreview}
            style={{
              backgroundColor: 'var(--h2-surface-1)',
              color: 'var(--h2-accent-primary)',
              borderColor: 'var(--h2-border-strong)',
              boxShadow: 'var(--h2-shadow-md)',
            }}
            className="h2-focus-ring inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold border backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Design System 2037</span>
          </button>
        </aside>
      )}

      <OfflineIndicator />
    </div>
  );
}
