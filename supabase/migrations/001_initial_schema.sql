-- Khoon Connect Pakistan - Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Blood Group Enum
CREATE TYPE blood_group AS ENUM ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');
CREATE TYPE organization_type AS ENUM ('hospital', 'blood_bank', 'ngo', 'lab');

-- Donors Table
CREATE TABLE donors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  blood_group blood_group NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  province TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL UNIQUE,
  age INTEGER CHECK (age >= 18 AND age <= 65),
  gender gender_type,
  last_donation_date DATE,
  is_available BOOLEAN DEFAULT true,
  profile_photo_url TEXT,
  total_contacts INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Emergency Requests Table
CREATE TABLE emergency_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  blood_group blood_group NOT NULL,
  city TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  hospital_name TEXT NOT NULL,
  message TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations Table
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type organization_type NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  blood_bank_available BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  listing_expires_at TIMESTAMPTZ,
  monthly_fee_pkr INTEGER DEFAULT 0
);

-- Blood Camps Table
CREATE TABLE blood_camps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  camp_date DATE NOT NULL,
  camp_time TEXT NOT NULL,
  location_address TEXT NOT NULL,
  city TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_donors_blood_group ON donors(blood_group);
CREATE INDEX idx_donors_city ON donors(city);
CREATE INDEX idx_donors_available ON donors(is_available);
CREATE INDEX idx_emergency_active ON emergency_requests(is_active);
CREATE INDEX idx_emergency_city ON emergency_requests(city);
CREATE INDEX idx_camps_date ON blood_camps(camp_date);
CREATE INDEX idx_camps_approved ON blood_camps(is_approved);

-- Row Level Security (RLS)
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_camps ENABLE ROW LEVEL SECURITY;

-- Public read access for donors (search functionality)
CREATE POLICY "Public can view available donors" ON donors
  FOR SELECT USING (is_available = true);

-- Public read access for active emergency requests
CREATE POLICY "Public can view active emergencies" ON emergency_requests
  FOR SELECT USING (is_active = true AND expires_at > NOW());

-- Public read access for verified organizations
CREATE POLICY "Public can view verified organizations" ON organizations
  FOR SELECT USING (is_verified = true);

-- Public read access for approved camps
CREATE POLICY "Public can view approved camps" ON blood_camps
  FOR SELECT USING (is_approved = true);

-- Users can update their own donor profile
CREATE POLICY "Users can update own profile" ON donors
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Authenticated users can insert emergency requests
CREATE POLICY "Authenticated users can create emergencies" ON emergency_requests
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for donors table
CREATE TRIGGER update_donors_updated_at BEFORE UPDATE ON donors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();