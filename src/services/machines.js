import { apiRequest, ApiError } from './api'
import { isMockAuthEnabled } from './auth'
import {
  getMachines as getMockMachines,
  createMachine as createMockMachine,
  updateMachine as updateMockMachine,
  deleteMachine as deleteMockMachine,
  getMachineSevenDayAverages as getMockMachineSevenDayAverages,
} from '../data/mockMachines'

export function isMockMachinesEnabled() {
  const explicit = import.meta.env.VITE_USE_MOCK_MACHINES
  if (explicit !== undefined && explicit !== '') {
    return String(explicit).toLowerCase() === 'true'
  }
  return isMockAuthEnabled()
}

function unwrapMachine(payload) {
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

function normalizeMachine(machine) {
  if (!machine || typeof machine !== 'object') return null

  const openAnomalyTypes = Array.isArray(machine.open_anomaly_types)
    ? machine.open_anomaly_types
    : []
  const hasOpenAnomaly = Boolean(
    machine.has_open_anomaly ?? openAnomalyTypes.length > 0
  )

  return {
    ...machine,
    factory_id: machine.factory_id ?? machine.factory?.id ?? null,
    factory_name: machine.factory_name ?? machine.factory?.name ?? null,
    name: machine.name ?? '',
    code: machine.code ?? '',
    location: machine.location ?? '',
    qr_code: machine.qr_code ?? null,
    max_temperature:
      machine.max_temperature !== null && machine.max_temperature !== undefined
        ? Number(machine.max_temperature)
        : null,
    max_noise:
      machine.max_noise !== null && machine.max_noise !== undefined
        ? Number(machine.max_noise)
        : null,
    temperature:
      machine.temperature !== null && machine.temperature !== undefined
        ? Number(machine.temperature)
        : null,
    noise:
      machine.noise !== null && machine.noise !== undefined
        ? Number(machine.noise)
        : null,
    has_open_anomaly: hasOpenAnomaly,
    open_anomaly_type: machine.open_anomaly_type ?? openAnomalyTypes[0] ?? null,
    open_anomaly_types: openAnomalyTypes,
    status: machine.status ?? (hasOpenAnomaly ? 'Com anomalia' : 'Operacional'),
  }
}

export async function getMachines({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
} = {}) {
  if (isMockMachinesEnabled()) {
    return getMockMachines({ factoryId, enterpriseId, search })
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

  const query = params.toString() ? `?${params.toString()}` : ''

  try {
    const payload = await apiRequest(`/api/machines${query}`, { method: 'GET' })
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : []

    return list.map(normalizeMachine).filter(Boolean)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return []
    }
    throw new Error(extractErrorMessage(err, 'Não foi possível carregar as máquinas.'))
  }
}

export async function createMachine(payload = {}) {
  if (isMockMachinesEnabled()) {
    return createMockMachine(payload)
  }

  const body = {
    factory_id: Number(payload?.factory_id),
    name: String(payload?.name || '').trim(),
    code: String(payload?.code || '').trim(),
    location: String(payload?.location || '').trim(),
    max_temperature: Number(payload?.max_temperature),
    max_noise: Number(payload?.max_noise),
  }

  if (payload?.qr_code !== undefined) {
    body.qr_code = payload.qr_code
  }

  try {
    const response = await apiRequest('/api/machines', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    return normalizeMachine(unwrapMachine(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível criar a máquina.'))
  }
}

export async function updateMachine(machineId, payload = {}) {
  if (isMockMachinesEnabled()) {
    return updateMockMachine(machineId, payload)
  }

  // O backend não permite alterar factory_id no PATCH /api/machines/{machine}.
  const body = {}
  if (payload?.name !== undefined) body.name = String(payload.name).trim()
  if (payload?.code !== undefined) body.code = String(payload.code).trim()
  if (payload?.location !== undefined) body.location = String(payload.location).trim()
  if (payload?.max_temperature !== undefined && payload?.max_temperature !== '') {
    body.max_temperature = Number(payload.max_temperature)
  }
  if (payload?.max_noise !== undefined && payload?.max_noise !== '') {
    body.max_noise = Number(payload.max_noise)
  }
  if (payload?.qr_code !== undefined) {
    body.qr_code = payload.qr_code
  }

  try {
    const response = await apiRequest(`/api/machines/${encodeURIComponent(machineId)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
    return normalizeMachine(unwrapMachine(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível atualizar a máquina.'))
  }
}

export async function deleteMachine(machineId) {
  if (isMockMachinesEnabled()) {
    return deleteMockMachine(machineId)
  }

  try {
    await apiRequest(`/api/machines/${encodeURIComponent(machineId)}`, {
      method: 'DELETE',
    })
    return true
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível remover a máquina.'))
  }
}

export async function getMachineSevenDayAverages(machineId) {
  if (isMockMachinesEnabled()) {
    return getMockMachineSevenDayAverages(machineId)
  }

  try {
    const response = await apiRequest(
      `/api/machines/${encodeURIComponent(machineId)}/averages`,
      { method: 'GET' }
    )
    const data = response?.data && typeof response.data === 'object' ? response.data : response

    return {
      labels: Array.isArray(data?.labels) ? data.labels : [],
      temperatures: Array.isArray(data?.temperatures) ? data.temperatures : [],
      noises: Array.isArray(data?.noises) ? data.noises : [],
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { labels: [], temperatures: [], noises: [] }
    }
    throw new Error(
      extractErrorMessage(err, 'Não foi possível carregar as médias da máquina.')
    )
  }
}