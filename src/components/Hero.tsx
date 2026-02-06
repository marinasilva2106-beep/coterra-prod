import { MessageCircle, ArrowRight } from 'lucide-react'
import { redirectToWhatsApp } from '../lib/whatsapp'
import { trackEvent } from '../lib/analytics'

export default function Hero() {
  const handleWhatsAppClick = () => {
    trackEvent('cta_click', { location: 'hero', type: 'whatsapp' })
    redirectToWhatsApp('Olá! Vim através do site institucional.')
  }

  return (
    <section
      id="home"
      className="pt-24 md:pt-32 pb-16 md:pb-24 bg-gradient-to-b from-green-50 to-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 md:space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              Soluções Inovadoras para{' '}
              <span className="text-green-600">Seu Negócio</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
              Transformamos ideias em resultados. Conecte-se conosco e descubra
              como podemos impulsionar o crescimento da sua empresa.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleWhatsAppClick}
                className="inline-flex items-center justify-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Fale Conosco no WhatsApp
              </button>
              <a
                href="#services"
                onClick={() => trackEvent('cta_click', { location: 'hero', type: 'services' })}
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-green-600 font-semibold rounded-lg border-2 border-green-600 hover:bg-green-50 transition-all duration-200"
              >
                Nossos Serviços
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-green-400 to-green-600 shadow-2xl transform rotate-3 hover:rotate-6 transition-transform duration-300">
              <div className="absolute inset-0 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center text-white p-8">
                  <MessageCircle className="h-24 w-24 mx-auto mb-4" />
                  <p className="text-2xl font-bold">Estamos Prontos</p>
                  <p className="text-lg">para Atender Você</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
