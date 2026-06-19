import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Search, MessageCircle, Edit, Trash2, Calendar, Bell, BellOff } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { BloodGroupBadge } from '../components/ui/BloodGroupBadge'
import { supabase } from '../lib/supabase'
import { requestNotificationPermission, subscribeToPush, unsubscribeFromPush } from '../lib/notifications'
import { useEmergencyNotifications } from '../hooks/useEmergencyNotifications'
import type { Donor } from '../types/database'

export function Dashboard() {
  const navigate = useNavigate()
  const [donor, setDonor] = useState<Donor | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [notifEnabled, setNotifEnabled] = useState(() => Notification.permission === 'granted')
  const [notifLoading, setNotifLoading] = useState(false)

  useEmergencyNotifications(donor ? { blood_group: donor.blood_group, city: donor.city } : null)

  useEffect(() => {
    const phone = localStorage.getItem('khoon_phone')
    if (!phone) {
      navigate('/login')
      return
    }

    let cancelled = false
    const load = async () => {
      const { data } = await supabase
        .from('donors')
        .select('*')
        .eq('whatsapp_number', phone)
        .single()

      if (!cancelled) {
        if (data) {
          setDonor(data)
        } else {
          localStorage.removeItem('khoon_phone')
          navigate('/login')
        }
        setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [navigate])

  const toggleNotifications = async () => {
    setNotifLoading(true)

    if (notifEnabled) {
      await unsubscribeFromPush()
      setNotifEnabled(false)
    } else {
      const perm = await requestNotificationPermission()
      if (perm === 'granted') {
        const sub = await subscribeToPush()
        if (sub && donor) {
          await supabase.from('push_subscriptions').upsert({
            donor_id: donor.id,
            subscription: sub.toJSON(),
          }, { onConflict: 'donor_id' })
        }
        setNotifEnabled(true)
      }
    }
    setNotifLoading(false)
  }

  const toggleAvailability = async () => {
    if (!donor) return
    setUpdating(true)
    const { error } = await supabase
      .from('donors')
      .update({ is_available: !donor.is_available })
      .eq('id', donor.id)

    if (!error) {
      setDonor({ ...donor, is_available: !donor.is_available })
    }
    setUpdating(false)
  }

  const updateLastDonation = async () => {
    if (!donor) return
    setUpdating(true)
    const { error } = await supabase
      .from('donors')
      .update({ last_donation_date: new Date().toISOString().split('T')[0] })
      .eq('id', donor.id)

    if (!error) {
      setDonor({ ...donor, last_donation_date: new Date().toISOString().split('T')[0] })
    }
    setUpdating(false)
  }

  const deleteAccount = async () => {
    if (!donor || !confirm('Are you sure you want to delete your account? This cannot be undone.')) return
    setUpdating(true)
    const { error } = await supabase
      .from('donors')
      .delete()
      .eq('id', donor.id)

    if (!error) {
      localStorage.removeItem('khoon_phone')
      navigate('/')
    }
    setUpdating(false)
  }

  const logout = () => {
    localStorage.removeItem('khoon_phone')
    navigate('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-tinted py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!donor) {
    return (
      <div className="min-h-screen bg-background-tinted py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-600">Profile not found. Please register first.</p>
          <Button onClick={() => navigate('/register')} className="mt-4">
            Register as Donor
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text-dark mb-2">
              Welcome, {donor.full_name}!
            </h1>
            <p className="text-gray-600">Manage your donor profile</p>
          </div>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>

        {Notification.permission !== 'denied' && (
          <Card className={`p-4 mb-6 ${notifEnabled ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {notifEnabled ? (
                  <Bell className="w-5 h-5 text-green-600" />
                ) : (
                  <BellOff className="w-5 h-5 text-yellow-600" />
                )}
                <div>
                  <p className="text-sm font-medium text-text-dark">
                    {notifEnabled ? 'Emergency Alerts Active' : 'Enable Emergency Alerts'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {notifEnabled
                      ? 'You will be notified when someone in your city needs your blood type.'
                      : 'Get instant notifications when someone in your city needs blood.'}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant={notifEnabled ? 'outline' : 'primary'}
                onClick={toggleNotifications}
                disabled={notifLoading}
              >
                {notifLoading ? '...' : notifEnabled ? 'Disable' : 'Enable'}
              </Button>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-gray-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-text-dark">
                      {donor.full_name}
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <BloodGroupBadge bloodGroup={donor.blood_group} size="sm" />
                      <span className="text-gray-600">{donor.city}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Available:</span>
                  <button
                    onClick={toggleAvailability}
                    disabled={updating}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      donor.is_available ? 'bg-status-available' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        donor.is_available ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card className="p-6 text-center">
                <Search className="w-8 h-8 text-primary-red mx-auto mb-2" />
                <p className="text-3xl font-bold text-text-dark">
                  {donor.total_contacts}
                </p>
                <p className="text-sm text-gray-600">Found in Search</p>
              </Card>
              <Card className="p-6 text-center">
                <MessageCircle className="w-8 h-8 text-status-available mx-auto mb-2" />
                <p className="text-3xl font-bold text-text-dark">
                  {donor.total_contacts}
                </p>
                <p className="text-sm text-gray-600">WhatsApp Contacts</p>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-text-dark mb-4">
                Donation History
              </h3>
              <div className="flex items-center gap-3 text-gray-600">
                <Calendar className="w-5 h-5" />
                <div>
                  <p className="text-sm">Last Donation</p>
                  <p className="font-medium text-text-dark">
                    {donor.last_donation_date
                      ? new Date(donor.last_donation_date).toLocaleDateString('en-PK', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : 'No donations recorded'}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-text-dark mb-4">
                Profile Info
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-text-dark">{donor.whatsapp_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Donor Since</p>
                  <p className="font-medium text-text-dark">
                    {new Date(donor.created_at).toLocaleDateString('en-PK', {
                      year: 'numeric',
                      month: 'long',
                    })}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-text-dark mb-4">
                Actions
              </h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start" disabled={updating}>
                  <Edit className="w-5 h-5 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={updateLastDonation} disabled={updating}>
                  <Calendar className="w-5 h-5 mr-2" />
                  Update Last Donation
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-500 border-red-500 hover:bg-red-50"
                  onClick={deleteAccount}
                  disabled={updating}
                >
                  <Trash2 className="w-5 h-5 mr-2" />
                  Delete Account
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
