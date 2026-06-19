import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Check, User, MapPin } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { supabase } from '../lib/supabase'

const step1Schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  blood_group: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  whatsapp_number: z.string().regex(/^\+?92\d{10}$/, 'Enter valid WhatsApp number (+92XXXXXXXXXX)'),
  age: z.number().min(18, 'Must be at least 18 years old').max(65, 'Maximum age is 65').optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
})

const step2Schema = z.object({
  city: z.string().min(2, 'City is required'),
  district: z.string().min(2, 'District is required'),
  province: z.string().min(2, 'Province is required'),
})

type Step1Data = z.infer<typeof step1Schema>
type Step2Data = z.infer<typeof step2Schema>

export function Register() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<Partial<Step1Data & Step2Data>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const step1Form = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
  })

  const step2Form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
  })

  const handleStep1Submit = (data: Step1Data) => {
    setFormData({ ...formData, ...data })
    setStep(2)
  }

  const handleStep2Submit = async (data: Step2Data) => {
    setLoading(true)
    setError('')

    const allData = { ...formData, ...data }

    const { error: insertError } = await supabase.from('donors').insert({
      full_name: allData.full_name!,
      blood_group: allData.blood_group!,
      whatsapp_number: allData.whatsapp_number!,
      city: allData.city!,
      district: allData.district!,
      province: allData.province!,
      age: allData.age,
      gender: allData.gender,
    })

    if (insertError) {
      if (insertError.code === '23505') {
        setError('This WhatsApp number is already registered. Please login.')
      } else {
        setError('Registration failed. Please try again.')
      }
      setLoading(false)
      return
    }

    localStorage.setItem('khoon_phone', allData.whatsapp_number!)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            Register as Donor
          </h1>
          <p className="text-gray-600">
            Step {step} of 2
          </p>
          <div className="flex justify-center gap-2 mt-4">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`w-8 h-2 rounded-full ${
                  s <= step ? 'bg-primary-red' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        <Card className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={step1Form.handleSubmit(handleStep1Submit)}>
              <h2 className="text-xl font-semibold text-text-dark mb-6 flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-dark mb-1">
                    Full Name *
                  </label>
                  <input
                    {...step1Form.register('full_name')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                    placeholder="Enter your full name"
                  />
                  {step1Form.formState.errors.full_name && (
                    <p className="text-red-500 text-sm mt-1">
                      {step1Form.formState.errors.full_name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-dark mb-1">
                    Blood Group *
                  </label>
                  <select
                    {...step1Form.register('blood_group')}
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
                  {step1Form.formState.errors.blood_group && (
                    <p className="text-red-500 text-sm mt-1">
                      {step1Form.formState.errors.blood_group.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-dark mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    {...step1Form.register('whatsapp_number')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                    placeholder="+92XXXXXXXXXX"
                  />
                  {step1Form.formState.errors.whatsapp_number && (
                    <p className="text-red-500 text-sm mt-1">
                      {step1Form.formState.errors.whatsapp_number.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-dark mb-1">
                      Age (Optional)
                    </label>
                    <input
                      type="number"
                      {...step1Form.register('age', { valueAsNumber: true })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                      placeholder="18-65"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-dark mb-1">
                      Gender (Optional)
                    </label>
                    <select
                      {...step1Form.register('gender')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <Button type="submit" className="w-full">
                  Continue
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={step2Form.handleSubmit(handleStep2Submit)}>
              <h2 className="text-xl font-semibold text-text-dark mb-6 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Location Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-dark mb-1">
                    City *
                  </label>
                  <input
                    {...step2Form.register('city')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                    placeholder="Enter your city"
                  />
                  {step2Form.formState.errors.city && (
                    <p className="text-red-500 text-sm mt-1">
                      {step2Form.formState.errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-dark mb-1">
                    District *
                  </label>
                  <input
                    {...step2Form.register('district')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                    placeholder="Enter your district"
                  />
                  {step2Form.formState.errors.district && (
                    <p className="text-red-500 text-sm mt-1">
                      {step2Form.formState.errors.district.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-dark mb-1">
                    Province *
                  </label>
                  <select
                    {...step2Form.register('province')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-red focus:border-transparent"
                  >
                    <option value="">Select Province</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Sindh">Sindh</option>
                    <option value="KPK">KPK</option>
                    <option value="Balochistan">Balochistan</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="AJK">AJK</option>
                    <option value="GB">GB</option>
                  </select>
                  {step2Form.formState.errors.province && (
                    <p className="text-red-500 text-sm mt-1">
                      {step2Form.formState.errors.province.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                  disabled={loading}
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  <Check className="w-5 h-5 mr-2" />
                  {loading ? 'Registering...' : 'Register'}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}
