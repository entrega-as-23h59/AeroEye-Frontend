import { apiRequest, ApiError } from './api'
import { isMockAuthEnabled } from './auth'
import {
  getAnomalies as getMockAnomalies,
  updateAnomaly as updateMockAnomaly,
} from '../data/mockAnomalies'

export function isMockAnomaliesEnabled() {
  const explicit = import.meta.env.VITE_USE_MOCK_ANOMALIES
  if (explicit !== undefined && explicit !== '') {
    return String(explicit).toLowerCase() === 'true'
  }
  return isMockAuthEnabled()
}

function unwrapAnomaly(payload) {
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

function normalizeAnomaly(anomaly) {
  if (!anomaly || typeof anomaly !== 'object') return null

  const isResolved = anomaly.status === 'resolved' || anomaly.solved_at != null

  return {
    ...anomaly,
    status: isResolved ? 'resolved' : anomaly.status,
    is_resolved: isResolved,
    enterprise_id: anomaly.enterprise_id ?? anomaly.factory?.enterprise_id ?? null,
    enterprise_name: anomaly.enterprise_name ?? anomaly.factory?.enterprise?.name ?? null,
    factory_id: anomaly.factory_id ?? anomaly.factory?.id ?? null,
    factory_name: anomaly.factory_name ?? anomaly.factory?.name ?? 'Sem fábrica',
    machine_id: anomaly.machine_id ?? anomaly.history?.machine_id ?? null,
    machine_code: anomaly.machine_code ?? anomaly.machine?.code ?? '—',
    machine_name: anomaly.machine_name ?? anomaly.machine?.name ?? null,
    machine_location:
      anomaly.machine_location ??
      anomaly.machine?.location ??
      anomaly.machine_name ??
      'Máquina desconhecida',
    max_temperature: toOptionalNumber(anomaly.max_temperature ?? anomaly.machine?.max_temperature),
    max_noise: toOptionalNumber(anomaly.max_noise ?? anomaly.machine?.max_noise),
    registered_temperature: toOptionalNumber(
      anomaly.registered_temperature ?? anomaly.history?.registered_temperature
    ),
    registered_noise: toOptionalNumber(
      anomaly.registered_noise ?? anomaly.history?.registered_noise
    ),
    drone_id: anomaly.drone_id ?? anomaly.history?.drone_id ?? null,
    drone_name: anomaly.drone_name ?? anomaly.history?.drone?.name ?? null,
    technician_id: anomaly.technician_id ?? anomaly.technician?.id ?? null,
    technician_name: anomaly.technician_name ?? anomaly.technician?.name ?? null,
    technician_email: anomaly.technician_email ?? anomaly.technician?.email ?? null,
    annotations: Array.isArray(anomaly.annotations) ? anomaly.annotations : [],
    recorded_at: anomaly.recorded_at ?? anomaly.history?.recorded_at ?? null,
    solved_at: anomaly.solved_at ?? null,
    created_at: anomaly.created_at ?? null,
    updated_at: anomaly.updated_at ?? null,
  }
}

export async function getAnomalies({
  factoryId = 'all',
  resolutionFilter = 'all',
  statusFilter = 'all',
  typeFilter = 'all',
  technicianId = null,
  machineId = null,
  droneId = null,
  from = null,
  to = null,
  search = '',
} = {}) {
  if (isMockAnomaliesEnabled()) {
    const data = await getMockAnomalies({
      factoryId,
      resolutionFilter,
      statusFilter,
      typeFilter,
      search,
    })
    return {
      anomalies: (data?.anomalies || []).map(normalizeAnomaly).filter(Boolean),
    }
  }

  const params = new URLSearchParams()
  if (factoryId !== 'all' && factoryId != null && factoryId !== '') {
    params.set('factoryId', String(factoryId))
  }
  if (resolutionFilter && resolutionFilter !== 'all') {
    params.set('resolutionFilter', String(resolutionFilter))
  }
  if (statusFilter && statusFilter !== 'all') {
    params.set('statusFilter', String(statusFilter))
  }
  if (typeFilter && typeFilter !== 'all') {
    params.set('typeFilter', String(typeFilter))
  }
  if (technicianId != null && technicianId !== '') {
    params.set('technicianId', String(technicianId))
  }
  if (machineId != null && machineId !== '') {
    params.set('machineId', String(machineId))
  }
  if (droneId != null && droneId !== '') {
    params.set('droneId', String(droneId))
  }
  if (from) params.set('from', String(from))
  if (to) params.set('to', String(to))

  const trimmedSearch = String(search || '').trim()
  if (trimmedSearch) {
    params.set('search', trimmedSearch)
  }

  const query = params.toString() ? `?${params.toString()}` : ''

  try {
    const payload = await apiRequest(`/api/anomalies${query}`, { method: 'GET' })
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : []

    return {
      anomalies: list.map(normalizeAnomaly).filter(Boolean),
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { anomalies: [] }
    }
    throw new Error(extractErrorMessage(err, 'Não foi possível carregar as anomalias.'))
  }
}

export async function updateAnomaly(id, payload = {}) {
  if (isMockAnomaliesEnabled()) {
    return normalizeAnomaly(await updateMockAnomaly(id, payload))
  }

  const body = {}
  if (payload?.type !== undefined) body.type = payload.type
  if (payload?.media_path !== undefined) body.media_path = payload.media_path
  if (payload?.annotations !== undefined) body.annotations = payload.annotations

  try {
    const response = await apiRequest(`/api/anomalies/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível atualizar a anomalia.'))
  }
}

export async function verifyAnomaly(id) {
  if (isMockAnomaliesEnabled()) {
    return normalizeAnomaly(await updateMockAnomaly(id, { status: 'verified' }))
  }

  try {
    const response = await apiRequest(
      `/api/anomalies/${encodeURIComponent(id)}/verify`,
      { method: 'PATCH' }
    )
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível verificar a anomalia.'))
  }
}

export async function assignAnomaly(id, { name, email } = {}) {
  if (isMockAnomaliesEnabled()) {
    const { createUser } = await import('../data/mockManagement/mockUsers')
    const createdTech = await createUser({ name, email, role: 'technician' })
    return normalizeAnomaly(
      await updateMockAnomaly(id, { technicianId: createdTech.id })
    )
  }

  try {
    const response = await apiRequest(
      `/api/anomalies/${encodeURIComponent(id)}/assign`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          name: String(name || '').trim(),
          email: String(email || '').trim(),
        }),
      }
    )
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível atribuir o técnico.'))
  }
}

export async function unassignAnomaly(id) {
  if (isMockAnomaliesEnabled()) {
    return normalizeAnomaly(await updateMockAnomaly(id, { technicianId: null }))
  }

  try {
    const response = await apiRequest(
      `/api/anomalies/${encodeURIComponent(id)}/unassign`,
      { method: 'PATCH' }
    )
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível remover o técnico.'))
  }
}

export async function startAnomaly(id) {
  if (isMockAnomaliesEnabled()) {
    return normalizeAnomaly(await updateMockAnomaly(id, { status: 'in_progress' }))
  }

  try {
    const response = await apiRequest(
      `/api/anomalies/${encodeURIComponent(id)}/start`,
      { method: 'PATCH' }
    )
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível iniciar a anomalia.'))
  }
}

export async function resolveAnomaly(id) {
  if (isMockAnomaliesEnabled()) {
    return normalizeAnomaly(await updateMockAnomaly(id, { status: 'resolved' }))
  }

  try {
    const response = await apiRequest(
      `/api/anomalies/${encodeURIComponent(id)}/resolve`,
      { method: 'PATCH' }
    )
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível resolver a anomalia.'))
  }
}
