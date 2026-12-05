import { delay, MOCK_USERS } from './mockDb'

const SESSION_STORAGE_KEY = 'aeroeye_session'

// Função de login.
export async function mockLogin(email, password, remember = false) {
  await delay(400)

  const normalizedEmail = String(email || '').trim().toLowerCase()
  const user = MOCK_USERS.find(
    (u) =>
      u.email.toLowerCase() === normalizedEmail &&
      u.password === password &&
      u.deleted_at === null
  )

  if (!user) {
    throw new Error('Email ou palavra-passe inválidos.')
  }

  const { password: _password, ...safeUser } = user

  const session = {
    user: safeUser,
    token: `mock-token-${user.id}-${Date.now()}`,
    remember: Boolean(remember),
  }

  localStorage.removeItem(SESSION_STORAGE_KEY)
  sessionStorage.removeItem(SESSION_STORAGE_KEY)

  const targetStorage = remember ? localStorage : sessionStorage
  targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))

  return session
}

// Verifica se o utilizador tem sessão.
export function getSession() {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY)

    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// Logout.
export function logout() {
  localStorage.removeItem(SESSION_STORAGE_KEY)
  sessionStorage.removeItem(SESSION_STORAGE_KEY)
}