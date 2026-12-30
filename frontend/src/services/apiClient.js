import { REQUEST_TIMEOUT_MS, buildApiUrl, getAuthToken } from '../config/apiConfig.js'

/**
 * Normalized API error matching Spring Boot's default error body and
 * custom GlobalExceptionHandler JSON responses.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', details = null, url = '' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.url = url
  }
}

function extractSpringErrorMessage(payload, fallbackText, status) {
  if (payload && typeof payload === 'object') {
    if (typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message
    }
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error
    }
    if (typeof payload.detail === 'string' && payload.detail.trim()) {
      return payload.detail
    }
    if (Array.isArray(payload.errors) && payload.errors.length > 0) {
      return payload.errors
        .map((err) => (typeof err === 'string' ? err : err.defaultMessage || err.message))
        .filter(Boolean)
        .join('; ')
    }
  }
  if (typeof fallbackText === 'string' && fallbackText.trim()) {
    return fallbackText.slice(0, 260)
  }
  if (status === 401) return 'Authentication required or session expired (401).'
  if (status === 403) return 'You do not have permission to perform this action (403).'
  if (status === 404) return 'Endpoint not found on the Java backend (404).'
  if (status === 413) return 'File exceeds the server upload limit of 20 MB (413).'
  if (status === 415) return 'Unsupported media type (415).'
  if (status >= 500) return `Spring Boot server error (${status}). Check backend logs.`
  return `Request failed with HTTP ${status}.`
}

/**
 * Shared fetch wrapper for JSON and plain-text Spring Boot endpoints.
 */
export async function apiRequest(
  path,
  {
    method = 'GET',
    query,
    body,
    headers = {},
    responseType = 'auto', // 'auto' | 'json' | 'text'
    timeoutMs = REQUEST_TIMEOUT_MS,
    signal,
    skipAuth = false,
  } = {},
) {
  const url = buildApiUrl(path, query)
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  const token = skipAuth ? '' : getAuthToken()
  const finalHeaders = {
    Accept: 'application/json, text/plain, */*',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  }

  let finalBody = body
  if (body !== undefined && body !== null) {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
    const isPlainObject = typeof body === 'object' && !isFormData && !(body instanceof Blob)
    if (isPlainObject) {
      finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json'
      finalBody = JSON.stringify(body)
    } else if (typeof body === 'string') {
      finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'text/plain; charset=UTF-8'
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: method === 'GET' || method === 'HEAD' ? undefined : finalBody,
      signal: controller.signal,
    })

    const contentType = (response.headers.get('content-type') || '').toLowerCase()
    const rawText = response.status === 204 ? '' : await response.text()
    let parsed = null

    if (rawText) {
      if (responseType === 'text') {
        parsed = rawText
      } else if (contentType.includes('application/json') || responseType === 'json') {
        try {
          parsed = JSON.parse(rawText)
        } catch {
          parsed = rawText
        }
      } else {
        try {
          parsed = JSON.parse(rawText)
        } catch {
          parsed = rawText
        }
      }
    }

    if (!response.ok) {
      throw new ApiError(extractSpringErrorMessage(parsed, rawText, response.status), {
        status: response.status,
        code: `HTTP_${response.status}`,
        details: parsed,
        url,
      })
    }

    return parsed
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err?.name === 'AbortError') {
      throw new ApiError('Request timed out waiting for the Java backend.', {
        code: 'TIMEOUT',
        url,
      })
    }
    throw new ApiError(
      'Unable to reach the Java backend. Verify Spring Boot is running on port 8080 or switch to Mock Preview mode.',
      {
        code: 'NETWORK_ERROR',
        details: err?.message || null,
        url,
      },
    )
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Multipart upload helper using XMLHttpRequest so we can display real upload
 * progress bars when sending PDF/TXT files to Spring Boot.
 */
export function apiUploadMultipart(path, formData, { onProgress } = {}) {
  const url = buildApiUrl(path)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url, true)
    xhr.setRequestHeader('Accept', 'application/json, text/plain, */*')
    const token = getAuthToken()
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      const rawText = xhr.responseText || ''
      let parsed = null
      if (rawText) {
        try {
          parsed = JSON.parse(rawText)
        } catch {
          parsed = rawText
        }
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(parsed)
      } else {
        reject(
          new ApiError(extractSpringErrorMessage(parsed, rawText, xhr.status), {
            status: xhr.status,
            code: `HTTP_${xhr.status}`,
            details: parsed,
            url,
          }),
        )
      }
    }

    xhr.onerror = () => {
      reject(
        new ApiError(
          'Upload failed because the Java backend could not be reached. Check that Spring Boot is running on port 8080.',
          { code: 'NETWORK_ERROR', url },
        ),
      )
    }

    xhr.onabort = () => {
      reject(new ApiError('Upload was cancelled.', { code: 'ABORTED', url }))
    }

    xhr.send(formData)
  })
}
