import { API_ENDPOINTS, UPLOAD_RULES } from '../config/apiConfig.js'
import { normalizeDocument, unwrapListPayload } from '../utils/normalizers.js'
import { apiRequest, apiUploadMultipart } from './apiClient.js'
/**
 * Document Management API service (Member 3: DocumentController).
 *
 * Expected Spring Boot endpoints:
 *   GET    /api/documents         -> List<DocumentResponse>
 *   POST   /api/documents/upload  -> DocumentResponse (multipart/form-data, param "file")
 *   GET    /api/documents/{id}    -> DocumentResponse
 *   DELETE /api/documents/{id}    -> 204 No Content / 200 OK
 */

export async function listDocuments() {
  const payload = await apiRequest(API_ENDPOINTS.documents, { method: 'GET' })
  return unwrapListPayload(payload, ['documents'])
    .map(normalizeDocument)
    .filter(Boolean)
}

export async function getDocumentById(id) {
  const payload = await apiRequest(API_ENDPOINTS.documentById(id), { method: 'GET' })
  return normalizeDocument(payload)
}

export async function uploadDocument(
  file,
  metadata = {},
  { onProgress } = {},
) {
  const formData = new FormData()
  formData.append(UPLOAD_RULES.multipartFieldName, file)
  // Optional fields — Spring Boot ignores unknown params when not bound, or reads them via @RequestParam(required = false)
  if (metadata.category) {
    formData.append('category', metadata.category)
  }
  if (metadata.description) {
    formData.append('description', metadata.description)
  }

  const payload = await apiUploadMultipart(API_ENDPOINTS.documentUpload, formData, {
    onProgress,
  })
  if (!payload || typeof payload !== 'object' || (payload.id == null && payload.documentId == null)) {
    throw new Error('The server did not return a document ID.')
  }
  return normalizeDocument(payload)
}

export async function deleteDocument(id) {
  await apiRequest(API_ENDPOINTS.documentById(id), { method: 'DELETE' })
  return { deleted: true, id }
}
