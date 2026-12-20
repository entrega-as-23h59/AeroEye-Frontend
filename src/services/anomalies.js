import { apiRequest, ApiError } from './api'
import { isMockAuthEnabled } from './auth'
import {
  getAnomalies as getMockAnomalies,
  updateAnomaly as updateMockAnomaly,
} from '../data/mockAnomalies'

const SEARCH_SYNONYM_GROUPS = [
  ['smoke', 'fumo', 'fumos', 'fogueira'],
  ['oil', 'oleo', 'fuga de oleo', 'lubrificante'],
  ['temperature', 'temperatura', 'temp', 'thermal', 'termica', 'calor', 'sobreaquecimento'],
  ['noise', 'ruido', 'ruidos', 'acoustic', 'acustica', 'som', 'barulho', 'decibeis', 'db'],
  ['detected', 'detetada', 'detectada', 'detetado', 'detectado', 'nova', 'novo'],
  ['verified', 'verificada', 'verificado', 'validada', 'confirmada'],
  ['assigned', 'atribuida', 'atribuido', 'alocada', 'tecnico'],
  ['in_progress', 'in progress', 'em curso', 'em progresso', 'a decorrer', 'execucao'],
  ['resolved', 'resolvida', 'resolvido', 'fechada', 'concluida', 'solucionada'],
]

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
  for (const group of SEARCH_SYNONYM_GROUPS) {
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

function buildAnomalyHaystack(anomaly) {
  return normalizeSearchText(
    [
      anomaly.id,
      anomaly.type,
      anomaly.status,
      anomaly.enterprise_name,
      anomaly.factory_name,
      anomaly.machine_code,
      anomaly.machine_name,
      anomaly.machine_location,
      anomaly.drone_name,
      anomaly.technician_name,
      anomaly.technician_email,
      anomaly.solved_at,
      anomaly.created_at,
      Array.isArray(anomaly.annotations) ? anomaly.annotations.join(' ') : '',
    ]
      .filter((v) => v != null)
      .join(' ')
  )
}

function filterAnomaliesBySearch(list, search) {
  const rawTerm = normalizeSearchText(search)
  if (!rawTerm) return list

  const tokens = rawTerm.split(/\s+/).filter(Boolean)
  return list.filter((anomaly) => {
    const haystack = buildAnomalyHaystack(anomaly)
    return tokens.every((token) => {
      const variants = expandSearchToken(token)
      return variants.some((variant) => haystack.includes(variant))
    })
  })
}

function normalizeAnomaly(anomaly) {
  if (!anomaly || typeof anomaly !== 'object') return null

  const isResolved = anomaly.status === 'resolved' || anomaly.solved_at != null
  const signedImageUrl =
    (typeof anomaly.image_url === 'string' && anomaly.image_url.trim()) ||
    (typeof anomaly.media_url === 'string' && anomaly.media_url.trim()) ||
    null

  return {
    ...anomaly,
    image_url: signedImageUrl,
    media_url: signedImageUrl,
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
      anomaly.machine?.name ??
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

function buildAnomaliesQuery({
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
  page = 1,
} = {}) {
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

  if (page && Number(page) > 1) {
    params.set('page', String(page))
  }

  const serialized = params.toString()
  return serialized ? `?${serialized}` : ''
}

async function fetchAnomaliesPage({
  factoryId,
  resolutionFilter,
  statusFilter,
  typeFilter,
  technicianId,
  machineId,
  droneId,
  from,
  to,
  search,
  page,
}) {
  const query = buildAnomaliesQuery({
    factoryId,
    resolutionFilter,
    statusFilter,
    typeFilter,
    technicianId,
    machineId,
    droneId,
    from,
    to,
    search,
    page,
  })

  const payload = await apiRequest(`/api/anomalies${query}`, { method: 'GET' })
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : []

  return {
    anomalies: list.map(normalizeAnomaly).filter(Boolean),
    meta: payload?.meta || {
      current_page: Number(page) || 1,
      last_page: Number(page) || 1,
    },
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
  page = 1,
} = {}) {
  if (isMockAnomaliesEnabled()) {
    const data = await getMockAnomalies({
      factoryId,
      resolutionFilter,
      statusFilter,
      typeFilter,
      search: '',
    })
    const normalized = (data?.anomalies || []).map(normalizeAnomaly).filter(Boolean)
    const filtered = filterAnomaliesBySearch(normalized, search)
    return {
      anomalies: filtered,
      meta: { current_page: 1, last_page: 1, total: filtered.length },
    }
  }

  const trimmedSearch = String(search || '').trim()

  try {
    const primary = await fetchAnomaliesPage({
      factoryId,
      resolutionFilter,
      statusFilter,
      typeFilter,
      technicianId,
      machineId,
      droneId,
      from,
      to,
      search: trimmedSearch,
      page,
    })

    if (trimmedSearch && primary.anomalies.length === 0) {
      const fallback = await fetchAnomaliesPage({
        factoryId,
        resolutionFilter,
        statusFilter,
        typeFilter,
        technicianId,
        machineId,
        droneId,
        from,
        to,
        search: '',
        page,
      })
      const filtered = filterAnomaliesBySearch(fallback.anomalies, trimmedSearch)
      return {
        anomalies: filtered,
        meta: {
          ...fallback.meta,
          total: filtered.length,
        },
      }
    }

    return primary
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { anomalies: [], meta: { current_page: 1, last_page: 1 } }
    }
    throw new Error(extractErrorMessage(err, 'Não foi possível carregar as anomalias.'))
  }
}

export async function getAnomalyById(id) {
  if (id == null || String(id).trim() === '') return null

  if (isMockAnomaliesEnabled()) {
    const data = await getMockAnomalies({ resolutionFilter: 'all' })
    const found = (data?.anomalies || []).find((a) => String(a.id) === String(id))
    return found ? normalizeAnomaly(found) : null
  }

  try {
    const payload = await apiRequest(`/api/anomalies/${encodeURIComponent(id)}`, {
      method: 'GET',
    })
    return normalizeAnomaly(unwrapAnomaly(payload))
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
      return null
    }
    throw new Error(extractErrorMessage(err, 'Não foi possível obter a anomalia.'))
  }
}

export async function findAnomalyAcrossPages({
  targetId,
  factoryId = 'all',
  resolutionFilter = 'all',
  statusFilter = 'all',
  typeFilter = 'all',
  search = '',
  maxPages = 15,
} = {}) {
  const idStr = String(targetId).trim()
  const accumulated = []
  const seenIds = new Set()

  let page = 1
  let lastPage = 1

  while (page <= Math.min(lastPage, maxPages)) {
    const { anomalies, meta } = await getAnomalies({
      factoryId,
      resolutionFilter,
      statusFilter,
      typeFilter,
      search,
      page,
    })

    lastPage = Number(meta?.last_page) || 1

    for (const item of anomalies) {
      const key = String(item.id)
      if (!seenIds.has(key)) {
        seenIds.add(key)
        accumulated.push(item)
      }
      if (key === idStr) {
        return { found: item, anomalies: accumulated, fromShowEndpoint: false }
      }
    }

    if (anomalies.length === 0) break
    page += 1
  }

  const direct = await getAnomalyById(idStr)
  if (direct) {
    const key = String(direct.id)
    if (!seenIds.has(key)) {
      accumulated.unshift(direct)
    }
    return { found: direct, anomalies: accumulated, fromShowEndpoint: true }
  }

  return { found: null, anomalies: accumulated, fromShowEndpoint: false }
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

export async function unverifyAnomaly(id) {
  if (isMockAnomaliesEnabled()) {
    return normalizeAnomaly(await updateMockAnomaly(id, { status: 'detected' }))
  }

  try {
    const response = await apiRequest(
      `/api/anomalies/${encodeURIComponent(id)}/unverify`,
      { method: 'PATCH' }
    )
    return normalizeAnomaly(unwrapAnomaly(response))
  } catch (err) {
    throw new Error(extractErrorMessage(err, 'Não foi possível repor a anomalia como detetada.'))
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