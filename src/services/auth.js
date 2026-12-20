import { apiRequest, ApiError, setStoredToken, getStoredToken } from './api'
import { disconnectEcho, initEcho } from './echo'
import { resetNotificationsState } from '../composables/useNotifications'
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

function normalizeSessionUser(user) {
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
    }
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
        return {
            ...parsed,
            user: normalizeSessionUser(parsed.user),
        }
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

function normalizePasswordSetupError(err) {
    if (err instanceof ApiError) {
        if (err.status === 422 && err.errors && typeof err.errors === 'object') {
            const firstFieldError = Object.values(err.errors).flat()[0]
            if (firstFieldError) return new Error(firstFieldError)
        }
        return new Error(err.message || 'Não foi possível definir a palavra-passe.')
    }
    return err instanceof Error ? err : new Error('Não foi possível definir a palavra-passe.')
}

export async function setPasswordWithToken({
    token,
    email,
    password,
    password_confirmation,
}) {
    try {
        const payload = await apiRequest('/api/set-password', {
            method: 'POST',
            auth: false,
            body: {
                token: String(token || '').trim(),
                email: String(email || '').trim().toLowerCase(),
                password: String(password || ''),
                password_confirmation: String(password_confirmation || ''),
            },
        })

        return payload || { reset: true }
    } catch (err) {
        throw normalizePasswordSetupError(err)
    }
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

        const user = normalizeSessionUser(payload?.user)
        const token = payload?.token

        if (!user || !token) {
            throw new Error('Resposta de autenticação inválida do servidor.')
        }

        if (user.role === 'technician') {
            setStoredToken(null)
            throw new Error('As contas de técnico não têm acesso ao painel web.')
        }

        disconnectEcho()
        setStoredToken(token)

        const session = {
            user,
            token,
            remember: Boolean(remember),
        }

        writeSessionStorage(session, remember)
        initEcho()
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
        const rawUser = await apiRequest('/api/me', {
            method: 'GET',
            onUnauthorized: () => {
                resetNotificationsState()
                disconnectEcho()
                clearSessionStorage()
            },
        })

        const user = normalizeSessionUser(rawUser)

        if (!user || user.role === 'technician') {
            resetNotificationsState()
            disconnectEcho()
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
            resetNotificationsState()
            disconnectEcho()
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
        resetNotificationsState()
        disconnectEcho()
        return
    }

    try {
        await apiRequest('/api/logout', { method: 'POST' })
    } catch {
    } finally {
        resetNotificationsState()
        disconnectEcho()
        clearSessionStorage()
    }
}