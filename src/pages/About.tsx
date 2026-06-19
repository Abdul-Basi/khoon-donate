import { Heart, ExternalLink, AlertTriangle } from 'lucide-react'
import { Card } from '../components/ui/Card'

export function About() {
  return (
    <div className="min-h-screen bg-background-tinted py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Heart className="w-16 h-16 text-primary-red" />
          </div>
          <h1 className="text-3xl font-bold text-text-dark mb-2">
            About Khoon Connect
          </h1>
          <p className="text-lg text-gray-600">خون کنیکٹ پاکستان</p>
        </div>

        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-text-dark mb-4">
            Our Story
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              <strong className="text-primary-red">Born in Fatehpur, Layyah</strong> —
              Khoon Connect was created from a personal emergency. When a family member
              needed blood urgently, there was no organized system to find donors. The
              search began with a simple WhatsApp group.
            </p>
            <p>
              What started as a local initiative in Layyah has grown into a mission to
              connect blood donors across Pakistan with those in need. Our goal is simple:
              no one should die because they couldn't find a blood donor in time.
            </p>
            <p>
              Khoon Connect is a <strong>free platform</strong> for end users. We believe
              saving lives should never come with a cost.
            </p>
          </div>
        </Card>

        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-text-dark mb-4">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-red text-white rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                1
              </div>
              <h3 className="font-semibold text-text-dark mb-1">Register</h3>
              <p className="text-sm text-gray-600">
                Sign up with your blood group and WhatsApp number
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-red text-white rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                2
              </div>
              <h3 className="font-semibold text-text-dark mb-1">Search</h3>
              <p className="text-sm text-gray-600">
                Find donors by blood group and city — no login needed
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-red text-white rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                3
              </div>
              <h3 className="font-semibold text-text-dark mb-1">Connect</h3>
              <p className="text-sm text-gray-600">
                Contact donors directly via WhatsApp with one tap
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-text-dark mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-primary-dark" />
            Disclaimer
          </h2>
          <div className="space-y-3 text-sm text-gray-600">
            <p>
              Khoon Connect is a <strong>volunteer-based platform</strong> that connects
              donors with those in need. We do not:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Store any medical or health records</li>
              <li>Guarantee donor availability</li>
              <li>Take responsibility for blood quality or safety</li>
              <li>Facilitate any financial transactions for blood</li>
            </ul>
            <p>
              Blood donation should always be <strong>voluntary and unpaid</strong>.
              Any requests for payment should be reported immediately.
            </p>
          </div>
        </Card>

        <Card className="p-8 text-center">
          <p className="text-gray-600 mb-2">Developed by</p>
          <p className="text-lg font-bold text-text-dark">Tech for Good Pakistan</p>
          <p className="text-sm text-gray-500 mt-4">Version 2.4.0</p>
          <a
            href="https://wa.me/+923266880134"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-primary-red hover:underline"
          >
            Contact Developer <ExternalLink className="w-4 h-4" />
          </a>
        </Card>
      </div>
    </div>
  )
}