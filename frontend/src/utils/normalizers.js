/**
 * Defensive normalizers that map flexible Spring Boot DTO shapes into a
 * consistent frontend model. If Java field names vary slightly (e.g.,
 * fileName vs filename, page vs pageNumber, text vs snippet), the UI still works.
 */

const STATUS_MAP = {
  PENDING: 'PENDING',
  QUEUED: 'PENDING',
  UPLOADED: 'PENDING',
  PROCESSING: 'PROCESSING',
  EXTRACTING: 'PROCESSING',
  CHUNKING: 'PROCESSING',
  EMBEDDING: 'PROCESSING',
  INDEXING: 'PROCESSING',
  INDEXED: 'INDEXED',
  READY: 'INDEXED',
  COMPLETED: 'INDEXED',
  COMPLETE: 'INDEXED',
  SUCCESS: 'INDEXED',
  FAILED: 'FAILED',
  ERROR: 'FAILED',
}

export function normalizeStatus(rawStatus) {
  const key = String(rawStatus || 'PENDING').toUpperCase().trim()
  return STATUS_MAP[key] || 'PENDING'
}

export function normalizeDocument(raw) {
  if (!raw || typeof raw !== 'object') return null
  const fileName = raw.fileName || raw.filename || raw.originalFilename || raw.name || 'Untitled Document'
  const lower = fileName.toLowerCase()
  const inferredType = lower.endsWith('.pdf')
    ? 'application/pdf'
    : lower.endsWith('.txt')
      ? 'text/plain'
      : 'application/octet-stream'

  return {
    id: raw.id ?? raw.documentId ?? fileName,
    fileName,
    contentType: raw.contentType || raw.fileType || raw.mimeType || inferredType,
    fileSize: raw.fileSize ?? raw.sizeBytes ?? raw.size ?? 0,
    pageCount: raw.pageCount ?? raw.pages ?? null,
    chunkCount: raw.chunkCount ?? raw.chunks ?? 0,
    status: normalizeStatus(raw.status),
    category: raw.category || raw.department || raw.tag || 'General',
    description: raw.description || '',
    uploadedAt: raw.uploadedAt || raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.uploadedAt || raw.createdAt || null,
    errorMessage: raw.errorMessage || raw.error || null,
    raw,
  }
}

export function normalizeSource(raw, index = 0) {
  if (!raw || typeof raw !== 'object') return null
  const metadata = raw.metadata && typeof raw.metadata === 'object' ? raw.metadata : {}

  return {
    id: raw.id || `src_${index + 1}`,
    rank: raw.rank ?? index + 1,
    documentId: raw.documentId ?? metadata.documentId ?? metadata.docId ?? null,
    fileName:
      raw.fileName ||
      raw.filename ||
      raw.documentName ||
      raw.source ||
      metadata.fileName ||
      metadata.file_name ||
      metadata.source ||
      'Document Source',
    pageNumber:
      raw.pageNumber ?? raw.page ?? metadata.pageNumber ?? metadata.page_number ?? metadata.page ?? null,
    chunkIndex:
      raw.chunkIndex ?? raw.chunk ?? metadata.chunkIndex ?? metadata.chunk_index ?? null,
    snippet: raw.snippet || raw.content || raw.text || raw.excerpt || '',
    score: raw.score ?? raw.similarityScore ?? raw.similarity ?? metadata.score ?? null,
  }
}

export function normalizeChatResponse(raw, fallbackConversationId) {
  // Support plain String responses from simple Spring Boot endpoints like /api/ai/ask
  if (typeof raw === 'string') {
    return {
      conversationId: fallbackConversationId,
      answer: raw,
      sources: [],
      model: 'llama3.2:3b',
      createdAt: new Date().toISOString(),
    }
  }

  const data = raw && typeof raw === 'object' ? raw : {}
  const rawSources = Array.isArray(data.sources)
    ? data.sources
    : Array.isArray(data.references)
      ? data.references
      : Array.isArray(data.citations)
        ? data.citations
        : []

  return {
    conversationId: data.conversationId || data.sessionId || fallbackConversationId,
    answer: data.answer || data.response || data.message || data.content || '',
    sources: rawSources.map(normalizeSource).filter(Boolean),
    model: data.model || 'llama3.2:3b',
    createdAt: data.createdAt || data.timestamp || new Date().toISOString(),
  }
}

function stripMarkdownPreview(text = '') {
  return String(text)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s*/gm, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalizeConversationSummary(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = raw.conversationId || raw.id
  const messages = Array.isArray(raw.messages)
    ? raw.messages.map((m, idx) => normalizeMessage(m, idx)).filter(Boolean)
    : []

  const rawPreview =
    raw.preview ||
    raw.lastMessage ||
    messages[messages.length - 1]?.content ||
    ''

  return {
    id,
    title: raw.title || raw.firstQuestion || messages.find((m) => m.role === 'user')?.content || 'Untitled conversation',
    preview: stripMarkdownPreview(rawPreview).slice(0, 140),
    messageCount: raw.messageCount ?? messages.length,
    sourceCount:
      raw.sourceCount ??
      messages.reduce((sum, m) => sum + (m.sources ? m.sources.length : 0), 0),
    createdAt: raw.createdAt || raw.startedAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.lastMessageAt || raw.createdAt || new Date().toISOString(),
    messages,
  }
}

export function normalizeMessage(raw, index = 0) {
  if (!raw || typeof raw !== 'object') return null
  const roleRaw = String(raw.role || raw.sender || (raw.question ? 'user' : 'assistant')).toLowerCase()
  const role = roleRaw === 'human' || roleRaw === 'user' ? 'user' : 'assistant'
  const sources = Array.isArray(raw.sources)
    ? raw.sources.map(normalizeSource).filter(Boolean)
    : []

  return {
    id: raw.id || `msg_${index + 1}`,
    role,
    content: raw.content || raw.text || raw.answer || raw.question || '',
    sources,
    mode: raw.mode || 'rag',
    model: raw.model || null,
    createdAt: raw.createdAt || raw.timestamp || new Date().toISOString(),
  }
}

/**
 * Unwraps common Spring Boot list payloads (plain array OR { content: [...] } Page
 * OR { data: [...] } / { documents: [...] } / { conversations: [...] }).
 */
export function unwrapListPayload(payload, preferredKeys = []) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  for (const key of [...preferredKeys, 'content', 'data', 'items']) {
    if (Array.isArray(payload[key])) return payload[key]
  }
  return []
}
