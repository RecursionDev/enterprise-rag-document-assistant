import {
  API_ENDPOINTS,
  clearAuthSession,
  getAuthToken,
  getStoredUser,
  setAuthToken,
  setStoredUser,
} from '../config/apiConfig.js'
import { createClientId } from '../utils/validators.js'
import { apiRequest } from './apiClient.js'
import {
  loadMockResetTokens,
  loadMockUsers,
  saveMockResetTokens,
  saveMockUsers,
} from './mockData.js'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function sanitizeUser(user) {
  if (!user || typeof user !== 'object') return null
  return {
    id: String(user.id || createClientId('usr')),
    fullName: user.fullName || user.name || 'User',
    email: String(user.email || '').toLowerCase(),
    role: String(user.role || 'USER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'USER',
    status: String(user.status || 'ACTIVE').toUpperCase() === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE',
    department: user.department || 'General',
    createdAt: user.createdAt || new Date().toISOString(),
    lastLoginAt: user.lastLoginAt || new Date().toISOString(),
  }
}

export function getSavedSession() {
  const token = getAuthToken()
  const user = sanitizeUser(getStoredUser())
  if (!token || !user) return null
  return { token, user }
}

export async function login({ email, password }, { mode = 'mock' } = {}) {
  const normalizedEmail = String(email || '').trim().toLowerCase()

  if (mode === 'mock') {
    await delay(320)
    const users = loadMockUsers()
    const match = users.find((u) => u.email.toLowerCase() === normalizedEmail)
    if (!match || match.password !== password) {
      throw new Error('Invalid email or password. Try one of the demo accounts or sign up.')
    }
    if (match.status === 'SUSPENDED') {
      throw new Error('This account has been suspended by an administrator.')
    }

    const updated = { ...match, lastLoginAt: new Date().toISOString() }
    saveMockUsers(users.map((u) => (u.id === updated.id ? updated : u)))

    const user = sanitizeUser(updated)
    const token = `mock.jwt.${createClientId('tok')}`
    setAuthToken(token)
    setStoredUser(user)
    return { token, user }
  }

  const payload = await apiRequest(API_ENDPOINTS.authLogin, {
    method: 'POST',
    skipAuth: true,
    body: { email: normalizedEmail, password },
  })

  const token = payload?.token || payload?.accessToken
  const user = sanitizeUser(payload?.user || payload)
  if (!token || !user) {
    throw new Error('Unexpected login response from authentication server.')
  }
  setAuthToken(token)
  setStoredUser(user)
  return { token, user }
}

export async function signup(
  { fullName, department = 'General', email, password },
  { mode = 'mock' } = {},
) {
  const cleanName = String(fullName || '').trim()
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const cleanDept = String(department || '').trim() || 'General'

  if (mode === 'mock') {
    await delay(380)
    const users = loadMockUsers()
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.')
    }

    const nowIso = new Date().toISOString()
    const newRecord = {
      id: createClientId('usr'),
      fullName: cleanName,
      email: normalizedEmail,
      password,
      role: 'USER',
      status: 'ACTIVE',
      department: cleanDept,
      createdAt: nowIso,
      lastLoginAt: nowIso,
    }
    saveMockUsers([newRecord, ...users])

    const user = sanitizeUser(newRecord)
    const token = `mock.jwt.${createClientId('tok')}`
    setAuthToken(token)
    setStoredUser(user)
    return { token, user }
  }

  const payload = await apiRequest(API_ENDPOINTS.authSignup, {
    method: 'POST',
    skipAuth: true,
    body: {
      fullName: cleanName,
      department: cleanDept,
      email: normalizedEmail,
      password,
    },
  })

  const token = payload?.token || payload?.accessToken
  const user = sanitizeUser(payload?.user || payload)
  if (token && user) {
    setAuthToken(token)
    setStoredUser(user)
  }
  return { token, user }
}

export async function requestPasswordReset({ email }, { mode = 'mock' } = {}) {
  const normalizedEmail = String(email || '').trim().toLowerCase()

  if (mode === 'mock') {
    await delay(320)
    const users = loadMockUsers()
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail)
    if (!exists) {
      throw new Error('No account found with that email address.')
    }

    const code = String(Math.floor(100000 + Math.random() * 900000))
    const tokens = loadMockResetTokens()
    tokens[normalizedEmail] = {
      code,
      expiresAt: Date.now() + 15 * 60 * 1000,
    }
    saveMockResetTokens(tokens)

    return {
      email: normalizedEmail,
      message: 'Verification code generated. Use the code below to set a new password.',
      devResetCode: code,
      expiresInMinutes: 15,
    }
  }

  return apiRequest(API_ENDPOINTS.authForgotPassword, {
    method: 'POST',
    skipAuth: true,
    body: { email: normalizedEmail },
  })
}

export async function resetPassword({ email, token, newPassword }, { mode = 'mock' } = {}) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const cleanCode = String(token || '').trim()

  if (mode === 'mock') {
    await delay(340)
    const tokens = loadMockResetTokens()
    const record = tokens[normalizedEmail]
    if (!record || record.code !== cleanCode) {
      throw new Error('Invalid verification code. Please check the code or request a new one.')
    }
    if (Date.now() > record.expiresAt) {
      throw new Error('Verification code expired. Please request a fresh code.')
    }

    const users = loadMockUsers()
    const idx = users.findIndex((u) => u.email.toLowerCase() === normalizedEmail)
    if (idx < 0) {
      throw new Error('Account no longer exists.')
    }

    const updated = [...users]
    updated[idx] = { ...updated[idx], password: newPassword }
    saveMockUsers(updated)

    delete tokens[normalizedEmail]
    saveMockResetTokens(tokens)

    return {
      reset: true,
      message: 'Your password has been updated. You can now sign in with your new password.',
    }
  }

  return apiRequest(API_ENDPOINTS.authResetPassword, {
    method: 'POST',
    skipAuth: true,
    body: {
      email: normalizedEmail,
      token: cleanCode,
      newPassword,
    },
  })
}

export async function fetchCurrentUser({ mode = 'mock' } = {}) {
  if (mode === 'mock') {
    const saved = getSavedSession()
    if (!saved) return null
    const fresh = loadMockUsers().find((u) => u.id === saved.user.id)
    if (!fresh || fresh.status === 'SUSPENDED') {
      clearAuthSession()
      return null
    }
    const clean = sanitizeUser(fresh)
    setStoredUser(clean)
    return clean
  }

  const payload = await apiRequest(API_ENDPOINTS.authMe, { method: 'GET' })
  const clean = sanitizeUser(payload)
  if (clean) setStoredUser(clean)
  return clean
}

export function logout() {
  clearAuthSession()
}
