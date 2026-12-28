/**
 * Centralized API contract configuration for the Spring Boot Java backend.
 *
 * Update endpoint paths or multipart field names here if your backend
 * controllers (DocumentController, ChatController, etc.) use different routes.
 */

const STORAGE_KEYS = {
  THEME: 'rag_theme', // 'light' | 'dark'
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
  health: '/actuator/health',
  // Planned Document endpoints (Member 3: DocumentController)
  documents: '/api/documents',
  documentUpload: '/api/documents/upload',
  documentById: (id) => `/api/documents/${encodeURIComponent(id)}`,

  // Planned RAG Chat & History endpoints (Member 4 & 5: ChatController)
  chat: '/api/chat',
  chatHistory: '/api/chat/history',
  chatHistoryById: (conversationId) =>
    `/api/chat/history/${encodeURIComponent(conversationId)}`,
}

export const REQUEST_TIMEOUT_MS = 60_000

export function getDefaultApiBaseUrl() {
  const envUrl = process.env.API_BASE_URL
  if (typeof envUrl === 'string' && envUrl.trim() !== '') {
    return envUrl.trim().replace(/\/+$/, '')
  }
  // Empty string uses same-origin Parcel dev proxy (/api -> http://localhost:8080)
  return ''
}

export function buildApiUrl(path, queryParams) {
  const base = getDefaultApiBaseUrl()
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
