import { Facebook, Instagram, Linkedin, MessageCircle } from 'lucide-react'
import { redirectToWhatsApp } from '../lib/whatsapp'
import { trackEvent } from '../lib/analytics'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const handleSocialClick = (platform: string) => {
    trackEvent('social_click', { platform })
  }

  const handleFooterWhatsAppClick = () => {
    trackEvent('cta_click', { location: 'footer', type: 'whatsapp' })
    redirectToWhatsApp('Olá! Entrei em contato através do rodapé do site.')
  }

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <h3 className="text-2xl font-bold text-green-500 mb-4">
              EmpresaLogo
            </h3>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Transformando ideias em realidade. Soluções inovadoras para
              impulsionar o crescimento do seu negócio.
            </p>
            <button
              onClick={handleFooterWhatsAppClick}
              className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Fale Conosco
            </button>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4">Links Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#home"
                  className="text-gray-400 hover:text-green-500 transition-colors"
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  className="text-gray-400 hover:text-green-500 transition-colors"
                >
                  Serviços
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  className="text-gray-400 hover:text-green-500 transition-colors"
                >
                  Sobre
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  className="text-gray-400 hover:text-green-500 transition-colors"
                >
                  Contato
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4">Redes Sociais</h4>
            <div className="flex space-x-4">
              <button
                onClick={() => handleSocialClick('facebook')}
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-green-600 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </button>
              <button
                onClick={() => handleSocialClick('instagram')}
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-green-600 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </button>
              <button
                onClick={() => handleSocialClick('linkedin')}
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-green-600 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
          <p>
            &copy; {currentYear} EmpresaLogo. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
