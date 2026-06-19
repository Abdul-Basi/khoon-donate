import { Link } from 'react-router-dom'
import { Heart, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Search', path: '/search' },
  { name: 'Emergency', path: '/emergency' },
  { name: 'Camps', path: '/camps' },
  { name: 'Hospitals', path: '/hospitals' },
  { name: 'About', path: '/about' },
]

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <Heart className="w-8 h-8 text-primary-red" />
            <span className="text-xl font-bold text-text-dark">
              Khoon Connect
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-text-dark hover:text-primary-red transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-primary-red border border-primary-red rounded-lg hover:bg-primary-red hover:text-white transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-red rounded-lg hover:bg-primary-dark transition-colors"
            >
              Register
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-text-dark"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="px-4 py-2 text-text-dark hover:bg-background-tinted rounded-lg"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <Link
                to="/login"
                className="mx-4 py-2 text-center text-primary-red border border-primary-red rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="mx-4 py-2 text-center text-white bg-primary-red rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Register
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}