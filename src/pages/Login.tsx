import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Phone, Shield } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'

const phoneSchema = z.object({
  phone: z.string().regex(/^\+?92\d{10}$/, 'Enter valid WhatsApp number (+92XXXXXXXXXX)'),
})

type PhoneData = z.infer<typeof phoneSchema>

export function Login() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const phoneForm = useForm<PhoneData>({
    resolver: zodResolver(phoneSchema),
  })

  const handlePhoneSubmit = async (data: PhoneData) => {
    setLoading(true)
    setError('')

    const { data: donor, error: fetchError } = await supabase
      .from('donors')
      .select('id, whatsapp_number')
      .eq('whatsapp_number', data.phone)
      .single()

    if (fetchError || !donor) {
      setError('No account found with this number. Please register first.')
      setLoading(false)
      return
    }

    localStorage.setItem('khoon_phone', donor.whatsapp_number)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-background-tinted py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-red text-white rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Donor Login
          </h1>
          <p className="text-gray-600">
            Enter your WhatsApp number to access your dashboard
          </p>
        </div>

        <Card className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={phoneForm.handleSubmit(handlePhoneSubmit)}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-dark mb-1">
                  WhatsApp Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    {...phoneForm.register('phone')}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                    placeholder="+92XXXXXXXXXX"
                  />
                </div>
                {phoneForm.formState.errors.phone && (
                  <p className="text-red-500 text-sm mt-1">
                    {phoneForm.formState.errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <Button type="submit" className="w-full mt-6" disabled={loading}>
              <Shield className="w-5 h-5 mr-2" />
              {loading ? 'Logging in...' : 'Access Dashboard'}
            </Button>

            <p className="text-center text-sm text-gray-600 mt-4">
              Don't have an account?{' '}
              <a href="/register" className="text-primary-red hover:underline">
                Register now
              </a>
            </p>
          </form>
        </Card>
      </div>
    </div>
  )
}
