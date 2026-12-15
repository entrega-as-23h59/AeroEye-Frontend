import { delay, MOCK_USERS } from './mockDb'

const SESSION_STORAGE_KEY = 'aeroeye_session'

// Função de login.
export async function mockLogin(email, password, remember = false) {
  await delay(400)

  const normalizedEmail = String(email || '').trim().toLowerCase()
  const rawPassword = String(password || '')

  const matchedByEmail = MOCK_USERS.find(
    (u) =>
      String(u.email || '').trim().toLowerCase() === normalizedEmail &&
      u.deleted_at == null
  )

  if (!matchedByEmail) {
    throw new Error('Email ou palavra-passe inválidos.')
  }

  if (matchedByEmail.role === 'technician') {
    throw new Error('As contas de técnico não têm acesso ao painel web.')
  }

  if (matchedByEmail.password == null || matchedByEmail.password_setup_pending) {
    throw new Error(
      'Esta conta ainda não tem palavra-passe definida. Utilize o link enviado por email para definir a palavra-passe.'
    )
  }

  if (matchedByEmail.password !== rawPassword) {
    throw new Error('Email ou palavra-passe inválidos.')
  }

  const { password: _password, ...safeUser } = matchedByEmail

  const session = {
    user: safeUser,
    token: `mock-token-${matchedByEmail.id}-${Date.now()}`,
    remember: Boolean(remember),
  }

  localStorage.removeItem(SESSION_STORAGE_KEY)
  sessionStorage.removeItem(SESSION_STORAGE_KEY)

  const targetStorage = remember ? localStorage : sessionStorage
  targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))

  return session
}

// Verifica se o utilizador tem sessão válida.
export function getSession() {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY)

    if (!raw) return null

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !parsed.user) {
      return null
    }

    if (parsed.user.role === 'technician') {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

// Vai buscar o utilizador ativo.
export function resolveActiveUser(currentUserOrId = null) {
  const isExplicitId =
    currentUserOrId != null && typeof currentUserOrId !== 'object'
  const rawUser =
    currentUserOrId && typeof currentUserOrId === 'object'
      ? currentUserOrId
      : isExplicitId
        ? { id: currentUserOrId }
        : getSession()?.user || null

  if (!rawUser) return null

  const found = MOCK_USERS.find(
    (u) => Number(u.id) === Number(rawUser.id) && u.deleted_at == null
  )

  if (found) return found
  return isExplicitId ? null : rawUser
}

// Logout.
export function logout() {
  localStorage.removeItem(SESSION_STORAGE_KEY)
  sessionStorage.removeItem(SESSION_STORAGE_KEY)
}