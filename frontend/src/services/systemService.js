import { API_ENDPOINTS } from '../config/apiConfig.js'
import { apiRequest } from './apiClient.js'

export async function checkBackendHealth() {
  const start = performance.now()
  const payload = await apiRequest(API_ENDPOINTS.health, {
    method: 'GET',
    timeoutMs: 6000,
  })
  const latencyMs = Math.round(performance.now() - start)
  const status =
    typeof payload === 'object' && payload?.status
      ? String(payload.status).toUpperCase()
      : 'UNKNOWN'
  return { ok: status === 'UP', status, latencyMs, raw: payload }
}