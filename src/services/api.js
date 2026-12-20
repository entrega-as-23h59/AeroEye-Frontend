const TOKEN_STORAGE_KEY = 'aeroeye_token';
const blobUrlCache = new Map();

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  constructor(status, message, errors = null, raw = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.raw = raw;
  }
}

function getBaseUrl() {
  const url = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
  return url.replace(/\/+$/, '');
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body = undefined,
    headers = {},
    auth = true,
    onUnauthorized = null,
  } = options;

  const url = `${getBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined && !isFormData && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token && !requestHeaders.Authorization) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    method,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : typeof body === 'string'
            ? body
            : JSON.stringify(body),
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      (payload && typeof payload === 'object' && payload.message) ||
      (typeof payload === 'string' && payload) ||
      (response.status === 403 ? 'This action is unauthorized.' : `HTTP ${response.status}`);

    const errors =
      payload && typeof payload === 'object' && payload.errors && typeof payload.errors === 'object'
        ? payload.errors
        : null;

    if (response.status === 401 && typeof onUnauthorized === 'function') {
      onUnauthorized();
    }

    throw new ApiError(response.status, message, errors, payload);
  }

  return payload;
}

export async function fetchProtectedImageUrl(pathOrUrl, options = {}) {
  const { auth = true, fallbackPath = '/api/files' } = options;

  if (!pathOrUrl || typeof pathOrUrl !== 'string') return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(pathOrUrl)) return pathOrUrl;

  const cleanPath = pathOrUrl.replace(/^\/+/, '');
  const endpoint = `${fallbackPath}?path=${encodeURIComponent(cleanPath)}`;
  const cacheKey = `${auth ? 'auth' : 'pub'}:${endpoint}`;

  if (blobUrlCache.has(cacheKey)) {
    return blobUrlCache.get(cacheKey);
  }

  const url = `${getBaseUrl()}${endpoint}`;
  const headers = { Accept: 'image/*,*/*' };

  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { method: 'GET', headers });
  if (!res.ok) {
    throw new ApiError(res.status, `HTTP ${res.status}`);
  }

  const blob = await res.blob();
  if (!blob || blob.size === 0) {
    throw new ApiError(204, 'Empty image blob');
  }

  const objectUrl = URL.createObjectURL(blob);
  blobUrlCache.set(cacheKey, objectUrl);
  return objectUrl;
}
