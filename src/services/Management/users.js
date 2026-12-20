import { apiRequest, ApiError } from '../api'
import { isMockAuthEnabled } from '../auth'
import { resolveStorageUrl } from '../../utils/storage'
import {
  USER_ROLES as MOCK_USER_ROLES,
  createUser as createMockUser,
  deleteUser as deleteMockUser,
  getUsers as getMockUsers,
  replaceAndDeleteAdminUser as replaceAndDeleteMockAdminUser,
  requestUserPasswordResetEmail as requestMockPasswordResetEmail,
  updateUser as updateMockUser,
} from '../../data/mockManagement/mockUsers'
import { replaceEnterpriseAdmin } from './enterprises'

export const USER_ROLES = MOCK_USER_ROLES

const FACTORY_SCOPED_ROLES = new Set(['manager', 'operator', 'technician'])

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

function normalizeFactoryIds(ids = []) {
  return Array.from(
    new Set(
      (ids || [])
        .map((id) => Number(id))
        .filter((id) => !Number.isNaN(id) && id > 0)
    )
  )
}

function isUploadFile(value) {
  if (!value || typeof value !== 'object') return false
  if (typeof File !== 'undefined' && value instanceof File) return true
  if (typeof Blob !== 'undefined' && value instanceof Blob && 'name' in value) return true
  return false
}

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim())
}

function sanitizePhotoPath(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^(data:|blob:)/i.test(trimmed)) return null
  if (trimmed.length > 2048) return null
  return trimmed
}

function normalizeUser(item) {
  if (!item || typeof item !== 'object') return item

  const factories = Array.isArray(item.factories) ? item.factories : []
  const factoryIds = Array.isArray(item.factory_ids)
    ? normalizeFactoryIds(item.factory_ids)
    : normalizeFactoryIds(factories.map((f) => f?.id))

  const factoryNames = Array.isArray(item.factory_names)
    ? item.factory_names
    : factories.map((f) => f?.name).filter(Boolean)

  const ownedEnterprise = item.enterprise || null
  const rawPhotoPath = sanitizePhotoPath(item.photo_path)
  const resolvedPhotoUrl = rawPhotoPath
    ? isHttpUrl(rawPhotoPath)
      ? rawPhotoPath
      : resolveStorageUrl(rawPhotoPath) || null
    : item.photo_url
      ? isHttpUrl(item.photo_url)
        ? item.photo_url
        : resolveStorageUrl(item.photo_url) || null
      : null

  return {
    ...item,
    photo_path: rawPhotoPath,
    photo_url: resolvedPhotoUrl,
    enterprise_id: item.enterprise_id ?? ownedEnterprise?.id ?? null,
    enterprise_name: item.enterprise_name ?? ownedEnterprise?.name ?? null,
    factory_ids: factoryIds,
    factory_names: factoryNames,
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

function buildUserBody(payload, { isCreate = false } = {}) {
  const factoryIds = FACTORY_SCOPED_ROLES.has(payload?.role)
    ? normalizeFactoryIds(payload?.factory_ids || [])
    : []

  const photoFile = isUploadFile(payload?.photo_file)
    ? payload.photo_file
    : isUploadFile(payload?.photo_path)
      ? payload.photo_path
      : null

  if (photoFile) {
    const fd = new FormData()
    if (payload?.name !== undefined) fd.append('name', String(payload.name).trim())
    if (payload?.email !== undefined) {
      fd.append('email', String(payload.email).trim().toLowerCase())
    }
    if (isCreate && payload?.role !== undefined) {
      fd.append('role', String(payload.role).trim())
    }
    fd.append('photo_path', photoFile)

    if (FACTORY_SCOPED_ROLES.has(payload?.role)) {
      factoryIds.forEach((id, idx) => fd.append(`factory_ids[${idx}]`, String(id)))
    }
    if (!isCreate) {
      fd.append('_method', 'PATCH')
    }
    return fd
  }

  const body = {}
  if (payload?.name !== undefined) body.name = String(payload.name).trim()
  if (payload?.email !== undefined) {
    body.email = String(payload.email).trim().toLowerCase()
  }
  if (isCreate && payload?.role !== undefined) {
    body.role = String(payload.role).trim()
  }

  const cleanPhotoPath = sanitizePhotoPath(payload?.photo_path)
  if (cleanPhotoPath !== null && !isHttpUrl(cleanPhotoPath)) {
    body.photo_path = cleanPhotoPath
  } else if (payload?.photo_path === null && !isCreate) {
    body.photo_path = null
  }

  if (FACTORY_SCOPED_ROLES.has(payload?.role)) {
    body.factory_ids = factoryIds
  }
  return body
}

export async function getUserById(id, { currentUser = null } = {}) {
  if (id == null || id === '') return null

  if (isMockManagementEnabled()) {
    const list = await getMockUsers({ currentUser })
    const found = (Array.isArray(list) ? list : []).find(
      (u) => Number(u.id) === Number(id)
    )
    return found ? normalizeUser(found) : null
  }

  try {
    const res = await apiRequest(`/api/users/${encodeURIComponent(id)}`, {
      method: 'GET',
    })
    return normalizeUser(unwrapData(res))
  } catch (err) {
    if (err instanceof ApiError && (err.status === 403 || err.status === 404)) {
      return null
    }
    throw new Error(formatApiError(err, 'Não foi possível carregar o utilizador.'))
  }
}

export async function getUsers({
  enterpriseId = null,
  role = null,
  search = '',
  page = 1,
  currentUser = null,
} = {}) {
  if (isMockManagementEnabled()) {
    const list = await getMockUsers({ enterpriseId, currentUser })
    const normalized = Array.isArray(list)
      ? list.map(normalizeUser).filter(Boolean)
      : []

    const filtered =
      enterpriseId === null ||
      enterpriseId === undefined ||
      enterpriseId === '' ||
      enterpriseId === 'all'
        ? normalized
        : normalized.filter((u) => {
            if (u.role === 'admin') {
              return Number(u.enterprise_id) === Number(enterpriseId) || u.enterprise_id == null
            }
            return true
          })

    return {
      users: filtered,
      meta: buildFallbackMeta(filtered, page),
    }
  }

  const params = new URLSearchParams()
  if (role) params.set('role', String(role))
  const trimmedSearch = String(search || '').trim()
  if (trimmedSearch) params.set('search', trimmedSearch)
  if (page && Number(page) > 1) params.set('page', String(page))

  const query = params.toString() ? `?${params.toString()}` : ''
  const payload = await apiRequest(`/api/users${query}`, { method: 'GET' })
  const list = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : []

  const normalized = list.map(normalizeUser).filter(Boolean)

  const filtered =
    enterpriseId === null ||
    enterpriseId === undefined ||
    enterpriseId === '' ||
    enterpriseId === 'all'
      ? normalized
      : normalized.filter((u) => {
          if (u.role === 'admin') {
            return Number(u.enterprise_id) === Number(enterpriseId) || u.enterprise_id == null
          }
          return true
        })

  return {
    users: filtered,
    meta: payload?.meta || buildFallbackMeta(filtered, page),
  }
}

export async function createUser(payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return createMockUser(payload, { currentUser })
  }

  const body = buildUserBody(payload, { isCreate: true })
  const isFormData = body instanceof FormData

  try {
    const res = await apiRequest('/api/users', {
      method: 'POST',
      body,
      ...(isFormData ? { headers: {} } : {}),
    })
    return normalizeUser(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível criar o utilizador.'))
  }
}

export async function updateUser(id, payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return updateMockUser(id, payload, { currentUser })
  }

  const body = buildUserBody(payload, { isCreate: false })
  const isFormData = body instanceof FormData

  try {
    const res = await apiRequest(`/api/users/${encodeURIComponent(id)}`, {
      method: isFormData ? 'POST' : 'PATCH',
      body,
      ...(isFormData ? { headers: {} } : {}),
    })
    return normalizeUser(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível atualizar o utilizador.'))
  }
}

export async function deleteUser(id, optionsOrUserId = null) {
  if (isMockManagementEnabled()) {
    return deleteMockUser(id, optionsOrUserId)
  }

  try {
    await apiRequest(`/api/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    return true
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      throw new Error(
        err.message ||
          'Não é possível remover este utilizador porque existem registos associados.'
      )
    }
    throw new Error(formatApiError(err, 'Não foi possível remover o utilizador.'))
  }
}

export async function restoreUser(id) {
  try {
    const res = await apiRequest(`/api/users/${encodeURIComponent(id)}/restore`, {
      method: 'PATCH',
    })
    return normalizeUser(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível repor o utilizador.'))
  }
}

export async function requestUserPasswordResetEmail(id) {
  if (isMockManagementEnabled()) {
    return requestMockPasswordResetEmail(id)
  }

  try {
    const res = await apiRequest(
      `/api/users/${encodeURIComponent(id)}/send-password-reset`,
      { method: 'POST' }
    )
    return unwrapData(res) ?? { sent: true }
  } catch (err) {
    throw new Error(
      formatApiError(err, 'Não foi possível enviar o email de palavra-passe.')
    )
  }
}

export async function resendUserInviteEmail(id) {
  try {
    const res = await apiRequest(
      `/api/users/${encodeURIComponent(id)}/resend-invite`,
      { method: 'POST' }
    )
    return unwrapData(res) ?? { sent: true }
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível reenviar o convite.'))
  }
}

export async function replaceAndDeleteAdminUser(
  adminId,
  replacementPayload,
  { currentUser = null, enterpriseId = null } = {}
) {
  if (isMockManagementEnabled()) {
    return replaceAndDeleteMockAdminUser(adminId, replacementPayload, {
      currentUser,
    })
  }

  if (!enterpriseId) {
    throw new Error('Não foi possível identificar a empresa do administrador.')
  }

  return replaceEnterpriseAdmin(enterpriseId, replacementPayload, {
    currentUser,
  })
}
