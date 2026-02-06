import { Users, Award, Target, MessageCircle } from 'lucide-react'
import { redirectToWhatsApp } from '../lib/whatsapp'
import { trackEvent } from '../lib/analytics'

const stats = [
  { icon: Users, value: '500+', label: 'Clientes Satisfeitos' },
  { icon: Award, value: '10+', label: 'Anos de Experiência' },
  { icon: Target, value: '1000+', label: 'Projetos Concluídos' },
]

export default function About() {
  const handleAboutClick = () => {
    trackEvent('cta_click', { location: 'about', type: 'whatsapp' })
    redirectToWhatsApp('Olá! Gostaria de saber mais sobre a empresa.')
  }

  return (
    <section id="about" className="py-16 md:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Sobre Nós
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Somos uma empresa comprometida em entregar soluções de excelência
              que transformam negócios. Com uma equipe experiente e apaixonada,
              trabalhamos lado a lado com nossos clientes para alcançar
              resultados extraordinários.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed">
              Nossa missão é ser o parceiro estratégico que sua empresa precisa
              para crescer de forma sustentável e inovadora no mercado atual.
            </p>
            <button
              onClick={handleAboutClick}
              className="inline-flex items-center justify-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Conheça Nossa História
            </button>
          </div>

          <div className="space-y-6">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className="flex items-center space-x-4 p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="flex-shrink-0 w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center">
                    <Icon className="h-8 w-8 text-green-600" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">
                      {stat.value}
                    </div>
                    <div className="text-gray-600">{stat.label}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
