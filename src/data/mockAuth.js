const SESSION_STORAGE_KEY = 'aeroeye_session'

export const MOCK_USERS = [
  {
    id: 1,
    name: 'Super Administrador',
    email: 'superadmin@aeroeye.pt',
    role: 'super_admin',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 2,
    name: 'Administrador',
    email: 'admin@aeroeye.pt',
    role: 'admin',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 3,
    name: 'Gestor Industrial',
    email: 'gestor@aeroeye.pt',
    role: 'manager',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 4,
    name: 'Operador de Linha',
    email: 'operador@aeroeye.pt',
    role: 'operator',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
  {
    id: 5,
    name: 'Técnico de Manutenção',
    email: 'tecnico@aeroeye.pt',
    role: 'technician',
    password: '123',
    photo_path: null,
    created_at: '2026-10-01T09:00:00Z',
    updated_at: '2026-10-01T09:00:00Z',
    deleted_at: null,
  },
]

// Pausa para simular a chamada da API.
function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Função de login.
export async function mockLogin(email, password, remember = false) {
  await delay()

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

  const { password: _password, remember_token: _rememberToken, ...safeUser } = user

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

// Logout
export function logout() {
  localStorage.removeItem(SESSION_STORAGE_KEY)
  sessionStorage.removeItem(SESSION_STORAGE_KEY)
}