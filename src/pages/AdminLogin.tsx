import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Shield, Phone, KeyRound } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'

const adminLoginSchema = z.object({
  phone: z.string().regex(/^\+?92\d{10}$/, 'Enter valid phone number (+92XXXXXXXXXX)'),
  secretCode: z.string().min(4, 'Secret code is required'),
})

type AdminLoginData = z.infer<typeof adminLoginSchema>

export function AdminLogin() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginData>({
    resolver: zodResolver(adminLoginSchema),
  })

  const onSubmit = async (data: AdminLoginData) => {
    setLoading(true)
    setError('')

    const { data: admin, error: fetchError } = await supabase
      .from('admin_users')
      .select('id')
      .eq('phone', data.phone)
      .eq('secret_code', data.secretCode)
      .single()

    if (fetchError || !admin) {
      setError('Invalid credentials. Access denied.')
      setLoading(false)
      return
    }

    localStorage.setItem('khoon_admin', 'true')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen bg-background-tinted py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-dark text-white rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Admin Access
          </h1>
          <p className="text-gray-600">
            Authorized personnel only
          </p>
        </div>

        <Card className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  {...register('phone')}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                  placeholder="+92XXXXXXXXXX"
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">
                Secret Code
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  {...register('secretCode')}
                  type="password"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                  placeholder="Enter secret code"
                />
              </div>
              {errors.secretCode && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.secretCode.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full mt-4" disabled={loading}>
              <Shield className="w-5 h-5 mr-2" />
              {loading ? 'Verifying...' : 'Access Panel'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
