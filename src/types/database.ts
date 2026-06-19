export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'

export type Gender = 'male' | 'female' | 'other'

export type OrganizationType = 'hospital' | 'blood_bank' | 'ngo' | 'lab'

export interface Donor {
  id: string
  full_name: string
  blood_group: BloodGroup
  city: string
  district: string
  province: string
  whatsapp_number: string
  age?: number
  gender?: Gender
  last_donation_date?: string
  is_available: boolean
  profile_photo_url?: string
  total_contacts: number
  created_at: string
  updated_at: string
}

export interface EmergencyRequest {
  id: string
  blood_group: BloodGroup
  city: string
  contact_number: string
  hospital_name: string
  message: string
  is_active: boolean
  expires_at: string
  created_at: string
}

export interface Organization {
  id: string
  name: string
  type: OrganizationType
  city: string
  address: string
  phone: string
  blood_bank_available: boolean
  is_verified: boolean
  listing_expires_at?: string
  monthly_fee_pkr: number
}

export interface BloodCamp {
  id: string
  organization_id: string
  title: string
  description: string
  camp_date: string
  camp_time: string
  location_address: string
  city: string
  contact_number: string
  is_approved: boolean
}