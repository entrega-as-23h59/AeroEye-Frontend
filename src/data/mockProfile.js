import { delay, getFormattedNow, MOCK_USERS } from './mockDb'
import { getSession } from './mockAuth'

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

  const sessionUser = getSession()?.user
  if (!sessionUser) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  const user = MOCK_USERS.find(
    (u) => Number(u.id) === Number(sessionUser.id) && u.deleted_at == null
  )

  if (!user) {
    throw new Error('Utilizador não encontrado.')
  }

  const { password: _password, ...safeUser } = user
  return safeUser
}

export async function updateOwnProfile({
  name,
  email,
  photo_path,
  current_password,
  new_password,
} = {}) {
  await delay(150)

  const sessionUser = getSession()?.user
  if (!sessionUser) {
    throw new Error('Sessão expirada. Inicie sessão novamente.')
  }

  const index = MOCK_USERS.findIndex(
    (u) => Number(u.id) === Number(sessionUser.id) && u.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Utilizador não encontrado.')
  }

  const current = MOCK_USERS[index]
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

  let nextPassword = current.password
  const rawCurrentPwd = String(current_password || '')
  const rawNewPwd = String(new_password || '')

  if (rawCurrentPwd || rawNewPwd) {
    if (current.role !== 'super_admin') {
      throw new Error('Apenas o Super Admin pode alterar a palavra-passe por aqui.')
    }
    if (!rawCurrentPwd) {
      throw new Error('Introduza a password atual para definir uma nova.')
    }
    if (current.password !== rawCurrentPwd) {
      throw new Error('A password atual está incorreta.')
    }
    if (rawNewPwd.trim().length < 8) {
      throw new Error('A nova password deve ter pelo menos 8 caracteres.')
    }
    nextPassword = rawNewPwd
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
    password: nextPassword,
    updated_at: getFormattedNow(),
  }

  MOCK_USERS[index] = updated
  syncActiveSessionUser(updated)

  const { password: _password, ...safeUser } = updated
  return safeUser
}
