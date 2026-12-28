import { UPLOAD_RULES } from '../config/apiConfig.js'

/**
 * Validates a File before sending it to Spring Boot's MultipartFile endpoint.
 * Returns { valid: boolean, errors: string[], warnings: string[] }
 */
export function validateDocumentFile(file, existingDocuments = []) {
  const errors = []
  const warnings = []

  if (!file) {
    return { valid: false, errors: ['Please choose a file to upload.'], warnings }
  }

  const fileName = file.name || ''
  const lowerName = fileName.toLowerCase()
  const hasAllowedExt = UPLOAD_RULES.allowedExtensions.some((ext) =>
    lowerName.endsWith(ext),
  )

  if (!hasAllowedExt) {
    errors.push(
      `Unsupported file type. Allowed formats: ${UPLOAD_RULES.allowedExtensions.join(', ').toUpperCase()}.`,
    )
  } else if (
    file.type &&
    !UPLOAD_RULES.allowedMimeTypes.includes(file.type) &&
    file.type !== ''
  ) {
    // Browsers sometimes leave MIME type blank for .txt on certain OSes, so only warn/error if explicitly mismatched
    errors.push(`Invalid MIME type (${file.type}). Expected PDF or plain text.`)
  }

  if (file.size === 0) {
    errors.push('The selected file is empty (0 bytes).')
  } else if (file.size > UPLOAD_RULES.maxFileSizeBytes) {
    errors.push(
      `File exceeds the ${UPLOAD_RULES.maxFileSizeLabel} limit (${formatBytes(file.size)}).`,
    )
  }

  const duplicate = existingDocuments.some(
    (doc) => (doc.fileName || '').toLowerCase() === lowerName,
  )
  if (duplicate && errors.length === 0) {
    warnings.push(
      'A document with this filename already exists. Uploading will create a new entry unless deduplicated by the backend.',
    )
  }

  return { valid: errors.length === 0, errors, warnings }
}

export function formatBytes(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) {
    return '—'
  }
  const value = Number(bytes)
  if (value === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const exp = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1)
  const scaled = value / 1024 ** exp
  return `${scaled >= 10 || exp === 0 ? Math.round(scaled) : scaled.toFixed(1)} ${units[exp]}`
}

export function formatDate(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return String(isoString)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatRelativeTime(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  const diffMs = Date.now() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
}

export function formatSimilarityScore(score) {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return null
  }
  const num = Number(score)
  const pct = num <= 1 ? Math.round(num * 100) : Math.round(num)
  return `${Math.max(0, Math.min(100, pct))}%`
}

export function getFileExtension(fileName = '') {
  const idx = fileName.lastIndexOf('.')
  return idx >= 0 ? fileName.slice(idx + 1).toUpperCase() : 'FILE'
}

export function createClientId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function evaluatePasswordStrength(password = '') {
  const value = String(password)
  let score = 0
  if (value.length >= 8) score += 1
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1

  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
  return {
    score,
    label: value.length === 0 ? '' : labels[score],
    isAcceptable: value.length >= 8,
  }
}
