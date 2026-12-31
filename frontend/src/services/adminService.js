import { API_ENDPOINTS } from '../config/apiConfig.js'
import { unwrapListPayload } from '../utils/normalizers.js'
import { createClientId } from '../utils/validators.js'
import { apiRequest } from './apiClient.js'
import { sanitizeUser } from './authService.js'
import { loadMockConversations, loadMockDocuments, loadMockUsers, saveMockUsers } from './mockData.js'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function listAdminUsers({ mode = 'mock' } = {}) {
  if (mode === 'mock') {
    await delay(180)
    return loadMockUsers().map(sanitizeUser).filter(Boolean)
  }

  const payload = await apiRequest(API_ENDPOINTS.adminUsers, { method: 'GET' })
  return unwrapListPayload(payload, ['users'])
    .map(sanitizeUser)
    .filter(Boolean)
}

export async function getAdminOverview({ mode = 'mock' } = {}) {
  if (mode === 'mock') {
    await delay(140)
    const users = loadMockUsers()
    const docs = loadMockDocuments()
    const convs = loadMockConversations()
    return {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === 'ACTIVE').length,
      adminCount: users.filter((u) => u.role === 'ADMIN').length,
      suspendedUsers: users.filter((u) => u.status === 'SUSPENDED').length,
      totalDocuments: docs.length,
      indexedDocuments: docs.filter((d) => d.status === 'INDEXED').length,
      totalChunks: docs.reduce((sum, d) => sum + (Number(d.chunkCount) || 0), 0),
      totalConversations: convs.length,
    }
  }

  return apiRequest(API_ENDPOINTS.adminOverview, { method: 'GET' })
}

export async function createAdminUser(
  { fullName, email, password, department = 'General', role = 'USER' },
  { mode = 'mock' } = {},
) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanRole = String(role || 'USER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'USER'

  if (mode === 'mock') {
    await delay(220)
    const users = loadMockUsers()
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('A user with this email already exists.')
    }
    const nowIso = new Date().toISOString()
    const created = {
      id: createClientId('usr'),
      fullName: String(fullName || '').trim(),
      email: cleanEmail,
      password,
      role: cleanRole,
      status: 'ACTIVE',
      department: String(department || '').trim() || 'General',
      createdAt: nowIso,
      lastLoginAt: null,
    }
    saveMockUsers([created, ...users])
    return sanitizeUser(created)
  }

  const payload = await apiRequest(API_ENDPOINTS.adminUsers, {
    method: 'POST',
    body: {
      fullName: String(fullName || '').trim(),
      email: cleanEmail,
      password,
      department: String(department || '').trim() || 'General',
      role: cleanRole,
    },
  })
  return sanitizeUser(payload)
}

export async function updateUserRole(userId, role, { mode = 'mock' } = {}) {
  const cleanRole = String(role || 'USER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'USER'

  if (mode === 'mock') {
    await delay(160)
    const users = loadMockUsers()
    let updatedUser = null
    const next = users.map((u) => {
      if (String(u.id) === String(userId)) {
        updatedUser = { ...u, role: cleanRole }
        return updatedUser
      }
      return u
    })
    if (!updatedUser) throw new Error('User not found.')
    saveMockUsers(next)
    return sanitizeUser(updatedUser)
  }

  const payload = await apiRequest(API_ENDPOINTS.adminUserRole(userId), {
    method: 'PATCH',
    body: { role: cleanRole },
  })
  return sanitizeUser(payload)
}

export async function updateUserStatus(userId, status, { mode = 'mock' } = {}) {
  const cleanStatus = String(status || 'ACTIVE').toUpperCase() === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE'

  if (mode === 'mock') {
    await delay(160)
    const users = loadMockUsers()
    let updatedUser = null
    const next = users.map((u) => {
      if (String(u.id) === String(userId)) {
        updatedUser = { ...u, status: cleanStatus }
        return updatedUser
      }
      return u
    })
    if (!updatedUser) throw new Error('User not found.')
    saveMockUsers(next)
    return sanitizeUser(updatedUser)
  }

  const payload = await apiRequest(API_ENDPOINTS.adminUserStatus(userId), {
    method: 'PATCH',
    body: { status: cleanStatus },
  })
  return sanitizeUser(payload)
}

export async function deleteAdminUser(userId, { mode = 'mock' } = {}) {
  if (mode === 'mock') {
    await delay(160)
    const users = loadMockUsers()
    const next = users.filter((u) => String(u.id) !== String(userId))
    saveMockUsers(next)
    return { deleted: true, id: userId }
  }

  await apiRequest(API_ENDPOINTS.adminUserById(userId), { method: 'DELETE' })
  return { deleted: true, id: userId }
}
