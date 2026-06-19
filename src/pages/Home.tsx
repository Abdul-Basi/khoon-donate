import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Search, AlertTriangle, Calendar, MapPin, Shield } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'

interface EmergencyAlert {
  id: string
  blood_group: string
  city: string
  message: string
}

interface UpcomingCamp {
  id: string
  title: string
  city: string
  camp_date: string
  camp_time: string
}

export function Home() {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([])
  const [camps, setCamps] = useState<UpcomingCamp[]>([])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const [alertsRes, campsRes] = await Promise.all([
        supabase
          .from('emergency_requests')
          .select('id, blood_group, city, message')
          .eq('is_active', true)
          .gte('expires_at', new Date().toISOString())
          .limit(3),
        supabase
          .from('blood_camps')
          .select('id, title, city, camp_date, camp_time')
          .eq('is_approved', true)
          .gte('camp_date', new Date().toISOString().split('T')[0])
          .order('camp_date', { ascending: true })
          .limit(3),
      ])
      if (!cancelled) {
        if (alertsRes.data) setAlerts(alertsRes.data)
        if (campsRes.data) setCamps(campsRes.data)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="bg-background-tinted min-h-screen">
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <Heart className="w-16 h-16 text-primary-red" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-dark mb-4">
            خون کنیکٹ پاکستان
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Connect with blood donors across Pakistan. Save lives, one drop at a time.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/emergency">
              <Button size="lg" variant="primary" className="w-full sm:w-auto">
                <AlertTriangle className="w-5 h-5 mr-2" />
                I Need Blood
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Heart className="w-5 h-5 mr-2" />
                Register as Donor
              </Button>
            </Link>
          </div>

          {alerts.length > 0 && (
            <Card variant="tinted" className="p-6 max-w-md mx-auto mb-12">
              <div className="flex items-center gap-3 text-primary-dark">
                <AlertTriangle className="w-6 h-6" />
                <div className="text-left">
                  <p className="font-semibold">Emergency Alert</p>
                  {alerts.map((alert) => (
                    <p key={alert.id} className="text-sm text-gray-600">
                      {alert.blood_group} blood urgently needed in {alert.city}.
                    </p>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      <section className="py-12 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-text-dark text-center mb-8">
            Find Blood Donors
          </h2>
          <div className="max-w-xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-text-dark mb-2">
                  Blood Group
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent">
                  <option value="">Select Blood Group</option>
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
                  placeholder="Enter your city"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                />
              </div>
              <div className="sm:self-end">
                <Link to="/search">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Search className="w-5 h-5 mr-2" />
                    Search
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-text-dark text-center mb-8">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-red text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-text-dark mb-2">Register</h3>
              <p className="text-gray-600">
                Sign up with your phone number and blood group. Takes less than 2 minutes.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-red text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-text-dark mb-2">Search</h3>
              <p className="text-gray-600">
                Find nearby donors by blood group and city. No login required.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-red text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-text-dark mb-2">Connect</h3>
              <p className="text-gray-600">
                Contact donors directly via WhatsApp with one tap.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-text-dark text-center mb-8">
            Upcoming Blood Camps
          </h2>
          {camps.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {camps.map((camp) => (
                <Card key={camp.id} className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary-red text-white rounded-lg flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-dark">{camp.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{camp.city}</p>
                      <p className="text-sm text-primary-red mt-2">
                        {new Date(camp.camp_date).toLocaleDateString('en-PK', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })} • {camp.camp_time}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming blood camps at the moment.</p>
            </Card>
          )}
        </div>
      </section>

      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-text-dark mb-4">
            Install Khoon Connect
          </h2>
          <p className="text-gray-600 mb-6">
            Add to your home screen for instant access and offline support.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-5 h-5 text-status-available" />
              <span>Instant Load</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-5 h-5 text-status-available" />
              <span>Offline Access</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-5 h-5 text-status-available" />
              <span>Emergency Alerts</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
