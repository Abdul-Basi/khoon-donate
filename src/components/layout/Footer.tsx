import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="bg-text-dark text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-6 h-6 text-primary-red" />
              <span className="text-lg font-bold">Khoon Connect</span>
            </div>
            <p className="text-gray-400 text-sm">
              Connecting blood donors with those in need across Pakistan.
              Born in Fatehpur, Layyah.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <nav className="flex flex-col gap-2">
              <Link to="/search" className="text-gray-400 hover:text-white text-sm">
                Find Donors
              </Link>
              <Link to="/register" className="text-gray-400 hover:text-white text-sm">
                Become a Donor
              </Link>
              <Link to="/emergency" className="text-gray-400 hover:text-white text-sm">
                Emergency Request
              </Link>
              <Link to="/hospitals" className="text-gray-400 hover:text-white text-sm">
                Hospital Directory
              </Link>
            </nav>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contact</h3>
            <p className="text-gray-400 text-sm mb-2">
              Tech for Good Pakistan
            </p>
            <a
              href="https://wa.me/+923266880134"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-red hover:text-white text-sm"
            >
              WhatsApp Support
            </a>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Khoon Connect Pakistan. All rights reserved.</p>
          <p className="mt-1">
            This platform does not store any medical data. Use at your own discretion.
          </p>
        </div>
      </div>
    </footer>
  )
}