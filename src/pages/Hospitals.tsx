import { useState, useEffect } from 'react'
import { Hospital, Phone, MapPin, CheckCircle, Clock } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'
import type { OrganizationType } from '../types/database'

interface HospitalData {
  id: string
  name: string
  type: OrganizationType
  city: string
  address: string
  phone: string
  blood_bank_available: boolean
  is_verified: boolean
}

const cities = ['All Cities', 'Lahore', 'Karachi', 'Layyah', 'Multan', 'Islamabad']

export function Hospitals() {
  const [selectedCity, setSelectedCity] = useState('All Cities')
  const [selectedType, setSelectedType] = useState('all')
  const [hospitals, setHospitals] = useState<HospitalData[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ hospitals: 0, bloodBanks: 0 })

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const { data, error } = await supabase
        .from('organizations')
        .select('id, name, type, city, address, phone, blood_bank_available, is_verified')
        .eq('is_verified', true)
        .order('name')

      if (!cancelled && !error && data) {
        setHospitals(data)
        setStats({
          hospitals: data.filter((h) => h.type === 'hospital').length,
          bloodBanks: data.filter((h) => h.type === 'blood_bank').length,
        })
      }
      if (!cancelled) setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filteredHospitals = hospitals.filter((h) => {
    const matchesCity = selectedCity === 'All Cities' || h.city === selectedCity
    const matchesType = selectedType === 'all' || h.type === selectedType
    return matchesCity && matchesType
  })

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Hospital & Blood Bank Directory
          </h1>
          <p className="text-gray-600">
            Find verified hospitals and blood banks near you
          </p>
          <div className="flex items-center justify-center gap-4 mt-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <span className="font-semibold text-text-dark">{stats.hospitals}+</span> Hospitals
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="font-semibold text-text-dark">{stats.bloodBanks}</span> Blood Banks
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedCity === city
                    ? 'bg-primary-red text-white'
                    : 'bg-white text-text-dark hover:bg-gray-100'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
          >
            <option value="all">All Types</option>
            <option value="hospital">Hospitals</option>
            <option value="blood_bank">Blood Banks</option>
            <option value="ngo">NGOs</option>
            <option value="lab">Labs</option>
          </select>
        </div>

        {loading ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600">Loading hospitals...</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHospitals.map((hospital) => (
              <Card key={hospital.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-red text-white rounded-lg flex items-center justify-center">
                      <Hospital className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-dark">{hospital.name}</h3>
                      <p className="text-xs text-gray-500 uppercase">
                        {hospital.type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  {hospital.is_verified && (
                    <div className="flex items-center gap-1 text-status-available">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-xs font-medium">Verified</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{hospital.address}, {hospital.city}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{hospital.phone}</span>
                  </div>
                </div>

                {hospital.blood_bank_available && (
                  <div className="flex items-center gap-2 text-sm text-status-available bg-green-50 rounded-lg px-3 py-2 mb-4">
                    <Clock className="w-4 h-4" />
                    <span>Blood Bank Available</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <a href={`tel:${hospital.phone}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Phone className="w-4 h-4 mr-2" />
                      Call Now
                    </Button>
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${hospital.address}, ${hospital.city}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button size="sm" className="w-full">
                      <MapPin className="w-4 h-4 mr-2" />
                      Directions
                    </Button>
                  </a>
                </div>
              </Card>
            ))}
          </div>
        )}

        {!loading && filteredHospitals.length === 0 && (
          <Card className="p-8 text-center">
            <Hospital className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              No hospitals found matching your criteria. Try a different filter.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
