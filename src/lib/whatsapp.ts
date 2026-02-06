const WHATSAPP_NUMBER = '5511999999999'

export function redirectToWhatsApp(message: string = '') {
  const encodedMessage = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
}

export function getWhatsAppLink(message: string = ''): string {
  const encodedMessage = encodeURIComponent(message)
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`
}
