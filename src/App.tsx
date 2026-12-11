/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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
  Expense, 
  Payment, 
  DocumentRecord, 
  AuditLogEntry,
  QuoteStatus,
  SiteStatus,
  PartnerStatus,
  LeadStatus
} from './types';
import { 
  INITIAL_COMPANY_SETTINGS, 
  INITIAL_PROFILES, 
  INITIAL_LEADS, 
  INITIAL_CLIENTS, 
  INITIAL_QUOTES, 
  INITIAL_SITES, 
  INITIAL_SITE_LOGS, 
  INITIAL_PARTNERS, 
  INITIAL_EXPENSES, 
  INITIAL_PAYMENTS, 
  INITIAL_DOCUMENTS, 
  INITIAL_AUDIT_LOGS,
  getStoredData,
  saveStoredData,
  addAuditLog
} from './services/store';

// Public Components
import { Navbar } from './components/public/Navbar';
import { HeroSection } from './components/public/HeroSection';
import { ServicesSection } from './components/public/ServicesSection';
import { PricingSection } from './components/public/PricingSection';
import { PortfolioSection } from './components/public/PortfolioSection';
import { PartnersPublicSection } from './components/public/PartnersPublicSection';
import { BlogNewsSection } from './components/public/BlogNewsSection';
import { AboutSection } from './components/public/AboutSection';
import { ContactSection } from './components/public/ContactSection';
import { InteractiveQuoteCalculator } from './components/public/InteractiveQuoteCalculator';
import { WhatsAppFloatingButton } from './components/public/WhatsAppFloatingButton';
import { LegalModal } from './components/public/LegalModal';
import { Footer } from './components/public/Footer';

// Admin ERP Components
import { AdminLayout } from './components/admin/AdminLayout';
import { DashboardView } from './components/admin/DashboardView';
import { LeadsCRMView } from './components/admin/LeadsCRMView';
import { QuotesView } from './components/admin/QuotesView';
import { SitesOperationalView } from './components/admin/SitesOperationalView';
import { FinancesView } from './components/admin/FinancesView';
import { PartnersAdminView } from './components/admin/PartnersAdminView';
import { DocumentsVaultView } from './components/admin/DocumentsVaultView';
import { AuditLogView } from './components/admin/AuditLogView';
import { SettingsView } from './components/admin/SettingsView';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<'public' | 'admin'>('public');
  const [publicActiveSection, setPublicActiveSection] = useState<string>('home');
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [isQuoteCalculatorOpen, setIsQuoteCalculatorOpen] = useState<boolean>(false);
  const [legalModalType, setLegalModalType] = useState<'mentions' | 'privacy' | null>(null);

  // Persistent Domain States
  const [settings, setSettings] = useState<CompanySettings>(() => 
    getStoredData('at_settings_v2', INITIAL_COMPANY_SETTINGS)
  );

  const [currentRole, setCurrentRole] = useState<UserRole>(() => 
    getStoredData('at_current_role_v1', 'director')
  );

  const [leads, setLeads] = useState<Lead[]>(() => 
    getStoredData('at_leads_v1', INITIAL_LEADS)
  );

  const [clients, setClients] = useState<Client[]>(() => 
    getStoredData('at_clients_v1', INITIAL_CLIENTS)
  );

  const [quotes, setQuotes] = useState<Quote[]>(() => 
    getStoredData('at_quotes_v1', INITIAL_QUOTES)
  );

  const [sites, setSites] = useState<Site[]>(() => 
    getStoredData('at_sites_v1', INITIAL_SITES)
  );

  const [siteLogs, setSiteLogs] = useState<SiteLog[]>(() => 
    getStoredData('at_site_logs_v1', INITIAL_SITE_LOGS)
  );

  const [partners, setPartners] = useState<Partner[]>(() => 
    getStoredData('at_partners_v1', INITIAL_PARTNERS)
  );

  const [expenses, setExpenses] = useState<Expense[]>(() => 
    getStoredData('at_expenses_v1', INITIAL_EXPENSES)
  );

  const [payments, setPayments] = useState<Payment[]>(() => 
    getStoredData('at_payments_v1', INITIAL_PAYMENTS)
  );

  const [documents, setDocuments] = useState<DocumentRecord[]>(() => 
    getStoredData('at_documents_v1', INITIAL_DOCUMENTS)
  );

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => 
    getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS)
  );

  // Save changes to localStorage
  useEffect(() => { saveStoredData('at_settings_v2', settings); }, [settings]);
  useEffect(() => { saveStoredData('at_current_role_v1', currentRole); }, [currentRole]);
  useEffect(() => { saveStoredData('at_leads_v1', leads); }, [leads]);
  useEffect(() => { saveStoredData('at_clients_v1', clients); }, [clients]);
  useEffect(() => { saveStoredData('at_quotes_v1', quotes); }, [quotes]);
  useEffect(() => { saveStoredData('at_sites_v1', sites); }, [sites]);
  useEffect(() => { saveStoredData('at_site_logs_v1', siteLogs); }, [siteLogs]);
  useEffect(() => { saveStoredData('at_partners_v1', partners); }, [partners]);
  useEffect(() => { saveStoredData('at_expenses_v1', expenses); }, [expenses]);
  useEffect(() => { saveStoredData('at_payments_v1', payments); }, [payments]);
  useEffect(() => { saveStoredData('at_documents_v1', documents); }, [documents]);
  useEffect(() => { saveStoredData('at_audit_logs_v1', auditLogs); }, [auditLogs]);

  // Current active profile
  const currentProfile = INITIAL_PROFILES.find(p => p.role === currentRole) || INITIAL_PROFILES[0];

  // Handlers
  const handleLeadCreated = (newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
    // Also refresh audit logs
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleUpdateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status, updatedAt: new Date().toISOString() } : l));
    addAuditLog(currentRole, currentProfile.email, 'LEAD_STATUS_UPDATED', 'Lead', leadId, `Statut prospect modifié à : ${status}`);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleConvertToClient = (lead: Lead) => {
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

    setClients(prev => [newClient, ...prev]);
    handleUpdateLeadStatus(lead.id, 'converted');
    addAuditLog(currentRole, currentProfile.email, 'LEAD_CONVERTED_CLIENT', 'Client', newClient.id, `Prospect ${lead.fullName} converti en Client.`);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleCreateQuoteForLead = (lead: Lead) => {
    setCurrentView('admin');
    setAdminTab('quotes');
  };

  const handleAddQuote = (newQuote: Quote) => {
    setQuotes(prev => [newQuote, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleUpdateQuoteStatus = (quoteId: string, status: QuoteStatus) => {
    setQuotes(prev => prev.map(q => q.id === quoteId ? { ...q, status, updatedAt: new Date().toISOString() } : q));
    addAuditLog(currentRole, currentProfile.email, 'QUOTE_STATUS_CHANGED', 'Quote', quoteId, `Statut du devis modifié à : ${status}`);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleAddSite = (newSite: Site) => {
    setSites(prev => [newSite, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleUpdateSiteStatus = (siteId: string, status: SiteStatus) => {
    setSites(prev => prev.map(s => s.id === siteId ? { ...s, status, updatedAt: new Date().toISOString() } : s));
    addAuditLog(currentRole, currentProfile.email, 'SITE_STATUS_CHANGED', 'Site', siteId, `Statut du chantier modifié à : ${status}`);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleAddSiteLog = (newLog: SiteLog) => {
    setSiteLogs(prev => [newLog, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleAddPartner = (newPartner: Partner) => {
    setPartners(prev => [newPartner, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleUpdatePartnerStatus = (partnerId: string, status: PartnerStatus) => {
    setPartners(prev => prev.map(p => p.id === partnerId ? { ...p, status, updatedAt: new Date().toISOString() } : p));
    addAuditLog(currentRole, currentProfile.email, 'PARTNER_STATUS_CHANGED', 'Partner', partnerId, `Statut partenaire mis à jour : ${status}`);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleAddExpense = (newExpense: Expense) => {
    setExpenses(prev => [newExpense, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleAddPayment = (newPayment: Payment) => {
    setPayments(prev => [newPayment, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
  };

  const handleAddDocument = (newDoc: DocumentRecord) => {
    setDocuments(prev => [newDoc, ...prev]);
    setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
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

  return (
    <div className="min-h-dvh flex flex-col bg-white">
      
      {currentView === 'public' ? (
        <>
          {/* Public Top Navbar following 3-Zone Contract */}
          <Navbar
            settings={settings}
            activeView={publicActiveSection}
            onNavigate={handlePublicNavigation}
            onOpenQuoteModal={() => setIsQuoteCalculatorOpen(true)}
          />

          <main className="flex-1">
            {/* Hero Section */}
            <HeroSection
              settings={settings}
              onOpenCalculator={() => setIsQuoteCalculatorOpen(true)}
              onNavigate={handlePublicNavigation}
            />

            {/* Services Section with Bento Grid */}
            <ServicesSection
              onOpenCalculator={() => setIsQuoteCalculatorOpen(true)}
            />

            {/* Pricing Section with Transparent FCFA matrix */}
            <PricingSection
              onOpenCalculator={() => setIsQuoteCalculatorOpen(true)}
            />

            {/* Portfolio Section with verified photographic assets */}
            <PortfolioSection
              onOpenCalculator={() => setIsQuoteCalculatorOpen(true)}
            />

            {/* Partners Public Showcase and Application Flow */}
            <PartnersPublicSection
              onPartnerCreated={handleAddPartner}
            />

            {/* Technical Articles & Water Engineering Advice */}
            <BlogNewsSection />

            {/* About Entrepreneur Adama Touré & Vision */}
            <AboutSection
              settings={settings}
              onOpenCalculator={() => setIsQuoteCalculatorOpen(true)}
            />

            {/* Contact Section */}
            <ContactSection
              settings={settings}
              onLeadCreated={handleLeadCreated}
            />
          </main>

          {/* Quiet Footer */}
          <Footer
            settings={settings}
            onNavigate={handlePublicNavigation}
            onOpenLegal={(type) => setLegalModalType(type)}
            onOpenQuoteModal={() => setIsQuoteCalculatorOpen(true)}
          />

          {/* Floating WhatsApp Action Button */}
          <WhatsAppFloatingButton
            whatsappNumber={settings.whatsapp}
          />
        </>
      ) : (
        /* Admin Operational ERP Suite */
        <AdminLayout
          currentProfile={currentProfile}
          profiles={INITIAL_PROFILES}
          onSelectRole={(r) => setCurrentRole(r)}
          activeTab={adminTab}
          onSelectTab={(tab) => setAdminTab(tab)}
          onExitAdmin={() => setCurrentView('public')}
          settings={settings}
        >
          {adminTab === 'dashboard' && (
            <DashboardView
              leads={leads}
              quotes={quotes}
              sites={sites}
              expenses={expenses}
              payments={payments}
              partners={partners}
              auditLogs={auditLogs}
              currentProfile={currentProfile}
              onNavigateTab={(tab) => setAdminTab(tab)}
            />
          )}

          {adminTab === 'crm' && (
            <LeadsCRMView
              leads={leads}
              clients={clients}
              onUpdateLeadStatus={handleUpdateLeadStatus}
              onAddLead={handleLeadCreated}
              onConvertToClient={handleConvertToClient}
              onCreateQuoteForLead={handleCreateQuoteForLead}
              currentRole={currentRole}
            />
          )}

          {adminTab === 'quotes' && (
            <QuotesView
              quotes={quotes}
              clients={clients}
              settings={settings}
              onUpdateQuoteStatus={handleUpdateQuoteStatus}
              onAddQuote={handleAddQuote}
              currentRole={currentRole}
            />
          )}

          {adminTab === 'sites' && (
            <SitesOperationalView
              sites={sites}
              siteLogs={siteLogs}
              clients={clients}
              onUpdateSiteStatus={handleUpdateSiteStatus}
              onAddSiteLog={handleAddSiteLog}
              onAddSite={handleAddSite}
              currentRole={currentRole}
            />
          )}

          {adminTab === 'finances' && (
            <FinancesView
              expenses={expenses}
              payments={payments}
              sites={sites}
              quotes={quotes}
              onAddExpense={handleAddExpense}
              onAddPayment={handleAddPayment}
              currentRole={currentRole}
            />
          )}

          {adminTab === 'partners' && (
            <PartnersAdminView
              partners={partners}
              onUpdatePartnerStatus={handleUpdatePartnerStatus}
              onAddPartner={handleAddPartner}
              currentRole={currentRole}
            />
          )}

          {adminTab === 'documents' && (
            <DocumentsVaultView
              documents={documents}
              onAddDocument={handleAddDocument}
              currentRole={currentRole}
            />
          )}

          {adminTab === 'audit' && (
            <AuditLogView
              auditLogs={auditLogs}
            />
          )}

          {adminTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={(newSettings) => {
                setSettings(newSettings);
                setAuditLogs(getStoredData('at_audit_logs_v1', INITIAL_AUDIT_LOGS));
              }}
              currentRole={currentRole}
            />
          )}
        </AdminLayout>
      )}

      {/* Multi-step Interactive Quote Calculator Modal */}
      <InteractiveQuoteCalculator
        isOpen={isQuoteCalculatorOpen}
        onClose={() => setIsQuoteCalculatorOpen(false)}
        onLeadCreated={(lead) => {
          handleLeadCreated(lead);
        }}
        companyPhone={settings.phone}
        companyWhatsapp={settings.whatsapp}
      />

      {/* Legal & Privacy CDP Modals */}
      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
        settings={settings}
      />

      {/* Offline Connectivity Indicator (PWA) */}
      <OfflineIndicator />

    </div>
  );
}
