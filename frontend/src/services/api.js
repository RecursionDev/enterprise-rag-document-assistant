
import {
  buildApiUrl,
  REQUEST_TIMEOUT_MS,
} from '../config/apiConfig.js'

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Shared function for all backend API requests
export async function apiRequest(
  path,
  {
    method = 'GET',
    body,
    query,
    headers = {},
    signal,
  } = {},
) {
  const controller = new AbortController()

  const timeout = setTimeout(() => {
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  const abortFromCaller = () => controller.abort()

  if (signal?.aborted) {
    controller.abort()
  } else {
    signal?.addEventListener('abort', abortFromCaller, {
      once: true,
    })
  }

  const isFormData = body instanceof FormData

  const requestHeaders = {
    ...headers,
  }

  if (body !== undefined && !isFormData) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  try {
    const response = await fetch(buildApiUrl(path, query), {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    })

    const responseType =
      response.headers.get('content-type') || ''

    let data = null

    if (response.status !== 204) {
      data = responseType.includes('application/json')
        ? await response.json()
        : await response.text()
    }

    if (!response.ok) {
      const message =
        (typeof data === 'object' &&
          data?.message) ||
        (typeof data === 'object' &&
          data?.detail) ||
        (typeof data === 'string' && data) ||
        `Request failed with status ${response.status}`

      throw new ApiError(message, response.status)
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }

    if (error.name === 'AbortError') {
      throw new ApiError(
        'Request cancelled or timed out',
      )
    }

    throw new ApiError(
      'Unable to connect to the backend server',
    )
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener(
      'abort',
      abortFromCaller,
    )
  }
}

// Reusable HTTP methods
export const api = {
  get: (path, query) =>
    apiRequest(path, { query }),

  post: (path, body) =>
    apiRequest(path, {
      method: 'POST',
      body,
    }),

  patch: (path, body) =>
    apiRequest(path, {
      method: 'PATCH',
      body,
    }),

  delete: (path) =>
    apiRequest(path, {
      method: 'DELETE',
    }),

  upload: (path, formData) =>
    apiRequest(path, {
      method: 'POST',
      body: formData,
    }),
}
