import { useState } from 'react'
import { Search as SearchIcon, MessageCircle, Filter } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { BloodGroupBadge } from '../components/ui/BloodGroupBadge'
import { supabase } from '../lib/supabase'
import type { BloodGroup } from '../types/database'

interface DonorResult {
  id: string
  full_name: string
  blood_group: BloodGroup
  city: string
  is_available: boolean
  whatsapp_number: string
  total_contacts: number
}

export function Search() {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('')
  const [city, setCity] = useState('')
  const [results, setResults] = useState<DonorResult[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    setLoading(true)
    let query = supabase
      .from('donors')
      .select('id, full_name, blood_group, city, is_available, whatsapp_number, total_contacts')
      .eq('is_available', true)

    if (bloodGroup) {
      query = query.eq('blood_group', bloodGroup)
    }
    if (city) {
      query = query.ilike('city', `%${city}%`)
    }

    const { data, error } = await query
    if (!error && data) {
      setResults(data)
    }
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Find Blood Donors
          </h1>
          <p className="text-gray-600">
            Search by blood group and city. No login required.
          </p>
        </div>

        <Card className="p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-text-dark mb-2">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup | '')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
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
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-text-dark mb-2">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
              />
            </div>
            <div className="sm:self-end">
              <Button onClick={handleSearch} size="lg" className="w-full md:w-auto" disabled={loading}>
                <SearchIcon className="w-5 h-5 mr-2" />
                {loading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>
        </Card>

        {searched && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-text-dark font-medium">
                {results.length} donor{results.length !== 1 ? 's' : ''} found
              </p>
              <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-text-dark">
                <Filter className="w-4 h-4" />
                Filter
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((donor) => (
                <Card key={donor.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <BloodGroupBadge bloodGroup={donor.blood_group} />
                      <div>
                        <h3 className="font-semibold text-text-dark">
                          {donor.full_name}
                        </h3>
                        <p className="text-sm text-gray-600">{donor.city}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Found in {donor.total_contacts} searches
                        </p>
                      </div>
                    </div>
                    <div
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        donor.is_available
                          ? 'bg-green-100 text-status-available'
                          : 'bg-orange-100 text-status-unavailable'
                      }`}
                    >
                      {donor.is_available ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                  <div className="mt-4">
                    <a
                      href={`https://wa.me/${donor.whatsapp_number.replace('+', '')}?text=${encodeURIComponent(
                        `Hi ${donor.full_name}, I need ${donor.blood_group} blood. Can you help?`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full"
                    >
                      <Button
                        variant="primary"
                        className="w-full bg-status-available hover:bg-green-700"
                        disabled={!donor.is_available}
                      >
                        <MessageCircle className="w-5 h-5 mr-2" />
                        Contact on WhatsApp
                      </Button>
                    </a>
                  </div>
                </Card>
              ))}
            </div>

            {results.length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-gray-600">
                  No donors found matching your criteria. Try a different search.
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
