const CONTAINER_ID = 'GTM-WPQQM62H'
const CONSENT_KEY = 'friendcheck-analytics-consent'
let initialized = false
let gtag

export function hasAnalyticsConsent() {
  return localStorage.getItem(CONSENT_KEY) === 'granted'
}

export function setAnalyticsConsent(granted) {
  localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied')
  if (initialized) {
    gtag('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
      ad_storage: 'denied',
    })
  }
  if (granted) initializeAnalytics()
}

export function initializeAnalytics() {
  if (initialized || !hasAnalyticsConsent()) return
  initialized = true
  window.dataLayer = window.dataLayer || []
  gtag = (...args) => window.dataLayer.push(args)
  window.gtag = gtag
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
  })
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  if (hasAnalyticsConsent()) {
    gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
    })
  }
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER_ID}`
  document.head.appendChild(script)
}

export function track(eventName, parameters = {}) {
  if (!hasAnalyticsConsent()) return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: eventName, ...parameters })
}
