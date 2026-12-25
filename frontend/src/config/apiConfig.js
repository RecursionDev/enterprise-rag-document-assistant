/**
 * Centralized API contract configuration for the Spring Boot Java backend.
 *
 * Update endpoint paths or multipart field names here if your backend
 * controllers (DocumentController, ChatController, etc.) use different routes.
 */

const STORAGE_KEYS = {
  API_BASE_URL: 'rag_api_base_url',
  API_MODE: 'rag_api_mode', // 'live' | 'mock'
  THEME: 'rag_theme', // 'light' | 'dark'
  AUTH_TOKEN: 'rag_auth_token',
  AUTH_USER: 'rag_auth_user',
  MOCK_USERS: 'rag_mock_users_v1',
  MOCK_RESET_TOKENS: 'rag_mock_reset_tokens_v1',
  MOCK_DOCUMENTS: 'rag_mock_documents_v1',
  MOCK_CONVERSATIONS: 'rag_mock_conversations_v1',
}

function readEnv(key) {
  const proc = typeof globalThis !== 'undefined' ? globalThis.process : undefined
  const env = proc && proc.env ? proc.env : undefined
  return env ? env[key] : undefined
}

export const UPLOAD_RULES = {
  // Matches backend application.yaml: spring.servlet.multipart.max-file-size: 20MB
  maxFileSizeBytes: 20 * 1024 * 1024,
  maxFileSizeLabel: '20 MB',
  allowedExtensions: ['.pdf', '.txt'],
  allowedMimeTypes: ['application/pdf', 'text/plain'],
  // Matches @RequestParam("file") MultipartFile file in DocumentController
  multipartFieldName: 'file',
}

export const API_ENDPOINTS = {
  // Existing endpoints on main (backend/controller/AiTestController & VectorController)
  health: '/actuator/health',
  aiAsk: '/api/ai/ask',
  vectorAdd: '/api/vector/add',
  vectorSearch: '/api/vector/search',

  // Planned Document endpoints (Member 3: DocumentController)
  documents: '/api/documents',
  documentUpload: '/api/documents/upload',
  documentById: (id) => `/api/documents/${encodeURIComponent(id)}`,

  // Auth & Admin endpoints
  authLogin: '/api/auth/login',
  authSignup: '/api/auth/signup',
  authForgotPassword: '/api/auth/forgot-password',
  authResetPassword: '/api/auth/reset-password',
  authMe: '/api/auth/me',

  adminOverview: '/api/admin/overview',
  adminUsers: '/api/admin/users',
  adminUserById: (id) => `/api/admin/users/${encodeURIComponent(id)}`,
  adminUserRole: (id) => `/api/admin/users/${encodeURIComponent(id)}/role`,
  adminUserStatus: (id) => `/api/admin/users/${encodeURIComponent(id)}/status`,

  // Planned RAG Chat & History endpoints (Member 4 & 5: ChatController)
  chat: '/api/chat',
  chatHistory: '/api/chat/history',
  chatHistoryById: (conversationId) =>
    `/api/chat/history/${encodeURIComponent(conversationId)}`,
}

export const REQUEST_TIMEOUT_MS = 60_000

export function getDefaultApiBaseUrl() {
  const envUrl = readEnv('API_BASE_URL')
  if (typeof envUrl === 'string' && envUrl.trim() !== '') {
    return envUrl.trim().replace(/\/+$/, '')
  }
  // Empty string uses same-origin dev proxy (/api -> http://localhost:8080)
  return ''
}

export function getApiBaseUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.API_BASE_URL)
    if (saved !== null) {
      return saved.trim().replace(/\/+$/, '')
    }
  } catch {
    // Ignore storage access errors
  }
  return getDefaultApiBaseUrl()
}

export function setApiBaseUrl(url) {
  const clean = (url || '').trim().replace(/\/+$/, '')
  try {
    if (clean === '') {
      localStorage.removeItem(STORAGE_KEYS.API_BASE_URL)
    } else {
      localStorage.setItem(STORAGE_KEYS.API_BASE_URL, clean)
    }
  } catch {
    // Ignore storage access errors
  }
  return clean
}

export function getInitialApiMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.API_MODE)
    if (saved === 'live' || saved === 'mock') {
      return saved
    }
  } catch {
    // Ignore storage access errors
  }
  return readEnv('USE_MOCK_API') === 'false' ? 'live' : 'mock'
}

export function getAuthToken() {
  try {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || ''
  } catch {
    return ''
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token)
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_USER)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setStoredUser(user) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER)
    }
  } catch {
    // Ignore storage access errors
  }
}

export function clearAuthSession() {
  setAuthToken('')
  setStoredUser(null)
}

export function persistApiMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEYS.API_MODE, mode)
  } catch {
    // Ignore storage access errors
  }
}

export function buildApiUrl(path, queryParams) {
  const base = getApiBaseUrl()
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  let url = `${base}${normalizedPath}`

  if (queryParams && typeof queryParams === 'object') {
    const params = new URLSearchParams()
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value))
      }
    })
    const queryString = params.toString()
    if (queryString) {
      url += `?${queryString}`
    }
  }

  return url
}

export { STORAGE_KEYS }
