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

export async function getDrones({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
} = {}) {
  if (isMockDronesEnabled()) {
    const list = await getMockDrones({ factoryId, enterpriseId, search })
    return list.map(normalizeDrone).filter(Boolean)
  }

  const params = new URLSearchParams()
  if (factoryId !== 'all' && factoryId != null && factoryId !== '') {
    params.set('factoryId', String(factoryId))
  }
  const trimmedSearch = String(search || '').trim()
  if (trimmedSearch) {
    params.set('search', trimmedSearch)
  }

  const query = params.toString() ? `?${params.toString()}` : ''

  try {
    const payload = await apiRequest(`/api/drones${query}`, { method: 'GET' })
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : []

    return list.map(normalizeDrone).filter(Boolean)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return []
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

    return { drone, token }
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível criar o drone.'))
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