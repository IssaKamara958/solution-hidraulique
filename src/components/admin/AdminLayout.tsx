/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileSpreadsheet, 
  HardHat, 
  Banknote, 
  Handshake, 
  FolderArchive, 
  History, 
  Settings, 
  ArrowLeft, 
  Database,
  Menu,
  X,
  UserCheck
} from 'lucide-react';
import { UserProfile, UserRole, CompanySettings } from '../../types';
import { isSupabaseConfigured } from '../../services/supabase';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { IMAGES } from '../../assets/images';

interface AdminLayoutProps {
  currentProfile: UserProfile;
  profiles: UserProfile[];
  onSelectRole: (role: UserRole) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onExitAdmin: () => void;
  settings: CompanySettings;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentProfile,
  onSelectRole,
  activeTab,
  onSelectTab,
  onExitAdmin,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['director', 'tech_manager', 'sales', 'accountant', 'partner'] },
    { id: 'crm', label: 'CRM & Prospects', icon: Users, roles: ['director', 'sales'] },
    { id: 'quotes', label: 'Devis & Facturation', icon: FileSpreadsheet, roles: ['director', 'sales', 'accountant'] },
    { id: 'sites', label: 'Chantiers & Forages', icon: HardHat, roles: ['director', 'tech_manager'] },
    { id: 'finances', label: 'Finances & Dépenses', icon: Banknote, roles: ['director', 'accountant'] },
    { id: 'partners', label: 'Réseau Partenaires', icon: Handshake, roles: ['director', 'sales', 'partner'] },
    { id: 'documents', label: 'Documents & Contrats', icon: FolderArchive, roles: ['director', 'tech_manager', 'sales', 'accountant', 'partner'] },
    { id: 'audit', label: "Journal d'Audit", icon: History, roles: ['director'] },
    { id: 'settings', label: 'Paramètres Entreprise', icon: Settings, roles: ['director'] },
  ];

  const allowedNavItems = navItems.filter(item => item.roles.includes(currentProfile.role));
  const initials = currentProfile.name.split(' ').map(n => n[0]).join('');

  return (
    <div className="min-h-dvh bg-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Top Admin Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 pt-[env(safe-area-inset-top)] no-print">
        <div className="px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Brand & Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu ERP' : 'Ouvrir le menu ERP'}
              className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 text-slate-300 hover:text-white shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0 shadow-xs">
                <img
                  src={IMAGES.brandLogoMark}
                  alt="Logo Adama Touré ERP"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-sm sm:text-base font-bold text-white tracking-tight whitespace-nowrap truncate">
                <span className="sm:hidden">AT</span>
                <span className="hidden sm:inline">Adama Touré</span>{' '}
                <span className="text-teal-400">ERP</span>
              </span>
              <span className="hidden md:inline-block text-slate-500 font-mono text-xs">/</span>
              <span className="hidden md:inline-block text-xs text-slate-400 font-medium truncate">
                Système de Gestion Opérationnelle
              </span>
            </div>
          </div>

          {/* Right Controls: Database Mode, Role Switcher & Exit */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            
            {/* Database indicator */}
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs shrink-0">
              <Database className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-slate-300 text-[11px] whitespace-nowrap">
                {isSupabaseConfigured ? 'Supabase Connecté' : 'Moteur Local Persistant'}
              </span>
            </div>

            {/* Role Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 rounded-lg px-2 min-h-[40px] min-w-0">
              <UserCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <select
                value={currentProfile.role}
                onChange={(e) => onSelectRole(e.target.value as UserRole)}
                aria-label="Sélectionner le rôle utilisateur"
                className="bg-transparent text-xs text-white font-medium focus:outline-none cursor-pointer max-w-[125px] sm:max-w-[200px] lg:max-w-none truncate"
                title="Changer de profil d'utilisateur pour tester les permissions RLS"
              >
                <option value="director" className="bg-slate-900 text-white">Adama Touré (Directeur Général)</option>
                <option value="tech_manager" className="bg-slate-900 text-white">Moussa Diouf (Chef Chantiers)</option>
                <option value="sales" className="bg-slate-900 text-white">Awa Ndiaye (Commerciale &amp; Devis)</option>
                <option value="accountant" className="bg-slate-900 text-white">Babacar Sarr (Comptable &amp; Trésorier)</option>
                <option value="partner" className="bg-slate-900 text-white">Abdoulaye Diallo (Partenaire Invité)</option>
              </select>
            </div>

            {/* Exit to Public Website */}
            <button
              type="button"
              onClick={onExitAdmin}
              aria-label="Retour au site public"
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Site Public</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Workspace with Sidebar and Content View */}
      <div className="flex-1 flex min-w-0">
        
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between shrink-0 no-print">
          <div className="p-4 space-y-1">
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Navigation ERP
            </div>
            {allowedNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 min-h-[42px] py-2.5 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 font-semibold border border-teal-200/80 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* User Profile & PWA Install Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-3">
            <PWAInstallButton variant="sidebar" />
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {currentProfile.name}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {currentProfile.title}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs flex no-print"
            onClick={() => setMobileMenuOpen(false)}
          >
            <nav
              aria-label="Menu ERP mobile"
              className="w-72 max-w-[84vw] h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 space-y-1">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={IMAGES.brandLogoMark}
                      alt="Logo Adama Touré ERP"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 object-contain shrink-0"
                    />
                    <span className="font-bold text-sm text-slate-900 truncate">
                      Adama Touré <span className="text-teal-600">ERP</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Fermer le menu ERP"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {allowedNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 min-h-[44px] py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-teal-50 text-teal-800 font-semibold border border-teal-200/80'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3">
                <PWAInstallButton variant="sidebar" className="min-h-[44px]" />
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {currentProfile.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {currentProfile.title}
                    </div>
                  </div>
                </div>
              </div>
            </nav>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="max-w-7xl mx-auto min-w-0">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
};
