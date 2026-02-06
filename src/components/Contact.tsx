import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react'
import { redirectToWhatsApp } from '../lib/whatsapp'
import { trackEvent } from '../lib/analytics'

const contactInfo = [
  {
    icon: MapPin,
    title: 'Endereço',
    content: 'Rua Exemplo, 123 - Centro, Cidade - UF',
  },
  {
    icon: Phone,
    title: 'Telefone',
    content: '(11) 9 9999-9999',
  },
  {
    icon: Mail,
    title: 'Email',
    content: 'contato@empresa.com.br',
  },
]

export default function Contact() {
  const handleContactClick = (method: string) => {
    trackEvent('contact_method_click', { method })
    redirectToWhatsApp('Olá! Gostaria de entrar em contato com vocês.')
  }

  return (
    <section id="contact" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Entre em Contato
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Estamos prontos para atender você. Entre em contato conosco pelo
            WhatsApp e teremos o prazer em ajudar.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {contactInfo.map((info) => {
            const Icon = info.icon
            return (
              <div
                key={info.title}
                className="text-center p-8 bg-gray-50 rounded-xl hover:bg-green-50 transition-colors duration-300"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {info.title}
                </h3>
                <p className="text-gray-600">{info.content}</p>
              </div>
            )
          })}
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-8 md:p-12 text-center shadow-2xl">
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Pronto para Começar?
            </h3>
            <p className="text-green-50 text-lg mb-8">
              Clique no botão abaixo e converse diretamente com nossa equipe
              pelo WhatsApp. Responderemos em instantes!
            </p>
            <button
              onClick={() => handleContactClick('whatsapp_main_cta')}
              className="inline-flex items-center justify-center px-10 py-5 bg-white text-green-600 font-bold rounded-lg hover:bg-gray-50 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 text-lg"
            >
              <MessageCircle className="mr-3 h-6 w-6" />
              Abrir WhatsApp Agora
            </button>
            <p className="text-green-50 text-sm mt-6">
              Atendimento de segunda a sexta, das 8h às 18h
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
