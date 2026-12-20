import { apiRequest, ApiError } from './api'
import { isMockAuthEnabled } from './auth'
import {
  getMachines as getMockMachines,
  createMachine as createMockMachine,
  updateMachine as updateMockMachine,
  deleteMachine as deleteMockMachine,
  getMachineSevenDayAverages as getMockMachineSevenDayAverages,
} from '../data/mockMachines'

const MACHINE_SEARCH_SYNONYM_GROUPS = [
  ['operational', 'operacional', 'ativo', 'ativa', 'ok', 'normal', 'healthy'],
  ['anomaly', 'anomalia', 'com anomalia', 'alerta', 'avaria', 'falha', 'fault'],
  ['temperature', 'temperatura', 'temp', 'thermal', 'termica', 'calor', 'sobreaquecimento'],
  ['noise', 'ruido', 'ruidos', 'acoustic', 'acustica', 'som', 'barulho', 'decibeis', 'db'],
  ['smoke', 'fumo', 'fumos', 'fogueira'],
  ['oil', 'oleo', 'fuga de oleo', 'lubrificante'],
  ['factory', 'fabrica', 'planta', 'plant', 'unidade'],
]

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

function toOptionalNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isNaN(num) ? null : num
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function expandSearchToken(token) {
  const normalized = normalizeSearchText(token)
  if (!normalized) return []

  const variants = new Set([normalized])
  for (const group of MACHINE_SEARCH_SYNONYM_GROUPS) {
    const normalizedGroup = group.map(normalizeSearchText)
    if (
      normalizedGroup.some(
        (entry) =>
          entry === normalized ||
          entry.includes(normalized) ||
          normalized.includes(entry)
      )
    ) {
      for (const entry of normalizedGroup) {
        variants.add(entry)
      }
    }
  }
  return Array.from(variants)
}

function buildMachineHaystack(machine) {
  return normalizeSearchText(
    [
      machine.id,
      machine.name,
      machine.code,
      machine.location,
      machine.qr_code,
      machine.factory_name,
      machine.status,
      machine.open_anomaly_type,
      Array.isArray(machine.open_anomaly_types)
        ? machine.open_anomaly_types.join(' ')
        : '',
      machine.last_temperature != null ? `${machine.last_temperature} c` : '',
      machine.last_noise != null ? `${machine.last_noise} db` : '',
      machine.max_temperature != null ? `${machine.max_temperature} c` : '',
      machine.max_noise != null ? `${machine.max_noise} db` : '',
    ]
      .filter((v) => v != null)
      .join(' ')
  )
}

function filterMachinesBySearch(list, search) {
  const rawTerm = normalizeSearchText(search)
  if (!rawTerm) return list

  const tokens = rawTerm.split(/\s+/).filter(Boolean)
  return list.filter((machine) => {
    const haystack = buildMachineHaystack(machine)
    return tokens.every((token) => {
      const variants = expandSearchToken(token)
      return variants.some((variant) => haystack.includes(variant))
    })
  })
}

function normalizeMachine(machine) {
  if (!machine || typeof machine !== 'object') return null

  const openAnomalyTypes = Array.isArray(machine.open_anomaly_types)
    ? machine.open_anomaly_types
    : []
  const hasOpenAnomaly = Boolean(
    machine.has_open_anomaly ?? openAnomalyTypes.length > 0
  )

  const lastTemperature = toOptionalNumber(
    machine.latest_history?.registered_temperature ?? machine.last_temperature ?? machine.temperature
  )
  const lastNoise = toOptionalNumber(
    machine.latest_history?.registered_noise ?? machine.last_noise ?? machine.noise
  )

  return {
    ...machine,
    factory_id: machine.factory_id ?? machine.factory?.id ?? null,
    factory_name: machine.factory_name ?? machine.factory?.name ?? null,
    name: machine.name ?? '',
    code: machine.code ?? '',
    location: machine.location ?? '',
    qr_code: machine.qr_code ?? null,
    max_temperature: toOptionalNumber(machine.max_temperature),
    max_noise: toOptionalNumber(machine.max_noise),
    last_temperature: lastTemperature,
    last_noise: lastNoise,
    last_recorded_at: machine.latest_history?.recorded_at ?? machine.last_recorded_at ?? null,
    temperature: lastTemperature,
    noise: lastNoise,
    has_open_anomaly: hasOpenAnomaly,
    open_anomaly_type: machine.open_anomaly_type ?? openAnomalyTypes[0] ?? null,
    open_anomaly_types: openAnomalyTypes,
    status: machine.status ?? (hasOpenAnomaly ? 'Com anomalia' : 'Operacional'),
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

async function fetchMachinesPage({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
  page = 1,
} = {}) {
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
  const payload = await apiRequest(`/api/machines${query}`, { method: 'GET' })
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : []

  const normalized = list.map(normalizeMachine).filter(Boolean)

  return {
    machines: normalized,
    meta: payload?.meta || buildFallbackMeta(normalized, page),
  }
}

export async function getMachines({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
  page = 1,
} = {}) {
  if (isMockMachinesEnabled()) {
    const list = await getMockMachines({ factoryId, enterpriseId, search: '' })
    const normalized = Array.isArray(list)
      ? list.map(normalizeMachine).filter(Boolean)
      : []
    const filtered = filterMachinesBySearch(normalized, search)
    return {
      machines: filtered,
      meta: buildFallbackMeta(filtered, page),
    }
  }

  const trimmedSearch = String(search || '').trim()

  try {
    const primary = await fetchMachinesPage({
      factoryId,
      enterpriseId,
      search: trimmedSearch,
      page,
    })

    if (trimmedSearch && primary.machines.length === 0) {
      const fallback = await fetchMachinesPage({
        factoryId,
        enterpriseId,
        search: '',
        page,
      })
      const filtered = filterMachinesBySearch(fallback.machines, trimmedSearch)
      return {
        machines: filtered,
        meta: {
          ...fallback.meta,
          total: filtered.length,
        },
      }
    }

    return primary
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { machines: [], meta: buildFallbackMeta([], page) }
    }
    throw new Error(extractErrorMessage(err, 'Não foi possível carregar as máquinas.'))
  }
}

export async function createMachine(payload = {}) {
  if (isMockMachinesEnabled()) {
    return normalizeMachine(await createMockMachine(payload))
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
    return normalizeMachine(await updateMockMachine(machineId, payload))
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

function normalizeChartsPayload(payload) {
  const source = payload?.data && typeof payload.data === 'object' ? payload.data : payload || {}

  const labels = Array.isArray(source.labels)
    ? source.labels
    : Array.isArray(source.days)
      ? source.days
      : []

  const temperatures = Array.isArray(source.temperatures)
    ? source.temperatures
    : Array.isArray(source.temperature)
      ? source.temperature
      : Array.isArray(source.temperature_averages)
        ? source.temperature_averages
        : []

  const noises = Array.isArray(source.noises)
    ? source.noises
    : Array.isArray(source.noise)
      ? source.noise
      : Array.isArray(source.noise_averages)
        ? source.noise_averages
        : []

  return { labels, temperatures, noises }
}

export async function getMachineCharts(machineId) {
  if (isMockMachinesEnabled()) {
    return getMockMachineSevenDayAverages(machineId)
  }

  try {
    const response = await apiRequest(
      `/api/machines/${encodeURIComponent(machineId)}/charts`,
      { method: 'GET' }
    )
    return normalizeChartsPayload(response)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { labels: [], temperatures: [], noises: [] }
    }
    throw new Error(
      extractErrorMessage(err, 'Não foi possível carregar as estatísticas da máquina.')
    )
  }
}

export async function getMachineSevenDayAverages(machineId) {
  return getMachineCharts(machineId)
}