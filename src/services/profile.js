import { apiRequest, ApiError } from './api'
import { getSession, isMockAuthEnabled, fetchCurrentUser } from './auth'
import {
  getOwnProfile as getMockOwnProfile,
  updateOwnProfile as updateMockOwnProfile,
  requestOwnPasswordReset as requestMockOwnPasswordReset,
} from '../data/mockProfile'

const SESSION_STORAGE_KEY = 'aeroeye_session'

function syncStoredSessionUser(updatedUser) {
  const session = getSession()
  if (!session || !updatedUser) return

  const nextSession = {
    ...session,
    user: {
      ...session.user,
      ...updatedUser,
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
  return user
}

export async function updateOwnProfile({ name, email, photo_path } = {}) {
  if (isMockAuthEnabled()) {
    return updateMockOwnProfile({ name, email, photo_path })
  }

  const current = getSession()?.user
  if (!current?.id) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  const body = {}
  if (name !== undefined) body.name = String(name).trim()
  if (email !== undefined) body.email = String(email).trim().toLowerCase()
  if (photo_path !== undefined) body.photo_path = String(photo_path || '').trim() || null

  try {
    const payload = await apiRequest(`/api/users/${current.id}`, {
      method: 'PATCH',
      body,
    })

    const updatedUser = payload?.data || payload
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
