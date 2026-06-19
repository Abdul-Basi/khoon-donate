import { useState, useEffect } from 'react'
import { Calendar, MapPin, Clock, MessageCircle, Navigation } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'

interface BloodCamp {
  id: string
  title: string
  organization: { name: string } | null
  city: string
  location_address: string
  camp_date: string
  camp_time: string
  contact_number: string
}

const cities = ['All Cities', 'Layyah', 'Lahore', 'Karachi', 'Multan', 'Islamabad']

export function Camps() {
  const [selectedCity, setSelectedCity] = useState('All Cities')
  const [camps, setCamps] = useState<BloodCamp[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const { data, error } = await supabase
        .from('blood_camps')
        .select('id, title, organization:organizations(name), city, location_address, camp_date, camp_time, contact_number')
        .eq('is_approved', true)
        .gte('camp_date', new Date().toISOString().split('T')[0])
        .order('camp_date', { ascending: true })

      if (!cancelled && !error && data) {
        setCamps(data.map(c => ({
          ...c,
          organization: Array.isArray(c.organization) ? c.organization[0] : c.organization
        })))
      }
      if (!cancelled) setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filteredCamps =
    selectedCity === 'All Cities'
      ? camps
      : camps.filter((camp) => camp.city === selectedCity)

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Upcoming Blood Camps
          </h1>
          <p className="text-gray-600">
            Find blood donation camps near you
          </p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCity === city
                  ? 'bg-primary-red text-white'
                  : 'bg-white text-text-dark hover:bg-gray-100'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {loading ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600">Loading camps...</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCamps.map((camp) => (
              <Card key={camp.id} className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-primary-red text-white rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-7 h-7" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-text-dark">
                      {camp.title}
                    </h3>
                    <p className="text-sm text-gray-600">{camp.organization?.name}</p>
                    
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(camp.camp_date).toLocaleDateString('en-PK', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{camp.camp_time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{camp.location_address}, {camp.city}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${camp.location_address}, ${camp.city}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1"
                      >
                        <Button variant="outline" size="sm" className="w-full">
                          <Navigation className="w-4 h-4 mr-2" />
                          Get Directions
                        </Button>
                      </a>
                      <a
                        href={`https://wa.me/${camp.contact_number.replace(
                          '+',
                          ''
                        )}?text=${encodeURIComponent(
                          `Hi, I want to donate blood at ${camp.title}. Is there any specific requirement?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1"
                      >
                        <Button size="sm" className="w-full bg-status-available hover:bg-green-700">
                          <MessageCircle className="w-4 h-4 mr-2" />
                          WhatsApp
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {!loading && filteredCamps.length === 0 && (
          <Card className="p-8 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              No blood camps found in {selectedCity}. Check other cities or try again later.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
