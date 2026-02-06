import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import { trackEvent } from '../lib/analytics'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (section: string) => {
    setIsMenuOpen(false)
    trackEvent('navigation_click', { section })
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-green-600">EmpresaLogo</h1>
          </div>

          <nav className="hidden md:flex space-x-8">
            <a
              href="#home"
              onClick={() => handleNavClick('home')}
              className="text-gray-700 hover:text-green-600 transition-colors font-medium"
            >
              Início
            </a>
            <a
              href="#services"
              onClick={() => handleNavClick('services')}
              className="text-gray-700 hover:text-green-600 transition-colors font-medium"
            >
              Serviços
            </a>
            <a
              href="#about"
              onClick={() => handleNavClick('about')}
              className="text-gray-700 hover:text-green-600 transition-colors font-medium"
            >
              Sobre
            </a>
            <a
              href="#contact"
              onClick={() => handleNavClick('contact')}
              className="text-gray-700 hover:text-green-600 transition-colors font-medium"
            >
              Contato
            </a>
          </nav>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <nav className="px-4 pt-2 pb-4 space-y-2">
            <a
              href="#home"
              onClick={() => handleNavClick('home')}
              className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors"
            >
              Início
            </a>
            <a
              href="#services"
              onClick={() => handleNavClick('services')}
              className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors"
            >
              Serviços
            </a>
            <a
              href="#about"
              onClick={() => handleNavClick('about')}
              className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors"
            >
              Sobre
            </a>
            <a
              href="#contact"
              onClick={() => handleNavClick('contact')}
              className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors"
            >
              Contato
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
