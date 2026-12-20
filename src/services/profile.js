import { apiRequest, ApiError } from './api'
import { getSession, isMockAuthEnabled, fetchCurrentUser } from './auth'
import {
  getOwnProfile as getMockOwnProfile,
  updateOwnProfile as updateMockOwnProfile,
  requestOwnPasswordReset as requestMockOwnPasswordReset,
} from '../data/mockProfile'

const SESSION_STORAGE_KEY = 'aeroeye_session'

function isUploadFile(value) {
  if (!value || typeof value !== 'object') return false
  if (typeof File !== 'undefined' && value instanceof File) return true
  if (typeof Blob !== 'undefined' && value instanceof Blob && 'name' in value) return true
  return false
}

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim())
}

function normalizeProfileUser(user) {
  if (!user || typeof user !== 'object') return user

  const rawPhoto =
    typeof user.photo_path === 'string' && user.photo_path.trim() !== ''
      ? user.photo_path.trim()
      : typeof user.photo_url === 'string' && user.photo_url.trim() !== ''
        ? user.photo_url.trim()
        : null

  const cleanPhoto =
    rawPhoto && !/^(data:|blob:)/i.test(rawPhoto) ? rawPhoto : null

  return {
    ...user,
    photo_path: cleanPhoto,
    photo_url: cleanPhoto,
    ...(Array.isArray(user.factories) && {
      enterprise_id: user.enterprise?.id ?? null,
      enterprise_name: user.enterprise?.name ?? null,
      factory_ids: user.factories.map((f) => f.id),
      factory_names: user.factories.map((f) => f.name),
    }),
  }
}

function syncStoredSessionUser(updatedUser) {
  const session = getSession()
  if (!session || !updatedUser) return

  const normalized = normalizeProfileUser(updatedUser)
  const nextSession = {
    ...session,
    user: {
      ...session.user,
      ...normalized,
    },
  }

  const targetStorage = session.remember ? localStorage : sessionStorage
  targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession))
}

function normalizeProfileError(err) {
  if (err instanceof ApiError) {
    if (err.status === 422) {
      const firstError = err.errors ? Object.values(err.errors).flat()[0] : null
      return new Error(firstError || err.message || 'Dados inválidos.')
    }
    if (err.status === 429) {
      return new Error('Aguarde alguns segundos antes de pedir novo email.')
    }
    if (err.status === 409) {
      return new Error(err.message || 'Não foi possível concluir a ação.')
    }
    if (err.status === 401) {
      return new Error('Sessão expirada. Inicie sessão novamente.')
    }
  }
  return err instanceof Error ? err : new Error('Erro ao comunicar com o servidor.')
}

export async function getOwnProfile() {
  if (isMockAuthEnabled()) {
    return getMockOwnProfile()
  }

  const user = await fetchCurrentUser()
  if (!user) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }
  return normalizeProfileUser(user)
}

export async function updateOwnProfile({
  name,
  email,
  current_email,
  photo_path,
  photo_file,
} = {}) {
  if (isMockAuthEnabled()) {
    return updateMockOwnProfile({ name, email, photo_path, photo_file })
  }

  const current = getSession()?.user
  if (!current?.id) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  const currentName = String(current.name ?? '').trim()
  const currentEmail = String(current_email ?? current.email ?? '')
    .trim()
    .toLowerCase()

  const nextName = name !== undefined ? String(name).trim() : undefined
  const nextEmail =
    email !== undefined ? String(email).trim().toLowerCase() : undefined

  const nameChanged = nextName !== undefined && nextName !== currentName
  const emailChanged =
    nextEmail !== undefined &&
    nextEmail !== '' &&
    (currentEmail === '' ? true : nextEmail !== currentEmail)

  const fileToUpload = isUploadFile(photo_file)
    ? photo_file
    : isUploadFile(photo_path)
      ? photo_path
      : null

  const removePhoto = photo_path === null
  const customPhotoPath =
    typeof photo_path === 'string' &&
    photo_path.trim() !== '' &&
    !isHttpUrl(photo_path) &&
    !/\.(jpe?g|png|webp|gif)$/i.test(photo_path.trim()) &&
    photo_path.trim() !== String(current.photo_path ?? '').trim()
      ? photo_path.trim()
      : null

  const hasChanges =
    nameChanged || emailChanged || Boolean(fileToUpload) || removePhoto || Boolean(customPhotoPath)

  if (!hasChanges) {
    return normalizeProfileUser(current)
  }

  let requestOptions

  if (fileToUpload) {
    const fd = new FormData()
    if (nameChanged) fd.append('name', nextName)
    if (emailChanged) fd.append('email', nextEmail)
    fd.append('photo_path', fileToUpload)
    fd.append('_method', 'PATCH')

    requestOptions = {
      method: 'POST',
      body: fd,
      headers: {},
    }
  } else {
    const body = {}
    if (nameChanged) body.name = nextName
    if (emailChanged) body.email = nextEmail

    if (removePhoto) {
      body.photo_path = null
    } else if (customPhotoPath) {
      body.photo_path = customPhotoPath
    }

    requestOptions = {
      method: 'PATCH',
      body,
    }
  }

  try {
    const payload = await apiRequest(`/api/users/${current.id}`, requestOptions)

    const updatedUser = normalizeProfileUser(payload?.data || payload)
    syncStoredSessionUser(updatedUser)
    window.dispatchEvent(new Event('aeroeye:profile-updated'))
    return updatedUser
  } catch (err) {
    throw normalizeProfileError(err)
  }
}

export async function requestOwnPasswordReset() {
  if (isMockAuthEnabled()) {
    return requestMockOwnPasswordReset()
  }

  const current = getSession()?.user
  if (!current?.id) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  try {
    await apiRequest(`/api/users/${current.id}/send-password-reset`, {
      method: 'POST',
    })
    return { message: 'Email de redefinição enviado com sucesso.' }
  } catch (err) {
    throw normalizeProfileError(err)
  }
}

export function resolveStorageUrl(raw) {
  if (!raw) return ''
  const value = String(raw).trim()
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) return value

  const baseUrl = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
  const cleanPath = value.replace(/^\/+/, '')

  if (!baseUrl) {
    return cleanPath.startsWith('storage/') ? `/${cleanPath}` : `/storage/${cleanPath}`
  }

  if (cleanPath.startsWith('storage/')) {
    return `${baseUrl}/${cleanPath}`
  }

  return `${baseUrl}/storage/${cleanPath}`
}