-- Create patient_applications table to store all application data
CREATE TABLE IF NOT EXISTS patient_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Patient Information
  full_name TEXT NOT NULL,
  age TEXT NOT NULL,
  gender TEXT NOT NULL,
  phone TEXT NOT NULL,
  aadhaar_id TEXT NOT NULL,
  bpl_card_number TEXT NOT NULL,
  address TEXT,
  
  -- Medical Information
  disease_type TEXT NOT NULL,
  hospital_name TEXT NOT NULL,
  doctor_name TEXT NOT NULL,
  registration_id TEXT,
  treatment_cost NUMERIC(12, 2) NOT NULL,
  government_support NUMERIC(12, 2) NOT NULL,
  patient_contribution NUMERIC(12, 2) NOT NULL,
  
  -- Documents (stored as JSONB array)
  documents JSONB DEFAULT '[]'::jsonb,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending',
  rejection_reason TEXT
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_patient_applications_phone ON patient_applications(phone);
CREATE INDEX IF NOT EXISTS idx_patient_applications_doctor ON patient_applications(doctor_name);
CREATE INDEX IF NOT EXISTS idx_patient_applications_status ON patient_applications(status);
