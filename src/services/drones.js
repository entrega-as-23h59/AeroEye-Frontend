import { apiRequest, ApiError } from './api'
import { isMockAuthEnabled } from './auth'
import {
  getDrones as getMockDrones,
  createDrone as createMockDrone,
  updateDrone as updateMockDrone,
  deleteDrone as deleteMockDrone,
} from '../data/mockDrones'

export function isMockDronesEnabled() {
  const explicit = import.meta.env.VITE_USE_MOCK_DRONES
  if (explicit !== undefined && explicit !== '') {
    return String(explicit).toLowerCase() === 'true'
  }
  return isMockAuthEnabled()
}

function unwrapDrone(payload) {
  if (!payload) return null
  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data
  }
  return payload
}

function extractErrorMessage(err, fallback) {
  if (err instanceof ApiError) {
    const body = err.data
    if (body && typeof body === 'object') {
      if (body.errors && typeof body.errors === 'object') {
        const firstKey = Object.keys(body.errors)[0]
        const firstMsg = firstKey && body.errors[firstKey]?.[0]
        if (firstMsg) return firstMsg
      }
      if (typeof body.message === 'string' && body.message.trim() !== '') {
        return body.message
      }
    }
  }
  return err?.message || fallback
}

function toOptionalNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isNaN(num) ? null : num
}

function normalizeDrone(drone) {
  if (!drone || typeof drone !== 'object') return null

  // Preparado para o backend expor withCount('anomalies') no GET /api/drones.
  const anomaliesCount =
    toOptionalNumber(drone.anomalies_count) ??
    toOptionalNumber(drone.detected_anomalies_count) ??
    toOptionalNumber(drone.total_anomalies_count) ??
    (Array.isArray(drone.anomalies) ? drone.anomalies.length : 0)

  return {
    ...drone,
    factory_id: drone.factory_id ?? drone.factory?.id ?? null,
    factory_name: drone.factory_name ?? drone.factory?.name ?? 'Fábrica',
    enterprise_id: drone.enterprise_id ?? drone.factory?.enterprise_id ?? null,
    anomalies_count: Number(anomaliesCount ?? 0),
    last_ping: drone.last_ping ?? '-',
    battery_level: toOptionalNumber(drone.battery_level),
    is_active: Boolean(drone.is_active),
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

export async function getDrones({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
  page = 1,
} = {}) {
  if (isMockDronesEnabled()) {
    const list = await getMockDrones({ factoryId, enterpriseId, search })
    const normalized = Array.isArray(list)
      ? list.map(normalizeDrone).filter(Boolean)
      : []
    return {
      drones: normalized,
      meta: buildFallbackMeta(normalized, page),
    }
  }

  const params = new URLSearchParams()
  if (factoryId !== 'all' && factoryId != null && factoryId !== '') {
    params.set('factoryId', String(factoryId))
  }
  if (enterpriseId !== null && enterpriseId !== undefined && enterpriseId !== 'all') {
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

  try {
    const payload = await apiRequest(`/api/drones${query}`, { method: 'GET' })
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : []

    const normalized = list.map(normalizeDrone).filter(Boolean)

    return {
      drones: normalized,
      meta: payload?.meta || buildFallbackMeta(normalized, page),
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { drones: [], meta: buildFallbackMeta([], page) }
    }
    throw new Error(extractErrorMessage(err, 'Não foi possível carregar os drones.'))
  }
}

export async function createDrone(payload = {}) {
  if (isMockDronesEnabled()) {
    const created = await createMockDrone(payload)
    return { drone: normalizeDrone(created), token: null }
  }

  const body = {
    factory_id: Number(payload?.factory_id),
    name: String(payload?.name || '').trim(),
    serial_number: String(payload?.serial_number || '').trim(),
  }

  if (payload?.battery_level !== undefined && payload?.battery_level !== '') {
    body.battery_level = Number(payload.battery_level)
  }
  if (payload?.last_ping) {
    body.last_ping = payload.last_ping
  }

  try {
    const response = await apiRequest('/api/drones', {
      method: 'POST',
      body: JSON.stringify(body),
    })

    const drone = normalizeDrone(unwrapDrone(response))
    const token = response?.token ?? null
    const refreshToken = response?.refresh_token ?? null

    return { drone, token, refreshToken }
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível criar o drone.'))
  }
}

export async function issueDroneToken(id) {
  if (isMockDronesEnabled()) {
    return {
      token: 'mock-access-token',
      expiresIn: 3600,
      refreshToken: 'mock-refresh-token',
    }
  }

  try {
    const response = await apiRequest(`/api/drones/${encodeURIComponent(id)}/token`, {
      method: 'POST',
    })

    return {
      token: response?.token ?? null,
      expiresIn: response?.expires_in ?? null,
      refreshToken: response?.refresh_token ?? null,
    }
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível gerar novos tokens.'))
  }
}

export async function revokeDroneToken(id) {
  if (isMockDronesEnabled()) {
    return true
  }

  try {
    await apiRequest(`/api/drones/${encodeURIComponent(id)}/token`, {
      method: 'DELETE',
    })
    return true
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível revogar os tokens.'))
  }
}

export async function updateDrone(id, payload = {}) {
  if (isMockDronesEnabled()) {
    return normalizeDrone(await updateMockDrone(id, payload))
  }

  // O backend proíbe factory_id no PATCH /api/drones/{drone}.
  const body = {}
  if (payload?.name !== undefined) body.name = String(payload.name).trim()
  if (payload?.serial_number !== undefined) {
    body.serial_number = String(payload.serial_number).trim()
  }
  if (payload?.battery_level !== undefined && payload?.battery_level !== '') {
    body.battery_level = Number(payload.battery_level)
  }
  if (payload?.last_ping !== undefined) {
    body.last_ping = payload.last_ping
  }

  try {
    const response = await apiRequest(`/api/drones/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
    return normalizeDrone(unwrapDrone(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível atualizar o drone.'))
  }
}

export async function activateDrone(id) {
  if (isMockDronesEnabled()) {
    return normalizeDrone(await updateMockDrone(id, {}))
  }

  try {
    const response = await apiRequest(
      `/api/drones/${encodeURIComponent(id)}/activate`,
      { method: 'PATCH' }
    )
    return normalizeDrone(unwrapDrone(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível ativar o drone.'))
  }
}

export async function deactivateDrone(id) {
  if (isMockDronesEnabled()) {
    return normalizeDrone(await updateMockDrone(id, {}))
  }

  try {
    const response = await apiRequest(
      `/api/drones/${encodeURIComponent(id)}/deactivate`,
      { method: 'PATCH' }
    )
    return normalizeDrone(unwrapDrone(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível desativar o drone.'))
  }
}

export async function deleteDrone(id) {
  if (isMockDronesEnabled()) {
    return deleteMockDrone(id)
  }

  try {
    await apiRequest(`/api/drones/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    return true
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível remover o drone.'))
  }
}