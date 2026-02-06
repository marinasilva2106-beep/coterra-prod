import { Zap, Shield, TrendingUp, MessageCircle } from 'lucide-react'
import { redirectToWhatsApp } from '../lib/whatsapp'
import { trackEvent } from '../lib/analytics'

const services = [
  {
    icon: Zap,
    title: 'Soluções Rápidas',
    description:
      'Implementação ágil e eficiente de soluções customizadas para seu negócio.',
  },
  {
    icon: Shield,
    title: 'Segurança',
    description:
      'Proteção máxima para seus dados e informações com tecnologia de ponta.',
  },
  {
    icon: TrendingUp,
    title: 'Crescimento',
    description:
      'Estratégias comprovadas para impulsionar o crescimento da sua empresa.',
  },
]

export default function Services() {
  const handleServiceClick = (serviceTitle: string) => {
    trackEvent('service_click', { service: serviceTitle })
    redirectToWhatsApp(`Olá! Gostaria de saber mais sobre: ${serviceTitle}`)
  }

  return (
    <section id="services" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Nossos Serviços
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Oferecemos soluções completas e personalizadas para atender às
            necessidades específicas do seu negócio.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {services.map((service) => {
            const Icon = service.icon
            return (
              <div
                key={service.title}
                className="p-8 bg-gray-50 rounded-xl hover:bg-green-50 transition-all duration-300 hover:shadow-lg cursor-pointer group"
                onClick={() => handleServiceClick(service.title)}
              >
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mb-6 group-hover:bg-green-600 transition-colors duration-300">
                  <Icon className="h-8 w-8 text-green-600 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {service.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                  {service.description}
                </p>
                <div className="flex items-center text-green-600 font-semibold group-hover:text-green-700">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  <span className="text-sm">Fale conosco</span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="text-center">
          <button
            onClick={() => {
              trackEvent('cta_click', { location: 'services', type: 'whatsapp' })
              redirectToWhatsApp('Olá! Gostaria de conhecer todos os seus serviços.')
            }}
            className="inline-flex items-center justify-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            Solicite um Orçamento
          </button>
        </div>
      </div>
    </section>
  )
}
