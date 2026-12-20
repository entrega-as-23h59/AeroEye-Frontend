import { apiRequest, ApiError } from '../api'
import { isMockAuthEnabled } from '../auth'
import {
  createFactory as createMockFactory,
  deleteFactory as deleteMockFactory,
  getFactories as getMockFactories,
  updateFactory as updateMockFactory,
} from '../../data/mockManagement/mockFactory'

function isMockManagementEnabled() {
  const explicit = import.meta.env.VITE_USE_MOCK_MANAGEMENT
  if (explicit !== undefined && explicit !== '') {
    return String(explicit).toLowerCase() === 'true'
  }
  return isMockAuthEnabled()
}

function unwrapData(payload) {
  if (payload && typeof payload === 'object' && payload.data !== undefined) {
    return payload.data
  }
  return payload
}

function formatApiError(err, fallback) {
  if (err instanceof ApiError) {
    if (err.errors && typeof err.errors === 'object') {
      const firstKey = Object.keys(err.errors)[0]
      const firstMsg = firstKey && err.errors[firstKey]?.[0]
      if (firstMsg) return firstMsg
    }
    return err.message || fallback
  }
  return err?.message || fallback
}

function normalizeFactory(item) {
  if (!item || typeof item !== 'object') return item
  return {
    ...item,
    enterprise_name: item.enterprise_name ?? item.enterprise?.name ?? '—',
  }
}

function buildFallbackMeta(list, page = 1) {
  const safePage = Math.max(1, Number(page) || 1)
  const count = Array.isArray(list) ? list.length : 0
  return {
    current_page: safePage,
    last_page: 1,
    per_page: count,
    from: count > 0 ? 1 : null,
    to: count > 0 ? count : null,
    total: count,
  }
}

export async function getFactories({
  enterpriseId = null,
  factoryId = null,
  search = '',
  page = 1,
  currentUser = null,
} = {}) {
  if (isMockManagementEnabled()) {
    const list = await getMockFactories({ enterpriseId, currentUser })
    const normalized = Array.isArray(list)
      ? list.map(normalizeFactory).filter(Boolean)
      : []

    const filtered =
      enterpriseId === null ||
      enterpriseId === undefined ||
      enterpriseId === '' ||
      enterpriseId === 'all'
        ? normalized
        : normalized.filter((f) => Number(f.enterprise_id) === Number(enterpriseId))

    const term = String(search || '').trim().toLowerCase()
    const matched = term
      ? filtered.filter((f) =>
          [f.name, f.code, f.location]
            .some((v) => v != null && String(v).toLowerCase().includes(term))
        )
      : filtered

    return {
      factories: matched,
      meta: buildFallbackMeta(matched, page),
    }
  }

  const params = new URLSearchParams()
  if (factoryId !== null && factoryId !== undefined && factoryId !== '' && factoryId !== 'all') {
    params.set('factoryId', String(factoryId))
  }
  if (
    enterpriseId !== null &&
    enterpriseId !== undefined &&
    enterpriseId !== '' &&
    enterpriseId !== 'all'
  ) {
    params.set('enterpriseId', String(enterpriseId))
  }
  const trimmedSearch = String(search || '').trim()
  if (trimmedSearch) {
    params.set('search', trimmedSearch)
  }
  if (page && Number(page) > 1) {
    params.set('page', String(page))
  }

  const query = params.toString() ? `?${params.toString()}` : ''
  const payload = await apiRequest(`/api/factories${query}`, { method: 'GET' })
  const list = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : []

  const normalized = list.map(normalizeFactory).filter(Boolean)

  const filtered =
    enterpriseId === null ||
    enterpriseId === undefined ||
    enterpriseId === '' ||
    enterpriseId === 'all'
      ? normalized
      : normalized.filter((f) => Number(f.enterprise_id) === Number(enterpriseId))

  return {
    factories: filtered,
    meta: payload?.meta || buildFallbackMeta(filtered, page),
  }
}

export async function createFactory(payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return createMockFactory(payload, { currentUser })
  }

  const body = {
    name: String(payload?.name || '').trim(),
    code: String(payload?.code || '').trim(),
    location: String(payload?.location || '').trim() || null,
  }

  try {
    const res = await apiRequest('/api/factories', {
      method: 'POST',
      body,
    })
    return normalizeFactory(unwrapData(res))
  } catch (err) {
    if (err instanceof ApiError && err.status === 403 && !err.message) {
      throw new Error('O administrador não tem empresa associada para criar fábricas.')
    }
    throw new Error(formatApiError(err, 'Erro ao criar fábrica.'))
  }
}

export async function updateFactory(id, payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return updateMockFactory(id, payload, { currentUser })
  }

  const body = {}
  if (payload?.name !== undefined) body.name = String(payload.name).trim()
  if (payload?.code !== undefined) body.code = String(payload.code).trim()
  if (payload?.location !== undefined) {
    body.location = String(payload.location || '').trim() || null
  }

  try {
    const res = await apiRequest(`/api/factories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body,
    })
    return normalizeFactory(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Erro ao atualizar fábrica.'))
  }
}

export async function deleteFactory(id, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return deleteMockFactory(id, { currentUser })
  }

  try {
    await apiRequest(`/api/factories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    return true
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível remover a fábrica.'))
  }
}

export async function restoreFactory(id) {
  try {
    const res = await apiRequest(`/api/factories/${encodeURIComponent(id)}/restore`, {
      method: 'PATCH',
    })
    return normalizeFactory(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível repor a fábrica.'))
  }
}