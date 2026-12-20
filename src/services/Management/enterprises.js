import { apiRequest, ApiError } from '../api'
import { isMockAuthEnabled, getSession } from '../auth'
import { resolveStorageUrl } from '../../utils/storage'
import {
  createEnterprise as createMockEnterprise,
  deleteEnterprise as deleteMockEnterprise,
  getEnterprises as getMockEnterprises,
  updateEnterprise as updateMockEnterprise,
} from '../../data/mockManagement/mockEnterprise'
import {
  requestUserPasswordResetEmail as requestMockPasswordResetEmail,
  updateUser as updateMockUser,
} from '../../data/mockManagement/mockUsers'

const isMockManagementEnabled = () => {
  const explicit = import.meta.env.VITE_USE_MOCK_MANAGEMENT
  if (explicit !== undefined && explicit !== '') {
    return String(explicit).toLowerCase() === 'true'
  }
  return isMockAuthEnabled()
}

const unwrapData = (payload) =>
  payload && typeof payload === 'object' && payload.data !== undefined ? payload.data : payload

const formatApiError = (err, fallback) => {
  if (err instanceof ApiError && err.errors && typeof err.errors === 'object') {
    const firstKey = Object.keys(err.errors)[0]
    const firstMsg = firstKey && err.errors[firstKey]?.[0]
    if (firstMsg) return firstMsg
  }
  return err?.message || fallback
}

const isUploadFile = (value) =>
  Boolean(value && typeof value === 'object') &&
  ((typeof File !== 'undefined' && value instanceof File) ||
    (typeof Blob !== 'undefined' && value instanceof Blob && 'name' in value))

const isHttpUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim())

const isLooseFileName = (value) =>
  typeof value === 'string' && /\.(jpe?g|png|webp|gif)$/i.test(value.trim())

const sanitizeAssetValue = (value) => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed || /^(data:|blob:)/i.test(trimmed) || trimmed.length > 2048) return null
  return trimmed
}

const resolveAssetUrl = (raw) => {
  const clean = sanitizeAssetValue(raw)
  if (!clean) return null
  return isHttpUrl(clean) ? clean : resolveStorageUrl(clean) || null
}

const normalizeEnterprise = (item) => {
  if (!item || typeof item !== 'object') return item

  const rawLogo = sanitizeAssetValue(item.logo_path ?? item.logo_url)
  const rawAdminPhoto = sanitizeAssetValue(
    item.admin_photo_path ??
      item.admin?.photo_path ??
      item.admin_photo_url ??
      item.admin?.photo_url ??
      item.user?.photo_path ??
      item.user?.photo_url
  )

  return {
    ...item,
    logo_path: rawLogo,
    logo_url: resolveAssetUrl(rawLogo),
    admin_id: item.admin_id ?? item.user_id ?? item.admin?.id ?? item.user?.id ?? null,
    admin_name: item.admin_name ?? item.user_name ?? item.admin?.name ?? item.user?.name ?? 'Sem administrador',
    admin_email: String(
      item.admin_email ?? item.admin?.email ?? item.user?.email ?? item.owner?.email ?? ''
    ).trim(),
    admin_photo_path: rawAdminPhoto,
    admin_photo_url: resolveAssetUrl(rawAdminPhoto),
  }
}

const buildFallbackMeta = (list, page = 1) => {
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

const appendAssetToBody = (target, key, value, { isFormData = false } = {}) => {
  if (value === null) {
    if (!isFormData) target[key] = null
    return
  }
  const clean = sanitizeAssetValue(value)
  if (clean && !isHttpUrl(clean) && !isLooseFileName(clean)) {
    if (isFormData) target.append(key, clean)
    else target[key] = clean
  }
}

export async function getEnterprises({ currentUser = null, search = '', page = 1 } = {}) {
  if (isMockManagementEnabled()) {
    const list = await getMockEnterprises({ currentUser })
    const normalized = Array.isArray(list) ? list.map(normalizeEnterprise).filter(Boolean) : []
    const term = String(search || '').trim().toLowerCase()
    const matched = term
      ? normalized.filter((e) =>
          [e.name, e.code, e.admin_name, e.admin_email]
            .some((v) => v != null && String(v).toLowerCase().includes(term))
        )
      : normalized
    return { enterprises: matched, meta: buildFallbackMeta(matched, page) }
  }

  const params = new URLSearchParams()
  const trimmedSearch = String(search || '').trim()
  if (trimmedSearch) params.set('search', trimmedSearch)
  if (page && Number(page) > 1) params.set('page', String(page))

  const query = params.toString() ? `?${params.toString()}` : ''
  const payload = await apiRequest(`/api/enterprises${query}`, { method: 'GET' })
  const list = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []
  const normalized = list.map(normalizeEnterprise).filter(Boolean)

  return { enterprises: normalized, meta: payload?.meta || buildFallbackMeta(normalized, page) }
}

export async function createEnterprise(payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return createMockEnterprise(payload, { currentUser })
  }

  const name = String(payload?.name || '').trim()
  const code = String(payload?.code || '').trim()
  const description = String(payload?.description || '').trim() || null
  const adminName = String(payload?.admin_name ?? payload?.admin?.name ?? '').trim()
  const adminEmail = String(payload?.admin_email ?? payload?.admin?.email ?? '').trim().toLowerCase()

  const logoFile = isUploadFile(payload?.logo_file)
    ? payload.logo_file
    : isUploadFile(payload?.logo_path)
      ? payload.logo_path
      : null

  const adminPhotoFile =
    [
      payload?.admin_photo_file,
      payload?.admin?.photo_file,
      payload?.admin_photo_path,
      payload?.admin?.photo_path,
    ].find(isUploadFile) || null

  let requestOptions

  if (logoFile || adminPhotoFile) {
    const fd = new FormData()
    fd.append('name', name)
    fd.append('code', code)
    if (description) fd.append('description', description)
    if (logoFile) fd.append('logo_path', logoFile)
    fd.append('admin[name]', adminName)
    fd.append('admin[email]', adminEmail)
    if (adminPhotoFile) fd.append('admin[photo_path]', adminPhotoFile)
    requestOptions = { method: 'POST', body: fd, headers: {} }
  } else {
    const body = {
      name,
      code,
      description,
      admin: { name: adminName, email: adminEmail },
    }
    appendAssetToBody(body, 'logo_path', payload?.logo_path)
    appendAssetToBody(body.admin, 'photo_path', payload?.admin_photo_path ?? payload?.admin?.photo_path)
    requestOptions = { method: 'POST', body }
  }

  try {
    const res = await apiRequest('/api/enterprises', requestOptions)
    return normalizeEnterprise(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Erro ao criar empresa.'))
  }
}

export async function updateEnterprise(id, payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return updateMockEnterprise(id, payload, { currentUser })
  }

  const original = payload?.original ?? {}
  const nextName = payload?.name !== undefined ? String(payload.name).trim() : undefined
  const nextCode = payload?.code !== undefined ? String(payload.code).trim() : undefined
  const nextDesc =
    payload?.description !== undefined ? String(payload.description || '').trim() || null : undefined

  const nameChanged =
    nextName !== undefined && (original.name === undefined || nextName !== String(original.name).trim())
  const codeChanged =
    nextCode !== undefined && (original.code === undefined || nextCode !== String(original.code).trim())
  const descChanged =
    nextDesc !== undefined &&
    (original.description === undefined ||
      nextDesc !== (String(original.description || '').trim() || null))

  const logoFile = isUploadFile(payload?.logo_file)
    ? payload.logo_file
    : isUploadFile(payload?.logo_path)
      ? payload.logo_path
      : null

  let requestOptions

  if (logoFile) {
    const fd = new FormData()
    if (nameChanged) fd.append('name', nextName)
    if (codeChanged) fd.append('code', nextCode)
    if (descChanged && nextDesc) fd.append('description', nextDesc)
    fd.append('logo_path', logoFile)
    fd.append('_method', 'PATCH')
    requestOptions = { method: 'POST', body: fd, headers: {} }
  } else {
    const body = {}
    if (nameChanged) body.name = nextName
    if (codeChanged) body.code = nextCode
    if (descChanged) body.description = nextDesc
    if (payload?.logo_path !== undefined) {
      appendAssetToBody(body, 'logo_path', payload.logo_path)
    }
    requestOptions = { method: 'PATCH', body }
  }

  try {
    const res = await apiRequest(`/api/enterprises/${encodeURIComponent(id)}`, requestOptions)
    return normalizeEnterprise(unwrapData(res))
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      throw new Error('Apenas o administrador da empresa pode editar os dados da empresa.')
    }
    throw new Error(formatApiError(err, 'Erro ao atualizar empresa.'))
  }
}

export async function deleteEnterprise(id, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return deleteMockEnterprise(id, { currentUser })
  }

  try {
    await apiRequest(`/api/enterprises/${encodeURIComponent(id)}`, { method: 'DELETE' })
    return true
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível remover a empresa.'))
  }
}

export async function replaceEnterpriseAdmin(enterpriseId, payload, { currentUser = null } = {}) {
  if (isMockManagementEnabled()) {
    return updateMockUser(payload?.admin_id, payload, { currentUser })
  }

  const name = payload?.name !== undefined ? String(payload.name).trim() : undefined
  const email = payload?.email !== undefined ? String(payload.email).trim().toLowerCase() : undefined
  const currentEmail = String(
    payload?.current_email ?? payload?.original_email ?? currentUser?.email ?? ''
  )
    .trim()
    .toLowerCase()

  const originalName =
    payload?.original_name !== undefined ? String(payload.original_name).trim() : undefined
  const nameChanged = name !== undefined && (originalName === undefined || name !== originalName)
  const emailChanged = email !== undefined && email !== '' && (currentEmail === '' || email !== currentEmail)

  const photoFile = isUploadFile(payload?.photo_file)
    ? payload.photo_file
    : isUploadFile(payload?.photo_path)
      ? payload.photo_path
      : null

  let requestOptions

  if (photoFile) {
    const fd = new FormData()
    if (nameChanged) fd.append('name', name)
    if (emailChanged) fd.append('email', email)
    fd.append('photo_path', photoFile)
    requestOptions = { method: 'POST', body: fd, headers: {} }
  } else {
    const body = {}
    if (nameChanged) body.name = name
    if (emailChanged) body.email = email
    if (payload?.photo_path !== undefined) {
      appendAssetToBody(body, 'photo_path', payload.photo_path)
    }
    requestOptions = { method: 'POST', body }
  }

  try {
    const res = await apiRequest(
      `/api/enterprises/${encodeURIComponent(enterpriseId)}/replace-admin`,
      requestOptions
    )
    return normalizeEnterprise(unwrapData(res))
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível substituir o administrador.'))
  }
}

export async function sendAdminPasswordReset(userId) {
  if (isMockManagementEnabled()) {
    return requestMockPasswordResetEmail(userId)
  }

  const targetId = userId ?? getSession()?.user?.id

  try {
    await apiRequest(`/api/users/${encodeURIComponent(targetId)}/send-password-reset`, {
      method: 'POST',
    })
    return true
  } catch (err) {
    throw new Error(formatApiError(err, 'Não foi possível enviar o email de palavra-passe.'))
  }
}