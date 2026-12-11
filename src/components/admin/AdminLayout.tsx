/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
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
  ShieldCheck, 
  Database,
  Menu,
  X,
  UserCheck
} from 'lucide-react';
import { UserProfile, UserRole, CompanySettings } from '../../types';
import { isSupabaseConfigured } from '../../services/supabase';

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
  profiles,
  onSelectRole,
  activeTab,
  onSelectTab,
  onExitAdmin,
  settings,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['director', 'tech_manager', 'sales', 'accountant', 'partner'] },
    { id: 'crm', label: 'CRM & Prospects', icon: Users, roles: ['director', 'sales'] },
    { id: 'quotes', label: 'Devis & Facturation', icon: FileSpreadsheet, roles: ['director', 'sales', 'accountant'] },
    { id: 'sites', label: 'Chantiers & Forages', icon: HardHat, roles: ['director', 'tech_manager'] },
    { id: 'finances', label: 'Finances & Dépenses', icon: Banknote, roles: ['director', 'accountant'] },
    { id: 'partners', label: 'Réseau Partenaires', icon: Handshake, roles: ['director', 'sales', 'partner'] },
    { id: 'documents', label: 'Documents & Contrats', icon: FolderArchive, roles: ['director', 'tech_manager', 'sales', 'accountant', 'partner'] },
    { id: 'audit', label: 'Journal d\'Audit', icon: History, roles: ['director'] },
    { id: 'settings', label: 'Paramètres Entreprise', icon: Settings, roles: ['director'] },
  ];

  const allowedNavItems = navItems.filter(item => item.roles.includes(currentProfile.role));

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Top Admin Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand & Breadcrumb */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-3">
              <span className="text-base font-bold text-white tracking-tight">
                Adama Touré <span className="text-teal-400">ERP</span>
              </span>
              <span className="hidden sm:inline-block text-slate-500 font-mono text-xs">/</span>
              <span className="hidden sm:inline-block text-xs text-slate-400 font-medium">
                Système de Gestion Opérationnelle
              </span>
            </div>
          </div>

          {/* Right Controls: Database Mode, Role Switcher & Exit */}
          <div className="flex items-center gap-3">
            
            {/* Database indicator */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs">
              <Database className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-slate-300 text-[11px]">
                {isSupabaseConfigured ? 'Supabase Connecté' : 'Moteur Local Persistant'}
              </span>
            </div>

            {/* Role Switcher (Simulate / Test Roles) */}
            <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-lg p-1">
              <UserCheck className="w-3.5 h-3.5 text-teal-400 ml-1.5 shrink-0" />
              <select
                value={currentProfile.role}
                onChange={(e) => onSelectRole(e.target.value as UserRole)}
                className="bg-transparent text-xs text-white font-medium focus:outline-none pr-2 cursor-pointer"
                title="Changer de profil d'utilisateur pour tester les permissions RLS"
              >
                <option value="director" className="bg-slate-900 text-white">Adama Touré (Directeur Général)</option>
                <option value="tech_manager" className="bg-slate-900 text-white">Moussa Diouf (Chef Chantiers)</option>
                <option value="sales" className="bg-slate-900 text-white">Awa Ndiaye (Commerciale & Devis)</option>
                <option value="accountant" className="bg-slate-900 text-white">Babacar Sarr (Comptable & Trésorier)</option>
                <option value="partner" className="bg-slate-900 text-white">Abdoulaye Diallo (Partenaire Invité)</option>
              </select>
            </div>

            {/* Exit to Public Website */}
            <button
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Site Public</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Workspace with Sidebar and Content View */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between shrink-0">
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
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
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

          {/* User Profile Mini Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                {currentProfile.name.split(' ').map(n => n[0]).join('')}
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

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/60 flex">
            <div className="w-64 bg-white p-4 space-y-1 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3">
                  <span className="font-bold text-sm text-slate-900">Menu ERP</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {allowedNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-left cursor-pointer ${
                        isActive ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
};
