-- ==============================================================================
-- ADAMA TOURÉ MINI FORAGE & SOLUTIONS HYDRAULIQUES — SÉNÉGAL
-- MIGRATION 001 : SCHÉMA COMPLET POSTGRESQL & ROW LEVEL SECURITY (SUPABASE)
-- ==============================================================================

-- 1. EXTENSIONS NÉCESSAIRES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS DE DOMAINE
CREATE TYPE user_role_type AS ENUM (
  'director',
  'tech_manager',
  'sales',
  'accountant',
  'partner'
);

CREATE TYPE lead_status_type AS ENUM (
  'new',
  'contacted',
  'quoted',
  'converted',
  'lost'
);

CREATE TYPE quote_status_type AS ENUM (
  'draft',
  'sent',
  'negotiation',
  'accepted',
  'rejected'
);

CREATE TYPE site_status_type AS ENUM (
  'scheduled',
  'drilling',
  'casing',
  'pumping_test',
  'completed',
  'paused'
);

CREATE TYPE partner_status_type AS ENUM (
  'prospect',
  'under_review',
  'verified',
  'contracted'
);

CREATE TYPE payment_method_type AS ENUM (
  'wave',
  'orange_money',
  'bank_transfer',
  'check',
  'cash'
);

-- 3. TABLE DES PARAMÈTRES D'ENTREPRISE (CONFIGURABLE)
CREATE TABLE IF NOT EXISTS company_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL DEFAULT 'Adama Touré Mini Forage & Solutions Hydrauliques',
  tagline TEXT NOT NULL DEFAULT 'Ingénierie de l''eau, forages productifs et pompage solaire au Sénégal',
  director_name VARCHAR(150) NOT NULL DEFAULT 'Adama Touré',
  phone VARCHAR(50) NOT NULL DEFAULT '+221 77 345 67 89',
  whatsapp VARCHAR(50) NOT NULL DEFAULT '+221774709718',
  email VARCHAR(150) NOT NULL DEFAULT 'contact@adamatoure-forage.sn',
  address_dakar TEXT NOT NULL DEFAULT 'Route des Almadies / Yoff, Dakar, Sénégal',
  address_thies TEXT NOT NULL DEFAULT 'Quartier Som, Route de Dakar, Thiès, Sénégal',
  rccm VARCHAR(100) NOT NULL DEFAULT 'SN.THS.2023.A.7050',
  ninea VARCHAR(100) NOT NULL DEFAULT '010841022',
  currency VARCHAR(10) NOT NULL DEFAULT 'FCFA',
  vat_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 18.00,
  banner_notice TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABLE DES PROFILS UTILISATEURS LIÉE À AUTH.USERS
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(50),
  role user_role_type NOT NULL DEFAULT 'sales',
  title VARCHAR(150),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLE DES PROSPECTS & DEMANDES DE DEVIS (CRM ACQUISITION)
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150),
  region VARCHAR(100) NOT NULL,
  locality VARCHAR(150) NOT NULL,
  water_use VARCHAR(50) NOT NULL, -- domestic, agriculture, livestock, industrial
  estimated_depth_m NUMERIC(6,2) NOT NULL DEFAULT 30,
  energy_source VARCHAR(50) NOT NULL DEFAULT 'solar',
  requires_storage BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  status lead_status_type NOT NULL DEFAULT 'new',
  source VARCHAR(50) NOT NULL DEFAULT 'website',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABLE DES CLIENTS
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  full_name VARCHAR(150) NOT NULL,
  company VARCHAR(150),
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150),
  address TEXT NOT NULL,
  region VARCHAR(100) NOT NULL,
  client_type VARCHAR(50) NOT NULL DEFAULT 'individual',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. TABLE DES DEVIS COMMERCIAUX
CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_number VARCHAR(50) NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  project_title VARCHAR(255) NOT NULL,
  region VARCHAR(100) NOT NULL,
  status quote_status_type NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(15,2) NOT NULL DEFAULT 0,
  tax_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 18.00,
  tax_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  total NUMERIC(15,2) NOT NULL DEFAULT 0,
  validity_days INTEGER NOT NULL DEFAULT 30,
  notes TEXT,
  created_by VARCHAR(150),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. LIGNES DÉTAILLÉES DE DEVIS
CREATE TABLE IF NOT EXISTS quote_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1,
  unit VARCHAR(50) NOT NULL DEFAULT 'mètre',
  unit_price NUMERIC(15,2) NOT NULL DEFAULT 0,
  total_price NUMERIC(15,2) NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. TABLE DES CHANTIERS DE FORAGE & HYDRAULIQUE
CREATE TABLE IF NOT EXISTS sites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES quotes(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  region VARCHAR(100) NOT NULL,
  locality VARCHAR(150) NOT NULL,
  status site_status_type NOT NULL DEFAULT 'scheduled',
  target_depth_m NUMERIC(6,2) NOT NULL DEFAULT 40,
  drilled_depth_m NUMERIC(6,2) NOT NULL DEFAULT 0,
  flow_rate_m3h NUMERIC(6,2) NOT NULL DEFAULT 0,
  water_level_m NUMERIC(6,2),
  start_date DATE NOT NULL,
  completion_date DATE,
  supervisor_name VARCHAR(150) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. JOURNAL DES INTERVENTIONS & AVANCEMENTS SUR CHANTIER
CREATE TABLE IF NOT EXISTS site_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  author_name VARCHAR(150) NOT NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  work_done TEXT NOT NULL,
  drilled_depth_today_m NUMERIC(6,2) DEFAULT 0,
  flow_measured_m3h NUMERIC(6,2),
  challenges TEXT,
  next_steps TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. REGISTRE DES PARTENAIRES & QUALIFICATIONS
CREATE TABLE IF NOT EXISTS partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL, -- equipment_supplier, agri_coop, study_office, ngo_institution
  contact_person VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  region VARCHAR(100) NOT NULL,
  status partner_status_type NOT NULL DEFAULT 'prospect',
  verified_qualifications BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  contract_ref VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. DÉPENSES OPÉRATIONNELLES (CARBURANT, MATÉRIAUX, MAIN D'OEUVRE)
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
  category VARCHAR(50) NOT NULL, -- fuel, casing_pipes, labor, transport, analysis_lab
  description TEXT NOT NULL,
  amount NUMERIC(15,2) NOT NULL,
  paid_to VARCHAR(150) NOT NULL,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'wave',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 13. PAIEMENTS CLIENTS ENCAISSÉS
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES quotes(id) ON DELETE SET NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  amount NUMERIC(15,2) NOT NULL,
  payment_method payment_method_type NOT NULL DEFAULT 'wave',
  reference_number VARCHAR(100) NOT NULL,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 14. DOCUMENTS ET RAPPORTS
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL, -- contract, hydrogeology_study, water_analysis, drilling_log
  related_entity VARCHAR(150),
  file_url TEXT NOT NULL,
  file_size_kb INTEGER NOT NULL DEFAULT 0,
  uploaded_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 15. JOURNAL D'AUDIT SÉCURISÉ (IMMUTABLE)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_email VARCHAR(150) NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  details TEXT NOT NULL
);

-- INDEX POUR LES PERFORMANCES
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_region ON leads(region);
CREATE INDEX IF NOT EXISTS idx_quotes_client_id ON quotes(client_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_sites_status ON sites(status);
CREATE INDEX IF NOT EXISTS idx_sites_region ON sites(region);
CREATE INDEX IF NOT EXISTS idx_site_logs_site_id ON site_logs(site_id);
CREATE INDEX IF NOT EXISTS idx_expenses_site_id ON expenses(site_id);
CREATE INDEX IF NOT EXISTS idx_payments_quote_id ON payments(quote_id);
CREATE INDEX IF NOT EXISTS idx_partners_status ON partners(status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- ==============================================================================
-- 16. POLITIQUES ROW LEVEL SECURITY (RLS)
-- ==============================================================================

-- Activation RLS sur toutes les tables
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Politiques de lecture publique nécessaires
CREATE POLICY "Public can view company settings" ON company_settings
  FOR SELECT USING (true);

-- Permettre la soumission publique de demandes de devis / prospects
CREATE POLICY "Public can submit leads" ON leads
  FOR INSERT WITH CHECK (true);

-- Accès complet aux utilisateurs authentifiés internes
CREATE POLICY "Authenticated staff can view profiles" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage leads" ON leads
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage clients" ON clients
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage quotes" ON quotes
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage quote items" ON quote_items
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage sites" ON sites
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage site logs" ON site_logs
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage partners" ON partners
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage expenses" ON expenses
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage payments" ON payments
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can manage documents" ON documents
  FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated staff can read audit logs" ON audit_logs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated staff can insert audit logs" ON audit_logs
  FOR INSERT TO authenticated WITH CHECK (true);
