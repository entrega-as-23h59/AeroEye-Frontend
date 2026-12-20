import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import { getStoredToken } from './api'

window.Pusher = Pusher

let echoInstance = null

function getApiBaseUrl() {
  const configured = String(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').trim()
  return configured.replace(/\/+$/, '')
}

function getAuthEndpoint() {
  const base = getApiBaseUrl()
  return base.endsWith('/api')
    ? `${base}/broadcasting/auth`
    : `${base}/api/broadcasting/auth`
}

export function initEcho() {
  const token = getStoredToken()
  if (!token) {
    return null
  }

  const key = import.meta.env.VITE_REVERB_APP_KEY
  if (!key) {
    return null
  }

  if (echoInstance) {
    return echoInstance
  }

  const host = import.meta.env.VITE_REVERB_HOST || '127.0.0.1'
  const port = Number(import.meta.env.VITE_REVERB_PORT || 8080)
  const scheme = import.meta.env.VITE_REVERB_SCHEME || 'http'
  const forceTLS = scheme === 'https'

  echoInstance = new Echo({
    broadcaster: 'reverb',
    key,
    wsHost: host,
    wsPort: port,
    wssPort: port,
    forceTLS,
    enabledTransports: ['ws', 'wss'],
    authEndpoint: getAuthEndpoint(),
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    },
  })

  window.Echo = echoInstance
  return echoInstance
}

export function disconnectEcho() {
  if (echoInstance) {
    try {
      echoInstance.disconnect()
    } catch {
    }
    echoInstance = null
  }

  if (window.Echo) {
    window.Echo = null
  }
}
