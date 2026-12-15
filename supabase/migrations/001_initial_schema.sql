-- ==============================================================================
-- ADAMA TOURÉ MINI FORAGE & SOLUTIONS HYDRAULIQUES — SÉNÉGAL
-- MIGRATION 001 : SCHÉMA PRODUCTION COMPLET POSTGRESQL, RBAC 14 RÔLES,
--                 COMPTABILITÉ OHADA, LOGISTIQUE, AUDIT IMMUTABLE & STORAGE
-- ==============================================================================

-- 1. EXTENSIONS NÉCESSAIRES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS DE DOMAINE (14 RÔLES RBAC + STATUTS MÉTIER)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role_type') THEN
    CREATE TYPE user_role_type AS ENUM (
      'super_admin',
      'director',
      'deputy_director',
      'daf',
      'accountant',
      'sales_manager',
      'sales',
      'tech_manager',
      'site_supervisor',
      'driller',
      'logistics_stock',
      'hr_manager',
      'auditor',
      'partner'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_status_type') THEN
    CREATE TYPE lead_status_type AS ENUM ('new', 'contacted', 'quoted', 'converted', 'lost');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'quote_status_type') THEN
    CREATE TYPE quote_status_type AS ENUM ('draft', 'sent', 'negotiation', 'accepted', 'rejected');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'site_status_type') THEN
    CREATE TYPE site_status_type AS ENUM ('scheduled', 'drilling', 'casing', 'pumping_test', 'completed', 'paused');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'partner_status_type') THEN
    CREATE TYPE partner_status_type AS ENUM ('prospect', 'under_review', 'verified', 'contracted');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_method_type') THEN
    CREATE TYPE payment_method_type AS ENUM ('wave', 'orange_money', 'bank_transfer', 'check', 'cash');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'supplier_order_status_type') THEN
    CREATE TYPE supplier_order_status_type AS ENUM ('draft', 'ordered', 'received', 'paid', 'cancelled');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stock_movement_type') THEN
    CREATE TYPE stock_movement_type AS ENUM ('in', 'out', 'adjustment');
  END IF;
END $$;

-- 3. TABLE DES PARAMÈTRES ENTREPRISE (SINGLETON)
CREATE TABLE IF NOT EXISTS public.company_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  singleton_key BOOLEAN NOT NULL DEFAULT TRUE UNIQUE CHECK (singleton_key = TRUE),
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
  timezone VARCHAR(50) NOT NULL DEFAULT 'Africa/Dakar',
  vat_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 18.00 CHECK (vat_rate_percent >= 0 AND vat_rate_percent <= 100),
  banner_notice TEXT NOT NULL DEFAULT 'Interventions rapides sur les axes Dakar, Thiès, Mbour, Fatick, Louga et Saint-Louis.',
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PARTENAIRES (CRÉÉS AVANT PROFILES POUR LIEN PORTAIL PARTENAIRE)
CREATE TABLE IF NOT EXISTS public.partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('equipment_supplier', 'agri_coop', 'study_office', 'ngo_institution', 'drilling_artisan')),
  contact_person VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  region VARCHAR(100) NOT NULL,
  status partner_status_type NOT NULL DEFAULT 'prospect',
  verified_qualifications BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT NOT NULL DEFAULT '',
  contract_ref VARCHAR(100),
  ninea VARCHAR(100),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PROFILS UTILISATEURS (DÉSACTIVÉS PAR DÉFAUT À L'INSCRIPTION)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(50),
  role user_role_type NOT NULL DEFAULT 'sales',
  title VARCHAR(150),
  department VARCHAR(100),
  partner_id UUID REFERENCES public.partners(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. MATRICE RBAC PARAMÉTRABLE (14 RÔLES)
CREATE TABLE IF NOT EXISTS public.role_permissions (
  role user_role_type NOT NULL,
  permission_code VARCHAR(80) NOT NULL,
  description TEXT,
  PRIMARY KEY (role, permission_code)
);

-- 7. CRM PROSPECTS (LEADS)
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150),
  region VARCHAR(100) NOT NULL,
  locality VARCHAR(150) NOT NULL,
  water_use VARCHAR(50) NOT NULL CHECK (water_use IN ('domestic', 'agriculture', 'livestock', 'industrial', 'community')),
  estimated_depth_m NUMERIC(6,2) NOT NULL DEFAULT 30 CHECK (estimated_depth_m > 0 AND estimated_depth_m <= 500),
  energy_source VARCHAR(50) NOT NULL DEFAULT 'solar' CHECK (energy_source IN ('solar', 'grid', 'generator', 'hybrid')),
  requires_storage BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (estimated_amount >= 0),
  status lead_status_type NOT NULL DEFAULT 'new',
  source VARCHAR(50) NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'whatsapp', 'referral', 'partner', 'direct')),
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. CLIENTS
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  full_name VARCHAR(150) NOT NULL,
  company VARCHAR(150),
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150),
  address TEXT NOT NULL,
  region VARCHAR(100) NOT NULL,
  client_type VARCHAR(50) NOT NULL DEFAULT 'individual' CHECK (client_type IN ('individual', 'farmer', 'enterprise', 'community')),
  ninea VARCHAR(100),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. DEVIS & BORDEREAUX
CREATE TABLE IF NOT EXISTS public.quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_number VARCHAR(50) NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  project_title VARCHAR(255) NOT NULL,
  region VARCHAR(100) NOT NULL,
  status quote_status_type NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  tax_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 18.00 CHECK (tax_rate_percent >= 0 AND tax_rate_percent <= 100),
  tax_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  validity_days INTEGER NOT NULL DEFAULT 30 CHECK (validity_days > 0),
  notes TEXT NOT NULL DEFAULT '',
  created_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by VARCHAR(150),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quote_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit VARCHAR(50) NOT NULL DEFAULT 'mètre',
  unit_price NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  total_price NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_price >= 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. CHANTIERS & JOURNAUX TERRAIN
CREATE TABLE IF NOT EXISTS public.sites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES public.quotes(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  region VARCHAR(100) NOT NULL,
  locality VARCHAR(150) NOT NULL,
  status site_status_type NOT NULL DEFAULT 'scheduled',
  target_depth_m NUMERIC(6,2) NOT NULL DEFAULT 40 CHECK (target_depth_m > 0),
  drilled_depth_m NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (drilled_depth_m >= 0),
  flow_rate_m3h NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (flow_rate_m3h >= 0),
  water_level_m NUMERIC(6,2),
  start_date DATE NOT NULL,
  completion_date DATE,
  supervisor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  supervisor_name VARCHAR(150) NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name VARCHAR(150) NOT NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  work_done TEXT NOT NULL,
  drilled_depth_today_m NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (drilled_depth_today_m >= 0),
  flow_measured_m3h NUMERIC(6,2) CHECK (flow_measured_m3h IS NULL OR flow_measured_m3h >= 0),
  challenges TEXT,
  next_steps TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. INTERACTIONS PARTENAIRES & LOGISTIQUE / STOCKS
CREATE TABLE IF NOT EXISTS public.partner_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  partner_id UUID NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name VARCHAR(150) NOT NULL,
  interaction_type VARCHAR(50) NOT NULL CHECK (interaction_type IN ('call', 'meeting', 'quote_request', 'site_visit', 'contract')),
  summary TEXT NOT NULL,
  next_action TEXT,
  interaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.supplier_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number VARCHAR(50) NOT NULL UNIQUE,
  partner_id UUID NOT NULL REFERENCES public.partners(id) ON DELETE RESTRICT,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  category VARCHAR(80) NOT NULL,
  items_summary TEXT NOT NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount >= 0),
  status supplier_order_status_type NOT NULL DEFAULT 'draft',
  order_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expected_delivery_date DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.inventory_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  unit VARCHAR(40) NOT NULL DEFAULT 'unité',
  quantity_on_hand NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
  min_threshold NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (min_threshold >= 0),
  unit_cost NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  warehouse_location VARCHAR(100) NOT NULL DEFAULT 'Dépôt Thiès',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES public.inventory_items(id) ON DELETE RESTRICT,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  movement_type stock_movement_type NOT NULL,
  quantity NUMERIC(12,2) NOT NULL CHECK (quantity > 0),
  reason TEXT NOT NULL,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. FINANCES, TRÉSORERIE & COMPTABILITÉ OHADA
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  supplier_order_id UUID REFERENCES public.supplier_orders(id) ON DELETE SET NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('fuel', 'equipment_parts', 'casing_pipes', 'labor', 'transport', 'analysis_lab', 'general')),
  description TEXT NOT NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  paid_to VARCHAR(150) NOT NULL,
  payment_method payment_method_type NOT NULL DEFAULT 'wave',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES public.quotes(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  payment_method payment_method_type NOT NULL DEFAULT 'wave',
  reference_number VARCHAR(100) NOT NULL,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  recorded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.accounting_accounts (
  code VARCHAR(20) PRIMARY KEY,
  label VARCHAR(200) NOT NULL,
  account_class INTEGER NOT NULL CHECK (account_class BETWEEN 1 AND 8),
  normal_balance VARCHAR(10) NOT NULL CHECK (normal_balance IN ('debit', 'credit'))
);

CREATE TABLE IF NOT EXISTS public.accounting_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  journal_code VARCHAR(10) NOT NULL CHECK (journal_code IN ('VE', 'AC', 'BQ', 'CA', 'OD')),
  account_code VARCHAR(20) NOT NULL REFERENCES public.accounting_accounts(code),
  label TEXT NOT NULL,
  debit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  quote_id UUID REFERENCES public.quotes(id) ON DELETE SET NULL,
  expense_id UUID REFERENCES public.expenses(id) ON DELETE SET NULL,
  payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_ohada_entry_non_zero CHECK (
    (debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0)
  )
);

-- 13. COFFRE-FORT DOCUMENTAIRE
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('contract', 'hydrogeology_study', 'water_analysis', 'drilling_log', 'invoice', 'other')),
  related_entity VARCHAR(150),
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  quote_id UUID REFERENCES public.quotes(id) ON DELETE SET NULL,
  partner_id UUID REFERENCES public.partners(id) ON DELETE SET NULL,
  storage_bucket VARCHAR(100) NOT NULL DEFAULT 'erp-documents',
  storage_path TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120),
  file_size_kb INTEGER NOT NULL DEFAULT 0 CHECK (file_size_kb >= 0),
  is_shared_with_partner BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  uploaded_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. JOURNAL D'AUDIT IMMUTABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email VARCHAR(150) NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  details TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 15. INDEXES DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_profiles_role_active ON public.profiles(role, is_active);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_region ON public.leads(region);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON public.leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_clients_region ON public.clients(region);
CREATE INDEX IF NOT EXISTS idx_quotes_client_id ON public.quotes(client_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON public.quotes(status);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote_id ON public.quote_items(quote_id);
CREATE INDEX IF NOT EXISTS idx_sites_status ON public.sites(status);
CREATE INDEX IF NOT EXISTS idx_sites_region ON public.sites(region);
CREATE INDEX IF NOT EXISTS idx_sites_supervisor_id ON public.sites(supervisor_id);
CREATE INDEX IF NOT EXISTS idx_site_logs_site_id ON public.site_logs(site_id);
CREATE INDEX IF NOT EXISTS idx_partners_status ON public.partners(status);
CREATE INDEX IF NOT EXISTS idx_supplier_orders_partner ON public.supplier_orders(partner_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_item ON public.stock_movements(item_id);
CREATE INDEX IF NOT EXISTS idx_expenses_site_id ON public.expenses(site_id);
CREATE INDEX IF NOT EXISTS idx_payments_quote_id ON public.payments(quote_id);
CREATE INDEX IF NOT EXISTS idx_payments_client_id ON public.payments(client_id);
CREATE INDEX IF NOT EXISTS idx_accounting_entries_date ON public.accounting_entries(entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_documents_category ON public.documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_partner_id ON public.documents(partner_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

-- ==============================================================================
-- 16. FONCTIONS HELPER RBAC (SECURITY DEFINER, SEARCH_PATH DURCI)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role_type
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role <> 'partner'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(allowed user_role_type[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role = ANY(allowed)
  );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(perm_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.role_permissions rp ON rp.role = p.role
    WHERE p.id = auth.uid()
      AND p.is_active = TRUE
      AND rp.permission_code = perm_code
  );
$$;

-- ==============================================================================
-- 17. TRIGGERS MÉTIER & INTÉGRITÉ AUTOMATIQUE
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_updated_at_company_settings ON public.company_settings;
CREATE TRIGGER set_updated_at_company_settings BEFORE UPDATE ON public.company_settings FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_leads ON public.leads;
CREATE TRIGGER set_updated_at_leads BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_clients ON public.clients;
CREATE TRIGGER set_updated_at_clients BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_quotes ON public.quotes;
CREATE TRIGGER set_updated_at_quotes BEFORE UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_sites ON public.sites;
CREATE TRIGGER set_updated_at_sites BEFORE UPDATE ON public.sites FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_partners ON public.partners;
CREATE TRIGGER set_updated_at_partners BEFORE UPDATE ON public.partners FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_supplier_orders ON public.supplier_orders;
CREATE TRIGGER set_updated_at_supplier_orders BEFORE UPDATE ON public.supplier_orders FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_inventory_items ON public.inventory_items;
CREATE TRIGGER set_updated_at_inventory_items BEFORE UPDATE ON public.inventory_items FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    'sales',
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

CREATE OR REPLACE FUNCTION public.tg_recalc_quote_totals()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quote_id UUID;
  v_subtotal NUMERIC(15,2);
  v_tax_rate NUMERIC(5,2);
  v_tax_amount NUMERIC(15,2);
BEGIN
  IF TG_TABLE_NAME = 'quote_items' THEN
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
      NEW.total_price := ROUND(NEW.quantity * NEW.unit_price, 2);
      RETURN NEW;
    END IF;
    RETURN NULL;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.tg_sync_quote_header_totals()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quote_id UUID;
  v_subtotal NUMERIC(15,2);
  v_tax_rate NUMERIC(5,2);
  v_tax_amount NUMERIC(15,2);
BEGIN
  v_quote_id := COALESCE(NEW.quote_id, OLD.quote_id);
  SELECT COALESCE(SUM(total_price), 0) INTO v_subtotal FROM public.quote_items WHERE quote_id = v_quote_id;
  SELECT tax_rate_percent INTO v_tax_rate FROM public.quotes WHERE id = v_quote_id;
  v_tax_amount := ROUND((v_subtotal * COALESCE(v_tax_rate, 18.00)) / 100.0, 2);

  UPDATE public.quotes
  SET subtotal = v_subtotal,
      tax_amount = v_tax_amount,
      total = v_subtotal + v_tax_amount
  WHERE id = v_quote_id;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_quote_items_compute_line ON public.quote_items;
CREATE TRIGGER trg_quote_items_compute_line
  BEFORE INSERT OR UPDATE ON public.quote_items
  FOR EACH ROW EXECUTE FUNCTION public.tg_recalc_quote_totals();

DROP TRIGGER IF EXISTS trg_quote_items_sync_header ON public.quote_items;
CREATE TRIGGER trg_quote_items_sync_header
  AFTER INSERT OR UPDATE OR DELETE ON public.quote_items
  FOR EACH ROW EXECUTE FUNCTION public.tg_sync_quote_header_totals();

CREATE OR REPLACE FUNCTION public.tg_prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]) THEN
    NEW.role := OLD.role;
    NEW.is_active := OLD.is_active;
    NEW.partner_id := OLD.partner_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_guard_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_guard_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.tg_prevent_role_escalation();

CREATE OR REPLACE FUNCTION public.tg_audit_lead_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_role TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    v_email := COALESCE(NULLIF(NEW.email, ''), 'visiteur-public@site.sn');
    v_role := 'public_visitor';
  ELSE
    SELECT email, role::text INTO v_email, v_role FROM public.profiles WHERE id = auth.uid();
    v_email := COALESCE(v_email, 'staff@adamatoure-forage.sn');
    v_role := COALESCE(v_role, 'sales');
  END IF;

  INSERT INTO public.audit_logs (user_id, user_email, user_role, action, entity_type, entity_id, details)
  VALUES (
    auth.uid(),
    v_email,
    v_role,
    CASE WHEN auth.uid() IS NULL THEN 'LEAD_SUBMITTED_ONLINE' ELSE 'LEAD_CREATED' END,
    'Lead',
    NEW.id::text,
    'Demande enregistrée : ' || NEW.full_name || ' (' || NEW.region || ', ' || NEW.estimated_amount::text || ' FCFA).'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_leads_audit_insert ON public.leads;
CREATE TRIGGER trg_leads_audit_insert
  AFTER INSERT ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.tg_audit_lead_insert();

CREATE OR REPLACE FUNCTION public.tg_apply_stock_movement()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.movement_type = 'in' THEN
    UPDATE public.inventory_items SET quantity_on_hand = quantity_on_hand + NEW.quantity WHERE id = NEW.item_id;
  ELSIF NEW.movement_type = 'out' THEN
    UPDATE public.inventory_items SET quantity_on_hand = quantity_on_hand - NEW.quantity WHERE id = NEW.item_id;
  ELSIF NEW.movement_type = 'adjustment' THEN
    UPDATE public.inventory_items SET quantity_on_hand = NEW.quantity WHERE id = NEW.item_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_stock_movements_apply ON public.stock_movements;
CREATE TRIGGER trg_stock_movements_apply
  AFTER INSERT ON public.stock_movements
  FOR EACH ROW EXECUTE FUNCTION public.tg_apply_stock_movement();

CREATE OR REPLACE FUNCTION public.tg_immutable_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Les enregistrements de la table % sont immuables.', TG_TABLE_NAME;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.tg_immutable_guard();

DROP TRIGGER IF EXISTS trg_accounting_entries_immutable ON public.accounting_entries;
CREATE TRIGGER trg_accounting_entries_immutable
  BEFORE UPDATE OR DELETE ON public.accounting_entries
  FOR EACH ROW EXECUTE FUNCTION public.tg_immutable_guard();

-- ==============================================================================
-- 18. ACTIVATION RLS & POLITIQUES STRICTES PAR RÔLE
-- ==============================================================================

ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- company_settings
CREATE POLICY "Public can view company settings" ON public.company_settings FOR SELECT USING (true);
CREATE POLICY "Direction can update company settings" ON public.company_settings
  FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]));

-- role_permissions
CREATE POLICY "Active staff can read role permissions" ON public.role_permissions
  FOR SELECT TO authenticated USING (public.is_active_staff());
CREATE POLICY "SuperAdmin can manage role permissions" ON public.role_permissions
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin']::user_role_type[]));

-- profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Managers can view all profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'hr_manager', 'auditor']::user_role_type[]));
CREATE POLICY "Users can update own contact info" ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "Direction can manage profiles" ON public.profiles
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]));

-- leads
CREATE POLICY "Public can submit leads safely" ON public.leads
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new' AND source = 'website' AND assigned_to IS NULL);
CREATE POLICY "Sales & Direction can view leads" ON public.leads
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'auditor']::user_role_type[]));
CREATE POLICY "Sales & Direction can manage leads" ON public.leads
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales']::user_role_type[]));

-- clients
CREATE POLICY "Active staff can view clients" ON public.clients
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'sales_manager', 'sales', 'tech_manager', 'site_supervisor', 'auditor']::user_role_type[]));
CREATE POLICY "Sales & Direction can manage clients" ON public.clients
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales']::user_role_type[]));

-- quotes & quote_items
CREATE POLICY "Authorized staff can view quotes" ON public.quotes
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'sales_manager', 'sales', 'tech_manager', 'auditor']::user_role_type[]));
CREATE POLICY "Sales & Finance can manage quotes" ON public.quotes
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales']::user_role_type[]));

CREATE POLICY "Authorized staff can view quote items" ON public.quote_items
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'sales_manager', 'sales', 'tech_manager', 'auditor']::user_role_type[]));
CREATE POLICY "Sales & Finance can manage quote items" ON public.quote_items
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales']::user_role_type[]));

-- sites & site_logs
CREATE POLICY "Technical & Management can view sites" ON public.sites
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'tech_manager', 'site_supervisor', 'driller', 'logistics_stock', 'auditor']::user_role_type[]));
CREATE POLICY "Technical management can manage sites" ON public.sites
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor']::user_role_type[]));

CREATE POLICY "Technical team can view site logs" ON public.site_logs
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor', 'driller', 'auditor']::user_role_type[]));
CREATE POLICY "Field team can write site logs" ON public.site_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager', 'site_supervisor', 'driller']::user_role_type[]));
CREATE POLICY "Tech management can edit site logs" ON public.site_logs
  FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager']::user_role_type[]));

-- partners & partner_interactions
CREATE POLICY "Authorized staff can view partners" ON public.partners
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'sales_manager', 'sales', 'tech_manager', 'logistics_stock', 'auditor']::user_role_type[]));
CREATE POLICY "Partner user can view own partner" ON public.partners
  FOR SELECT TO authenticated
  USING (id = (SELECT partner_id FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE));
CREATE POLICY "Staff can manage partners" ON public.partners
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'logistics_stock']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'logistics_stock']::user_role_type[]));

CREATE POLICY "Staff can manage partner interactions" ON public.partner_interactions
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'logistics_stock']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'sales_manager', 'sales', 'logistics_stock']::user_role_type[]));

-- supplier_orders, inventory_items & stock_movements
CREATE POLICY "Logistics & Finance can view supplier orders" ON public.supplier_orders
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager', 'logistics_stock', 'auditor']::user_role_type[]));
CREATE POLICY "Partner user can view own orders" ON public.supplier_orders
  FOR SELECT TO authenticated
  USING (partner_id = (SELECT partner_id FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE));
CREATE POLICY "Logistics & Direction can manage supplier orders" ON public.supplier_orders
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'logistics_stock']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'logistics_stock']::user_role_type[]));

CREATE POLICY "Active staff can view inventory" ON public.inventory_items
  FOR SELECT TO authenticated USING (public.is_active_staff());
CREATE POLICY "Logistics can manage inventory" ON public.inventory_items
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'tech_manager', 'logistics_stock']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'tech_manager', 'logistics_stock']::user_role_type[]));

CREATE POLICY "Active staff can view stock movements" ON public.stock_movements
  FOR SELECT TO authenticated USING (public.is_active_staff());
CREATE POLICY "Logistics & Site Supervisors can log stock movements" ON public.stock_movements
  FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'tech_manager', 'site_supervisor', 'logistics_stock']::user_role_type[]));

-- expenses, payments & accounting OHADA
CREATE POLICY "Finance & Tech management can view expenses" ON public.expenses
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager', 'auditor']::user_role_type[]));
CREATE POLICY "Finance & Tech management can manage expenses" ON public.expenses
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'tech_manager']::user_role_type[]));

CREATE POLICY "Finance & Management can view payments" ON public.payments
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'daf', 'accountant', 'auditor']::user_role_type[]));
CREATE POLICY "Finance can manage payments" ON public.payments
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'daf', 'accountant']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'daf', 'accountant']::user_role_type[]));

CREATE POLICY "Finance can view accounting plan" ON public.accounting_accounts
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'daf', 'accountant', 'auditor']::user_role_type[]));
CREATE POLICY "Finance can manage accounting plan" ON public.accounting_accounts
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'daf']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'daf']::user_role_type[]));

CREATE POLICY "Finance can view accounting entries" ON public.accounting_entries
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'daf', 'accountant', 'auditor']::user_role_type[]));
CREATE POLICY "Accountants can insert accounting entries" ON public.accounting_entries
  FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'daf', 'accountant']::user_role_type[]));

-- documents
CREATE POLICY "Active staff can view documents" ON public.documents
  FOR SELECT TO authenticated USING (public.is_active_staff());
CREATE POLICY "Partner can view shared partner documents" ON public.documents
  FOR SELECT TO authenticated
  USING (
    is_shared_with_partner = TRUE
    AND partner_id = (SELECT partner_id FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE)
  );
CREATE POLICY "Active staff can upload documents" ON public.documents
  FOR INSERT TO authenticated
  WITH CHECK (public.is_active_staff());
CREATE POLICY "Direction can manage documents" ON public.documents
  FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager', 'daf']::user_role_type[]))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'director', 'deputy_director', 'tech_manager', 'daf']::user_role_type[]));
CREATE POLICY "Direction can delete documents" ON public.documents
  FOR DELETE TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]));

-- audit_logs
CREATE POLICY "Direction & Audit can read audit logs" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'director', 'daf', 'auditor']::user_role_type[]));
CREATE POLICY "Active users can insert audit logs" ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE)
    AND (user_id IS NULL OR user_id = auth.uid())
  );

-- ==============================================================================
-- 19. BUCKETS STORAGE PRIVÉS & POLITIQUES DE TÉLÉCHARGEMENT
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'erp-documents',
    'erp-documents',
    false,
    20971520,
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv']
  ),
  (
    'site-photos',
    'site-photos',
    false,
    10485760,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Active staff can read erp-documents" ON storage.objects;
CREATE POLICY "Active staff can read erp-documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'erp-documents' AND public.is_active_staff());

DROP POLICY IF EXISTS "Active staff can upload erp-documents" ON storage.objects;
CREATE POLICY "Active staff can upload erp-documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'erp-documents' AND public.is_active_staff());

DROP POLICY IF EXISTS "Direction can delete erp-documents" ON storage.objects;
CREATE POLICY "Direction can delete erp-documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'erp-documents' AND public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]));

DROP POLICY IF EXISTS "Active staff can read site-photos" ON storage.objects;
CREATE POLICY "Active staff can read site-photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'site-photos' AND public.is_active_staff());

DROP POLICY IF EXISTS "Active staff can upload site-photos" ON storage.objects;
CREATE POLICY "Active staff can upload site-photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-photos' AND public.is_active_staff());

DROP POLICY IF EXISTS "Direction can delete site-photos" ON storage.objects;
CREATE POLICY "Direction can delete site-photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-photos' AND public.has_any_role(ARRAY['super_admin', 'director']::user_role_type[]));

-- ==============================================================================
-- 20. INITIALISATION SYSTÈME UNICAMENTE (AUCUNE DONNÉE MÉTIER FACTICE)
-- ==============================================================================

INSERT INTO public.company_settings (
  singleton_key, company_name, tagline, director_name, phone, whatsapp, email,
  address_dakar, address_thies, rccm, ninea, currency, timezone, vat_rate_percent, banner_notice
) VALUES (
  TRUE,
  'Adama Touré Mini Forage & Solutions Hydrauliques',
  'Ingénierie de l''eau, forages productifs et pompage solaire au Sénégal',
  'Adama Touré',
  '+221 77 345 67 89',
  '+221774709718',
  'contact@adamatoure-forage.sn',
  'Route des Almadies / Yoff, Dakar, Sénégal',
  'Quartier Som, Route de Dakar, Thiès, Sénégal',
  'SN.THS.2023.A.7050',
  '010841022',
  'FCFA',
  'Africa/Dakar',
  18.00,
  'Interventions rapides sur les axes Dakar, Thiès, Mbour, Fatick, Louga et Saint-Louis.'
)
ON CONFLICT (singleton_key) DO NOTHING;

INSERT INTO public.role_permissions (role, permission_code, description) VALUES
  ('super_admin', 'system:all', 'Administration technique complète'),
  ('director', 'company:all', 'Direction générale et validation'),
  ('deputy_director', 'operations:all', 'Supervision des opérations'),
  ('daf', 'finance:approve', 'Validation financière et comptable'),
  ('accountant', 'finance:write', 'Saisie comptable OHADA, paiements et dépenses'),
  ('sales_manager', 'crm:all', 'Pilotage CRM et validation des devis'),
  ('sales', 'crm:write', 'Gestion prospects, clients et rédaction devis'),
  ('tech_manager', 'sites:all', 'Supervision chantiers et équipes terrain'),
  ('site_supervisor', 'sites:manage', 'Pilotage chantier assigné et journaux'),
  ('driller', 'site_logs:write', 'Saisie journaux de forage et mesures'),
  ('logistics_stock', 'stock:all', 'Gestion stocks, matériels et commandes fournisseurs'),
  ('hr_manager', 'hr:manage', 'Gestion des collaborateurs et présences'),
  ('auditor', 'audit:read', 'Consultation audit et lecture seule'),
  ('partner', 'partner:portal', 'Consultation commandes et documents partagés')
ON CONFLICT DO NOTHING;

INSERT INTO public.accounting_accounts (code, label, account_class, normal_balance) VALUES
  ('401', 'Fournisseurs d''exploitation', 4, 'credit'),
  ('411', 'Clients forages & prestations', 4, 'debit'),
  ('443', 'TVA facturée (18%)', 4, 'credit'),
  ('445', 'TVA récupérable', 4, 'debit'),
  ('521', 'Banques locales (FCFA)', 5, 'debit'),
  ('571', 'Caisse & Mobile Money (Wave / Orange Money)', 5, 'debit'),
  ('601', 'Achats de matières et fournitures (tubages, pompes)', 6, 'debit'),
  ('604', 'Carburants et lubrifiants chantiers', 6, 'debit'),
  ('624', 'Transports et déplacements équipes', 6, 'debit'),
  ('661', 'Rémunérations personnel et équipes forage', 6, 'debit'),
  ('701', 'Ventes de travaux de forage et équipements hydrauliques', 7, 'credit'),
  ('706', 'Prestations de services et maintenance hydraulique', 7, 'credit')
ON CONFLICT (code) DO NOTHING;
