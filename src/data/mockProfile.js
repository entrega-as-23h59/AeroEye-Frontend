import { delay, getFormattedNow, MOCK_USERS } from './mockDb'
import { getSession, resolveActiveUser } from './mockAuth'
import { requestUserPasswordResetEmail } from './mockManagement/mockUsers'

const SESSION_STORAGE_KEY = 'aeroeye_session'

function syncActiveSessionUser(updatedUser) {
  const session = getSession()
  if (!session) return

  const { password: _password, ...safeUser } = updatedUser
  const nextSession = {
    ...session,
    user: {
      ...session.user,
      ...safeUser,
    },
  }

  const targetStorage = session.remember ? localStorage : sessionStorage
  targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession))
}

export async function getOwnProfile() {
  await delay(100)

  const user = resolveActiveUser()
  if (!user) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  const { password: _password, ...safeUser } = user
  return safeUser
}

export async function updateOwnProfile({
  name,
  email,
  photo_path,
} = {}) {
  await delay(150)

  const current = resolveActiveUser()
  if (!current) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  const index = MOCK_USERS.findIndex(
    (u) => Number(u.id) === Number(current.id) && u.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Utilizador não encontrado.')
  }

  const cleanName = String(name ?? current.name).trim()
  const cleanEmail = String(email ?? current.email).trim().toLowerCase()

  if (!cleanName || !cleanEmail) {
    throw new Error('Preencha o nome completo e o email.')
  }

  const duplicateEmail = MOCK_USERS.some(
    (u) =>
      u.deleted_at == null &&
      Number(u.id) !== Number(current.id) &&
      String(u.email || '').trim().toLowerCase() === cleanEmail
  )
  if (duplicateEmail) {
    throw new Error(`Já existe outro utilizador com o email "${cleanEmail}".`)
  }

  const nextPhotoPath =
    photo_path !== undefined
      ? String(photo_path || '').trim() || null
      : (current.photo_path ?? null)

  const updated = {
    ...current,
    name: cleanName,
    email: cleanEmail,
    photo_path: nextPhotoPath,
    updated_at: getFormattedNow(),
  }

  MOCK_USERS[index] = updated
  syncActiveSessionUser(updated)

  const { password: _password, ...safeUser } = updated
  return safeUser
}

export async function requestOwnPasswordReset() {
  const current = resolveActiveUser()
  if (!current) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  return requestUserPasswordResetEmail(current.id)
}