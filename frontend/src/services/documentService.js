
import { api } from './api.js'

import {
  API_ENDPOINTS,
  UPLOAD_RULES,
} from '../config/apiConfig.js'

// Retrieve all uploaded documents
export async function getDocuments() {
  return api.get(API_ENDPOINTS.documents)
}

// Retrieve document details
export async function getDocumentById(id) {
  if (!id) {
    throw new Error('Document ID is required')
  }

  return api.get(
    API_ENDPOINTS.documentById(id),
  )
}

// Search documents by filename
export async function searchDocuments(query) {
  if (!query?.trim()) {
    return getDocuments()
  }

  return api.get(
    `${API_ENDPOINTS.documents}/search`,
    { query: query.trim() },
  )
}

// Upload PDF or TXT file
export async function uploadDocument(file) {
  if (!file) {
    throw new Error('Please select a file')
  }

  if (file.size === 0) {
    throw new Error('File cannot be empty')
  }

  if (file.size > UPLOAD_RULES.maxFileSizeBytes) {
    throw new Error(
      `Maximum file size is ${UPLOAD_RULES.maxFileSizeLabel}`,
    )
  }

  const fileName = file.name.toLowerCase()

  const isSupported =
    UPLOAD_RULES.allowedExtensions.some(
      (extension) => fileName.endsWith(extension),
    )

  if (!isSupported) {
    throw new Error(
      'Only PDF and TXT files are supported',
    )
  }

  const formData = new FormData()

  formData.append(
    UPLOAD_RULES.multipartFieldName,
    file,
  )

  return api.upload(
    API_ENDPOINTS.documentUpload,
    formData,
  )
}

export const documentService = {
  getDocuments,
  getDocumentById,
  searchDocuments,
  uploadDocument,
}
