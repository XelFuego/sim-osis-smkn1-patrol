-- Skema Database SIM-OSIS SMK Negeri 1 Patrol
CREATE TABLE IF NOT EXISTS periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cabinet_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  nis TEXT,
  class_name TEXT NOT NULL,
  role TEXT NOT NULL,
  sekbid TEXT DEFAULT 'BPH',
  email TEXT,
  phone TEXT,
  status TEXT DEFAULT 'Aktif',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prokers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sekbid TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  budget_plan NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Perencanaan',
  proposal_status TEXT DEFAULT 'Draft',
  lpj_status TEXT DEFAULT 'Belum',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE CASCADE,
  letter_number TEXT NOT NULL,
  type TEXT NOT NULL,
  subject TEXT NOT NULL,
  recipient_or_sender TEXT NOT NULL,
  letter_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'Terkirim',
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL,
  proker TEXT NOT NULL DEFAULT 'Kas Rutin OSIS',
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  has_receipt BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aspirations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  sender_name TEXT DEFAULT 'Anonim',
  sender_class TEXT,
  category TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'Baru',
  reply TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS oprec_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  nis TEXT NOT NULL,
  class_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  sekbid_choice_1 TEXT NOT NULL,
  sekbid_choice_2 TEXT,
  motivation TEXT NOT NULL,
  status TEXT DEFAULT 'Seleksi Berkas',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID REFERENCES periods(id) ON DELETE SET NULL,
  cert_code TEXT UNIQUE NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_role TEXT NOT NULL,
  event_name TEXT NOT NULL,
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
