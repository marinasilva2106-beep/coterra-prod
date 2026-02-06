import { supabase } from './supabase'

type EventType =
  | 'page_view'
  | 'cta_click'
  | 'navigation_click'
  | 'service_click'
  | 'contact_method_click'
  | 'social_click'
  | 'error'

interface EventData {
  [key: string]: string | number | boolean | null
}

async function logEvent(
  eventType: EventType,
  eventData: EventData = {}
): Promise<void> {
  try {
    const { error } = await supabase.from('app_events').insert({
      event_type: eventType,
      event_data: eventData,
      user_agent: navigator.userAgent,
      screen_resolution: `${window.screen.width}x${window.screen.height}`,
      viewport_size: `${window.innerWidth}x${window.innerHeight}`,
      referrer: document.referrer || null,
      page_url: window.location.href,
    })

    if (error) {
      console.error('Analytics error:', error)
    }
  } catch (err) {
    console.error('Failed to log event:', err)
  }
}

export function trackPageView(page: string): void {
  logEvent('page_view', { page })
}

export function trackEvent(
  eventName: string,
  properties: EventData = {}
): void {
  const eventTypeMap: Record<string, EventType> = {
    cta_click: 'cta_click',
    navigation_click: 'navigation_click',
    service_click: 'service_click',
    contact_method_click: 'contact_method_click',
    social_click: 'social_click',
  }

  const eventType = eventTypeMap[eventName] || 'cta_click'
  logEvent(eventType, properties)
}

export function trackError(error: Error, context: EventData = {}): void {
  logEvent('error', {
    error_message: error.message,
    error_stack: error.stack || '',
    ...context,
  })
}
