import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertTriangle, Phone, Hospital, MapPin } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'

const emergencySchema = z.object({
  blood_group: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  city: z.string().min(2, 'City is required'),
  hospital_name: z.string().min(2, 'Hospital name is required'),
  contact_number: z.string().regex(/^\+?92\d{11}$/, 'Enter valid WhatsApp number'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type EmergencyData = z.infer<typeof emergencySchema>

export function Emergency() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmergencyData>({
    resolver: zodResolver(emergencySchema),
  })

  const onSubmit = async (data: EmergencyData) => {
    setLoading(true)
    setError('')

    const { error: insertError } = await supabase
      .from('emergency_requests')
      .insert({
        blood_group: data.blood_group,
        city: data.city,
        contact_number: data.contact_number,
        hospital_name: data.hospital_name,
        message: data.message,
      })

    if (insertError) {
      setError('Failed to send emergency request. Please try again.')
      setLoading(false)
      return
    }

    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background-tinted py-12 px-4">
        <div className="max-w-md mx-auto text-center">
          <Card className="p-8">
            <div className="w-16 h-16 bg-status-available text-white rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-text-dark mb-2">
              Emergency Alert Sent!
            </h2>
            <p className="text-gray-600 mb-6">
              All matching donors in your city have been notified. You will receive
              WhatsApp messages from donors shortly.
            </p>
            <div className="bg-background-tinted rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600">
                Rate limit: 1 emergency request per 24 hours per phone number.
              </p>
            </div>
            <Button onClick={() => setSubmitted(false)} className="w-full">
              Send Another Request
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-dark text-white rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Emergency Blood Request
          </h1>
          <p className="text-gray-600">
            Send an urgent alert to all matching donors in your city.
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                <BloodGroupIcon className="w-4 h-4 inline mr-1" />
                Blood Group Needed *
              </label>
              <select
                {...register('blood_group')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
              >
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
              {errors.blood_group && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.blood_group.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                <MapPin className="w-4 h-4 inline mr-1" />
                City *
              </label>
              <input
                {...register('city')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                placeholder="Enter city name"
              />
              {errors.city && (
                <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                <Hospital className="w-4 h-4 inline mr-1" />
                Hospital Name *
              </label>
              <input
                {...register('hospital_name')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                placeholder="Enter hospital name"
              />
              {errors.hospital_name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.hospital_name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                <Phone className="w-4 h-4 inline mr-1" />
                WhatsApp Number *
              </label>
              <input
                {...register('contact_number')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                placeholder="+92XXXXXXXXXX"
              />
              {errors.contact_number && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.contact_number.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                Message *
              </label>
              <textarea
                {...register('message')}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                placeholder="Describe the emergency situation..."
              />
              {errors.message && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.message.message}
                </p>
              )}
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-primary-dark flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-primary-dark">Important:</p>
                  <ul className="mt-1 space-y-1 text-gray-600">
                    <li>• This will notify ALL matching donors in your city</li>
                    <li>• Rate limited to 1 request per 24 hours</li>
                    <li>• Phone OTP verification required</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              <AlertTriangle className="w-5 h-5 mr-2" />
              {loading ? 'Sending...' : 'Send Emergency Alert'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

function BloodGroupIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
    </svg>
  )
}
