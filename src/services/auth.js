import { apiRequest, ApiError, setStoredToken, getStoredToken } from './api'
import {
    mockLogin,
    getSession as getMockSession,
    resolveActiveUser as resolveMockActiveUser,
    logout as mockLogout,
} from '../data/mockAuth'

const SESSION_STORAGE_KEY = 'aeroeye_session'

export function isMockAuthEnabled() {
    return String(import.meta.env.VITE_USE_MOCK_AUTH ?? 'true').toLowerCase() === 'true'
}

function writeSessionStorage(session, remember = false) {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    sessionStorage.removeItem(SESSION_STORAGE_KEY)

    const targetStorage = remember ? localStorage : sessionStorage
    targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

function clearSessionStorage() {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    setStoredToken(null)
}

function readStoredSession() {
    try {
        const raw =
            localStorage.getItem(SESSION_STORAGE_KEY) ||
            sessionStorage.getItem(SESSION_STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || !parsed.user) return null
        return parsed
    } catch {
        return null
    }
}

function normalizeAuthError(err) {
    if (err instanceof ApiError) {
        if (err.status === 422) {
            const emailErr = err.errors?.email?.[0]
            if (emailErr === 'Invalid credentials.') {
                return new Error('Email ou palavra-passe inválidos.')
            }
            if (emailErr) return new Error(emailErr)
            return new Error(err.message || 'Dados de autenticação inválidos.')
        }
        if (err.status === 401) {
            return new Error('Sessão expirada. Inicie sessão novamente.')
        }
        if (err.status === 403) {
            return new Error(err.message || 'Sem permissão para aceder ao painel web.')
        }
    }
    return err instanceof Error ? err : new Error('Não foi possível iniciar sessão.')
}

export async function login(email, password, remember = false) {
    if (isMockAuthEnabled()) {
        return mockLogin(email, password, remember)
    }

    try {
        const payload = await apiRequest('/api/login', {
            method: 'POST',
            auth: false,
            body: {
                email: String(email || '').trim(),
                password: String(password || ''),
                device_name: 'aeroeye-web',
            },
        })

        const user = payload?.user
        const token = payload?.token

        if (!user || !token) {
            throw new Error('Resposta de autenticação inválida do servidor.')
        }

        if (user.role === 'technician') {
            setStoredToken(null)
            throw new Error('As contas de técnico não têm acesso ao painel web.')
        }

        setStoredToken(token)

        const session = {
            user,
            token,
            remember: Boolean(remember),
        }

        writeSessionStorage(session, remember)
        return session
    } catch (err) {
        throw normalizeAuthError(err)
    }
}

export function getSession() {
    if (isMockAuthEnabled()) {
        return getMockSession()
    }

    const session = readStoredSession()
    if (!session) return null
    if (session.user?.role === 'technician') return null

    const token = session.token || getStoredToken()
    if (!token) return null

    if (!getStoredToken()) {
        setStoredToken(token)
    }

    return session
}

export async function fetchCurrentUser() {
    if (isMockAuthEnabled()) {
        return resolveMockActiveUser()
    }

    const session = getSession()
    if (!session) return null

    try {
        const user = await apiRequest('/api/me', {
            method: 'GET',
            onUnauthorized: () => clearSessionStorage(),
        })

        if (!user || user.role === 'technician') {
            clearSessionStorage()
            return null
        }

        const updatedSession = {
            ...session,
            user,
        }
        writeSessionStorage(updatedSession, Boolean(session.remember))
        return user
    } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
            clearSessionStorage()
            return null
        }
        throw err
    }
}

export async function resolveActiveUser(currentUserOrId = null) {
    if (isMockAuthEnabled()) {
        return resolveMockActiveUser(currentUserOrId)
    }
    return fetchCurrentUser()
}

export async function logout() {
    if (isMockAuthEnabled()) {
        mockLogout()
        return
    }

    try {
        await apiRequest('/api/logout', { method: 'POST' })
    } catch {
    } finally {
        clearSessionStorage()
    }
}
