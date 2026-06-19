import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Users, AlertTriangle, Building, FileText, Trash2, CheckCircle, XCircle, LogOut, Plus, Edit, Search } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'
import type { Donor, EmergencyRequest, Organization, BloodCamp, OrganizationType } from '../types/database'

const tabs = [
  { id: 'donors', label: 'Donors', icon: Users },
  { id: 'emergencies', label: 'Emergencies', icon: AlertTriangle },
  { id: 'hospitals', label: 'Hospitals', icon: Building },
  { id: 'camps', label: 'Camps', icon: FileText },
]

type HospitalForm = {
  name: string
  type: OrganizationType
  city: string
  address: string
  phone: string
  blood_bank_available: boolean
}

type CampForm = {
  title: string
  description: string
  camp_date: string
  camp_time: string
  location_address: string
  city: string
  contact_number: string
}

const defaultHospitalForm: HospitalForm = {
  name: '',
  type: 'hospital',
  city: '',
  address: '',
  phone: '',
  blood_bank_available: false,
}

const defaultCampForm: CampForm = {
  title: '',
  description: '',
  camp_date: '',
  camp_time: '',
  location_address: '',
  city: '',
  contact_number: '',
}

type EmergencyForm = {
  blood_group: string
  city: string
  hospital_name: string
  contact_number: string
  message: string
}

const defaultEmergencyForm: EmergencyForm = {
  blood_group: 'A+',
  city: '',
  hospital_name: '',
  contact_number: '',
  message: '',
}

export function Admin() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('donors')
  const [loading, setLoading] = useState(true)

  const [donors, setDonors] = useState<Donor[]>([])
  const [emergencies, setEmergencies] = useState<EmergencyRequest[]>([])
  const [hospitals, setHospitals] = useState<Organization[]>([])
  const [camps, setCamps] = useState<BloodCamp[]>([])

  const [showHospitalForm, setShowHospitalForm] = useState(false)
  const [editingHospital, setEditingHospital] = useState<Organization | null>(null)
  const [hospitalForm, setHospitalForm] = useState<HospitalForm>(defaultHospitalForm)
  const [hospitalSaving, setHospitalSaving] = useState(false)

  const [showCampForm, setShowCampForm] = useState(false)
  const [editingCamp, setEditingCamp] = useState<BloodCamp | null>(null)
  const [campForm, setCampForm] = useState<CampForm>(defaultCampForm)
  const [campSaving, setCampSaving] = useState(false)

  const [showEmergencyForm, setShowEmergencyForm] = useState(false)
  const [editingEmergency, setEditingEmergency] = useState<EmergencyRequest | null>(null)
  const [emergencyForm, setEmergencyForm] = useState<EmergencyForm>(defaultEmergencyForm)
  const [emergencySaving, setEmergencySaving] = useState(false)

  const [donorSearch, setDonorSearch] = useState('')
  const [donorBloodFilter, setDonorBloodFilter] = useState('')
  const [donorCityFilter, setDonorCityFilter] = useState('')
  const [donorAvailFilter, setDonorAvailFilter] = useState<'all' | 'yes' | 'no'>('all')

  const [emergencySearch, setEmergencySearch] = useState('')
  const [emergencyBloodFilter, setEmergencyBloodFilter] = useState('')
  const [emergencyCityFilter, setEmergencyCityFilter] = useState('')
  const [emergencyActiveFilter, setEmergencyActiveFilter] = useState<'all' | 'active' | 'inactive'>('all')

  const isAdmin = localStorage.getItem('khoon_admin') === 'true'

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login')
      return
    }
    let cancelled = false
    const load = async () => {
      setLoading(true)
      switch (activeTab) {
        case 'donors': {
          const { data } = await supabase.from('donors').select('*').order('created_at', { ascending: false })
          if (!cancelled && data) setDonors(data)
          break
        }
        case 'emergencies': {
          const { data } = await supabase.from('emergency_requests').select('*').order('created_at', { ascending: false })
          if (!cancelled && data) setEmergencies(data)
          break
        }
        case 'hospitals': {
          const { data } = await supabase.from('organizations').select('*').order('name')
          if (!cancelled && data) setHospitals(data)
          break
        }
        case 'camps': {
          const { data } = await supabase.from('blood_camps').select('*').order('camp_date', { ascending: false })
          if (!cancelled && data) setCamps(data)
          break
        }
      }
      if (!cancelled) setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [activeTab, isAdmin, navigate])

  const adminLogout = () => {
    localStorage.removeItem('khoon_admin')
    navigate('/admin/login')
  }

  // --- Donors ---
  const deleteDonor = async (id: string) => {
    if (!confirm('Delete this donor?')) return
    await supabase.from('donors').delete().eq('id', id)
    setDonors(donors.filter((d) => d.id !== id))
  }

  // --- Emergencies ---
  const toggleEmergencyActive = async (id: string, current: boolean) => {
    await supabase.from('emergency_requests').update({ is_active: !current }).eq('id', id)
    setEmergencies(emergencies.map((e) => e.id === id ? { ...e, is_active: !current } : e))
  }

  const deleteEmergency = async (id: string) => {
    if (!confirm('Delete this emergency request?')) return
    await supabase.from('emergency_requests').delete().eq('id', id)
    setEmergencies(emergencies.filter((e) => e.id !== id))
  }

  const openAddEmergency = () => {
    setEditingEmergency(null)
    setEmergencyForm(defaultEmergencyForm)
    setShowEmergencyForm(true)
  }

  const openEditEmergency = (e: EmergencyRequest) => {
    setEditingEmergency(e)
    setEmergencyForm({
      blood_group: e.blood_group,
      city: e.city,
      hospital_name: e.hospital_name,
      contact_number: e.contact_number,
      message: e.message,
    })
    setShowEmergencyForm(true)
  }

  const saveEmergency = async () => {
    if (!emergencyForm.city || !emergencyForm.hospital_name || !emergencyForm.contact_number || !emergencyForm.message) return
    setEmergencySaving(true)

    if (editingEmergency) {
      const { data } = await supabase
        .from('emergency_requests')
        .update(emergencyForm)
        .eq('id', editingEmergency.id)
        .select()
        .single()
      if (data) {
        setEmergencies(emergencies.map((e) => e.id === editingEmergency.id ? data : e))
      }
    } else {
      const { data } = await supabase
        .from('emergency_requests')
        .insert(emergencyForm)
        .select()
        .single()
      if (data) {
        setEmergencies([data, ...emergencies])
      }
    }

    setShowEmergencyForm(false)
    setEditingEmergency(null)
    setEmergencyForm(defaultEmergencyForm)
    setEmergencySaving(false)
  }

  // --- Hospitals ---
  const toggleHospitalVerified = async (id: string, current: boolean) => {
    await supabase.from('organizations').update({ is_verified: !current }).eq('id', id)
    setHospitals(hospitals.map((h) => h.id === id ? { ...h, is_verified: !current } : h))
  }

  const deleteHospital = async (id: string) => {
    if (!confirm('Delete this hospital?')) return
    await supabase.from('organizations').delete().eq('id', id)
    setHospitals(hospitals.filter((h) => h.id !== id))
  }

  const openAddHospital = () => {
    setEditingHospital(null)
    setHospitalForm(defaultHospitalForm)
    setShowHospitalForm(true)
  }

  const openEditHospital = (h: Organization) => {
    setEditingHospital(h)
    setHospitalForm({
      name: h.name,
      type: h.type,
      city: h.city,
      address: h.address,
      phone: h.phone,
      blood_bank_available: h.blood_bank_available,
    })
    setShowHospitalForm(true)
  }

  const saveHospital = async () => {
    if (!hospitalForm.name || !hospitalForm.city || !hospitalForm.address || !hospitalForm.phone) return
    setHospitalSaving(true)

    if (editingHospital) {
      const { data } = await supabase
        .from('organizations')
        .update(hospitalForm)
        .eq('id', editingHospital.id)
        .select()
        .single()
      if (data) {
        setHospitals(hospitals.map((h) => h.id === editingHospital.id ? data : h))
      }
    } else {
      const { data } = await supabase
        .from('organizations')
        .insert(hospitalForm)
        .select()
        .single()
      if (data) {
        setHospitals([...hospitals, data])
      }
    }

    setShowHospitalForm(false)
    setEditingHospital(null)
    setHospitalForm(defaultHospitalForm)
    setHospitalSaving(false)
  }

  // --- Camps ---
  const toggleCampApproved = async (id: string, current: boolean) => {
    await supabase.from('blood_camps').update({ is_approved: !current }).eq('id', id)
    setCamps(camps.map((c) => c.id === id ? { ...c, is_approved: !current } : c))
  }

  const deleteCamp = async (id: string) => {
    if (!confirm('Delete this camp?')) return
    await supabase.from('blood_camps').delete().eq('id', id)
    setCamps(camps.filter((c) => c.id !== id))
  }

  const openAddCamp = () => {
    setEditingCamp(null)
    setCampForm(defaultCampForm)
    setShowCampForm(true)
  }

  const openEditCamp = (c: BloodCamp) => {
    setEditingCamp(c)
    setCampForm({
      title: c.title,
      description: c.description || '',
      camp_date: c.camp_date,
      camp_time: c.camp_time,
      location_address: c.location_address,
      city: c.city,
      contact_number: c.contact_number,
    })
    setShowCampForm(true)
  }

  const saveCamp = async () => {
    if (!campForm.title || !campForm.camp_date || !campForm.city || !campForm.contact_number) return
    setCampSaving(true)

    const payload = {
      ...campForm,
      organization_id: editingCamp?.organization_id || null,
      is_approved: editingCamp?.is_approved ?? true,
    }

    if (editingCamp) {
      const { data } = await supabase
        .from('blood_camps')
        .update(payload)
        .eq('id', editingCamp.id)
        .select()
        .single()
      if (data) {
        setCamps(camps.map((c) => c.id === editingCamp.id ? data : c))
      }
    } else {
      const { data } = await supabase
        .from('blood_camps')
        .insert(payload)
        .select()
        .single()
      if (data) {
        setCamps([data, ...camps])
      }
    }

    setShowCampForm(false)
    setEditingCamp(null)
    setCampForm(defaultCampForm)
    setCampSaving(false)
  }

  const filteredDonors = donors.filter((d) => {
    const matchesSearch = !donorSearch ||
      d.full_name.toLowerCase().includes(donorSearch.toLowerCase()) ||
      d.whatsapp_number.includes(donorSearch)
    const matchesBlood = !donorBloodFilter || d.blood_group === donorBloodFilter
    const matchesCity = !donorCityFilter || d.city.toLowerCase().includes(donorCityFilter.toLowerCase())
    const matchesAvail = donorAvailFilter === 'all' ||
      (donorAvailFilter === 'yes' && d.is_available) ||
      (donorAvailFilter === 'no' && !d.is_available)
    return matchesSearch && matchesBlood && matchesCity && matchesAvail
  })

  const filteredEmergencies = emergencies.filter((e) => {
    const matchesSearch = !emergencySearch ||
      e.hospital_name.toLowerCase().includes(emergencySearch.toLowerCase()) ||
      e.contact_number.includes(emergencySearch) ||
      e.message.toLowerCase().includes(emergencySearch.toLowerCase())
    const matchesBlood = !emergencyBloodFilter || e.blood_group === emergencyBloodFilter
    const matchesCity = !emergencyCityFilter || e.city.toLowerCase().includes(emergencyCityFilter.toLowerCase())
    const matchesActive = emergencyActiveFilter === 'all' ||
      (emergencyActiveFilter === 'active' && e.is_active) ||
      (emergencyActiveFilter === 'inactive' && !e.is_active)
    return matchesSearch && matchesBlood && matchesCity && matchesActive
  })

  if (!isAdmin) return null

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary-red" />
            <div>
              <h1 className="text-3xl font-bold text-text-dark">Admin Panel</h1>
              <p className="text-gray-600">Developer-only access</p>
            </div>
          </div>
          <Button variant="outline" onClick={adminLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  setShowHospitalForm(false)
                  setShowCampForm(false)
                  setShowEmergencyForm(false)
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-red text-white'
                    : 'bg-white text-text-dark hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        <Card className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Loading data...</p>
            </div>
          ) : (
            <>
              {/* Donors Tab */}
              {activeTab === 'donors' && (
                <div>
                  <h2 className="text-xl font-semibold text-text-dark mb-4">
                    Manage Donors ({filteredDonors.length}{filteredDonors.length !== donors.length ? ` of ${donors.length}` : ''})
                  </h2>

                  {donors.length > 0 && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            value={donorSearch}
                            onChange={(e) => setDonorSearch(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Name or phone..."
                          />
                        </div>
                        <select
                          value={donorBloodFilter}
                          onChange={(e) => setDonorBloodFilter(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="">All Blood Groups</option>
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                        </select>
                        <input
                          value={donorCityFilter}
                          onChange={(e) => setDonorCityFilter(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="Filter by city..."
                        />
                        <select
                          value={donorAvailFilter}
                          onChange={(e) => setDonorAvailFilter(e.target.value as 'all' | 'yes' | 'no')}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="all">All Availability</option>
                          <option value="yes">Available</option>
                          <option value="no">Unavailable</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {donors.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No donors registered yet.</p>
                  ) : filteredDonors.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No donors match your filters.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-3">Name</th>
                            <th className="text-left py-2 px-3">Blood Group</th>
                            <th className="text-left py-2 px-3">City</th>
                            <th className="text-left py-2 px-3">Phone</th>
                            <th className="text-left py-2 px-3">Available</th>
                            <th className="text-left py-2 px-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredDonors.map((donor) => (
                            <tr key={donor.id} className="border-b hover:bg-gray-50">
                              <td className="py-2 px-3 font-medium">{donor.full_name}</td>
                              <td className="py-2 px-3">{donor.blood_group}</td>
                              <td className="py-2 px-3">{donor.city}</td>
                              <td className="py-2 px-3">{donor.whatsapp_number}</td>
                              <td className="py-2 px-3">
                                {donor.is_available ? (
                                  <span className="text-green-600">Yes</span>
                                ) : (
                                  <span className="text-orange-600">No</span>
                                )}
                              </td>
                              <td className="py-2 px-3">
                                <button
                                  onClick={() => deleteDonor(donor.id)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Emergencies Tab */}
              {activeTab === 'emergencies' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-text-dark">
                      Emergency Requests ({filteredEmergencies.length}{filteredEmergencies.length !== emergencies.length ? ` of ${emergencies.length}` : ''})
                    </h2>
                    <Button onClick={openAddEmergency} size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Emergency
                    </Button>
                  </div>

                  {emergencies.length > 0 && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            value={emergencySearch}
                            onChange={(e) => setEmergencySearch(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Hospital, contact, message..."
                          />
                        </div>
                        <select
                          value={emergencyBloodFilter}
                          onChange={(e) => setEmergencyBloodFilter(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="">All Blood Groups</option>
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                        </select>
                        <input
                          value={emergencyCityFilter}
                          onChange={(e) => setEmergencyCityFilter(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="Filter by city..."
                        />
                        <select
                          value={emergencyActiveFilter}
                          onChange={(e) => setEmergencyActiveFilter(e.target.value as 'all' | 'active' | 'inactive')}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="all">All Status</option>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {showEmergencyForm && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                      <h3 className="font-semibold text-text-dark mb-3">
                        {editingEmergency ? 'Edit Emergency' : 'Add New Emergency'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Blood Group Needed *</label>
                          <select
                            value={emergencyForm.blood_group}
                            onChange={(e) => setEmergencyForm({ ...emergencyForm, blood_group: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          >
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">City *</label>
                          <input
                            value={emergencyForm.city}
                            onChange={(e) => setEmergencyForm({ ...emergencyForm, city: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="City"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Hospital Name *</label>
                          <input
                            value={emergencyForm.hospital_name}
                            onChange={(e) => setEmergencyForm({ ...emergencyForm, hospital_name: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Hospital name"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Contact Number *</label>
                          <input
                            value={emergencyForm.contact_number}
                            onChange={(e) => setEmergencyForm({ ...emergencyForm, contact_number: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="+92XXXXXXXXXX"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Message *</label>
                          <textarea
                            value={emergencyForm.message}
                            onChange={(e) => setEmergencyForm({ ...emergencyForm, message: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            rows={2}
                            placeholder="Describe the emergency..."
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" onClick={saveEmergency} disabled={emergencySaving}>
                          {emergencySaving ? 'Saving...' : editingEmergency ? 'Update' : 'Add'}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setShowEmergencyForm(false); setEditingEmergency(null) }}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {emergencies.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No emergency requests yet.</p>
                  ) : filteredEmergencies.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No requests match your filters.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-3">Blood Group</th>
                            <th className="text-left py-2 px-3">City</th>
                            <th className="text-left py-2 px-3">Hospital</th>
                            <th className="text-left py-2 px-3">Contact</th>
                            <th className="text-left py-2 px-3">Active</th>
                            <th className="text-left py-2 px-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredEmergencies.map((req) => (
                            <tr key={req.id} className="border-b hover:bg-gray-50">
                              <td className="py-2 px-3 font-medium">{req.blood_group}</td>
                              <td className="py-2 px-3">{req.city}</td>
                              <td className="py-2 px-3">{req.hospital_name}</td>
                              <td className="py-2 px-3">{req.contact_number}</td>
                              <td className="py-2 px-3">
                                {req.is_active ? (
                                  <span className="text-green-600">Active</span>
                                ) : (
                                  <span className="text-gray-500">Inactive</span>
                                )}
                              </td>
                              <td className="py-2 px-3 flex gap-2">
                                <button
                                  onClick={() => toggleEmergencyActive(req.id, req.is_active)}
                                  className="text-primary-red hover:text-primary-dark"
                                  title={req.is_active ? 'Deactivate' : 'Activate'}
                                >
                                  {req.is_active ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                                </button>
                                <button
                                  onClick={() => openEditEmergency(req)}
                                  className="text-blue-500 hover:text-blue-700"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteEmergency(req.id)}
                                  className="text-red-500 hover:text-red-700"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Hospitals Tab */}
              {activeTab === 'hospitals' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-text-dark">
                      Hospital Listings ({hospitals.length})
                    </h2>
                    <Button onClick={openAddHospital} size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Hospital
                    </Button>
                  </div>

                  {showHospitalForm && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                      <h3 className="font-semibold text-text-dark mb-3">
                        {editingHospital ? 'Edit Hospital' : 'Add New Hospital'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
                          <input
                            value={hospitalForm.name}
                            onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Hospital name"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Type *</label>
                          <select
                            value={hospitalForm.type}
                            onChange={(e) => setHospitalForm({ ...hospitalForm, type: e.target.value as OrganizationType })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          >
                            <option value="hospital">Hospital</option>
                            <option value="blood_bank">Blood Bank</option>
                            <option value="ngo">NGO</option>
                            <option value="lab">Lab</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">City *</label>
                          <input
                            value={hospitalForm.city}
                            onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="City"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Phone *</label>
                          <input
                            value={hospitalForm.phone}
                            onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="+92XXXXXXXXXX"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Address *</label>
                          <input
                            value={hospitalForm.address}
                            onChange={(e) => setHospitalForm({ ...hospitalForm, address: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Full address"
                          />
                        </div>
                        <div>
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={hospitalForm.blood_bank_available}
                              onChange={(e) => setHospitalForm({ ...hospitalForm, blood_bank_available: e.target.checked })}
                              className="rounded"
                            />
                            Blood Bank Available
                          </label>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" onClick={saveHospital} disabled={hospitalSaving}>
                          {hospitalSaving ? 'Saving...' : editingHospital ? 'Update' : 'Add'}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setShowHospitalForm(false); setEditingHospital(null) }}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {hospitals.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No hospitals listed yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-3">Name</th>
                            <th className="text-left py-2 px-3">Type</th>
                            <th className="text-left py-2 px-3">City</th>
                            <th className="text-left py-2 px-3">Phone</th>
                            <th className="text-left py-2 px-3">Verified</th>
                            <th className="text-left py-2 px-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {hospitals.map((h) => (
                            <tr key={h.id} className="border-b hover:bg-gray-50">
                              <td className="py-2 px-3 font-medium">{h.name}</td>
                              <td className="py-2 px-3">{h.type.replace('_', ' ')}</td>
                              <td className="py-2 px-3">{h.city}</td>
                              <td className="py-2 px-3">{h.phone}</td>
                              <td className="py-2 px-3">
                                {h.is_verified ? (
                                  <span className="text-green-600">Yes</span>
                                ) : (
                                  <span className="text-orange-600">No</span>
                                )}
                              </td>
                              <td className="py-2 px-3 flex gap-2">
                                <button
                                  onClick={() => toggleHospitalVerified(h.id, h.is_verified)}
                                  className="text-primary-red hover:text-primary-dark"
                                  title={h.is_verified ? 'Unverify' : 'Verify'}
                                >
                                  {h.is_verified ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                                </button>
                                <button
                                  onClick={() => openEditHospital(h)}
                                  className="text-blue-500 hover:text-blue-700"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteHospital(h.id)}
                                  className="text-red-500 hover:text-red-700"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Camps Tab */}
              {activeTab === 'camps' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-text-dark">
                      Blood Camps ({camps.length})
                    </h2>
                    <Button onClick={openAddCamp} size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Camp
                    </Button>
                  </div>

                  {showCampForm && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                      <h3 className="font-semibold text-text-dark mb-3">
                        {editingCamp ? 'Edit Camp' : 'Add New Camp'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
                          <input
                            value={campForm.title}
                            onChange={(e) => setCampForm({ ...campForm, title: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Camp title"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                          <textarea
                            value={campForm.description}
                            onChange={(e) => setCampForm({ ...campForm, description: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            rows={2}
                            placeholder="Description (optional)"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
                          <input
                            type="date"
                            value={campForm.camp_date}
                            onChange={(e) => setCampForm({ ...campForm, camp_date: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Time *</label>
                          <input
                            value={campForm.camp_time}
                            onChange={(e) => setCampForm({ ...campForm, camp_time: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="e.g. 9:00 AM - 5:00 PM"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">City *</label>
                          <input
                            value={campForm.city}
                            onChange={(e) => setCampForm({ ...campForm, city: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="City"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Contact *</label>
                          <input
                            value={campForm.contact_number}
                            onChange={(e) => setCampForm({ ...campForm, contact_number: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="+92XXXXXXXXXX"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Location Address *</label>
                          <input
                            value={campForm.location_address}
                            onChange={(e) => setCampForm({ ...campForm, location_address: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Full address"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" onClick={saveCamp} disabled={campSaving}>
                          {campSaving ? 'Saving...' : editingCamp ? 'Update' : 'Add'}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setShowCampForm(false); setEditingCamp(null) }}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {camps.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No blood camps listed yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-3">Title</th>
                            <th className="text-left py-2 px-3">City</th>
                            <th className="text-left py-2 px-3">Date</th>
                            <th className="text-left py-2 px-3">Approved</th>
                            <th className="text-left py-2 px-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {camps.map((camp) => (
                            <tr key={camp.id} className="border-b hover:bg-gray-50">
                              <td className="py-2 px-3 font-medium">{camp.title}</td>
                              <td className="py-2 px-3">{camp.city}</td>
                              <td className="py-2 px-3">{new Date(camp.camp_date).toLocaleDateString()}</td>
                              <td className="py-2 px-3">
                                {camp.is_approved ? (
                                  <span className="text-green-600">Yes</span>
                                ) : (
                                  <span className="text-orange-600">No</span>
                                )}
                              </td>
                              <td className="py-2 px-3 flex gap-2">
                                <button
                                  onClick={() => toggleCampApproved(camp.id, camp.is_approved)}
                                  className="text-primary-red hover:text-primary-dark"
                                  title={camp.is_approved ? 'Unapprove' : 'Approve'}
                                >
                                  {camp.is_approved ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                                </button>
                                <button
                                  onClick={() => openEditCamp(camp)}
                                  className="text-blue-500 hover:text-blue-700"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteCamp(camp.id)}
                                  className="text-red-500 hover:text-red-700"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
