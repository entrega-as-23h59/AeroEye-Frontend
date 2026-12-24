import { DEFAULT_API_URL } from '@/config'

const TOKEN_STORAGE_KEY = 'aeroeye_token'

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY) || null
  } catch {
    return null
  }
}

export function setStoredToken(token) {
  try {
    if (!token) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      sessionStorage.removeItem(TOKEN_STORAGE_KEY)
      return
    }
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    /* storage may be unavailable */
  }
}

function buildUrl(path) {
  if (!path) return DEFAULT_API_URL
  if (/^https?:\/\//i.test(path)) return path
  return `${DEFAULT_API_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true, onUnauthorized } = options

  const requestHeaders = { Accept: 'application/json', ...headers }
  let payload = body

  if (body !== undefined && body !== null) {
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      // Let the browser set the multipart boundary.
    } else if (typeof body === 'string') {
      if (!requestHeaders['Content-Type'] && !requestHeaders['content-type']) {
        requestHeaders['Content-Type'] = 'application/json'
      }
    } else {
      requestHeaders['Content-Type'] = 'application/json'
      payload = JSON.stringify(body)
    }
  }

  if (auth !== false) {
    const token = getStoredToken()
    if (token) requestHeaders.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers: requestHeaders,
      body: payload,
    })
  } catch (err) {
    throw new ApiError(err?.message || 'Network request failed', 0, null)
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    if (response.status === 401 && typeof onUnauthorized === 'function') {
      try {
        onUnauthorized()
      } catch {
        /* ignore */
      }
    }

    const message =
      (data && typeof data === 'object' && typeof data.message === 'string' && data.message) ||
      (data && typeof data === 'object' && data.errors
        ? Object.values(data.errors).flat().filter(Boolean).join(' ')
        : '') ||
      `Request failed with status ${response.status}`

    throw new ApiError(message, response.status, data)
  }

  return data
}

export async function fetchProtectedImageUrl(raw) {
  if (!raw) return ''
  if (typeof raw !== 'string') return ''
  if (/^(data:|blob:)/i.test(raw)) return raw

  // Absolute URLs on the same API origin can still require the auth header.
  if (/^https?:\/\//i.test(raw) && !raw.startsWith(DEFAULT_API_URL)) {
    return raw
  }

  const token = getStoredToken()
  const response = await fetch(buildUrl(raw), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new ApiError('Could not load image', response.status, null)
  }
  const blob = await response.blob()
  return URL.createObjectURL(blob)
}
