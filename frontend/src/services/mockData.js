import { STORAGE_KEYS } from '../config/apiConfig.js'
import { createClientId } from '../utils/validators.js'

const now = Date.now()
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString()
const daysAgo = (d) => new Date(now - d * 86400 * 1000).toISOString()

export const INITIAL_MOCK_DOCUMENTS = [
  {
    id: 'doc_101',
    fileName: 'Employee_Leave_Policy_2026.pdf',
    contentType: 'application/pdf',
    fileSize: 1_842_304,
    pageCount: 18,
    chunkCount: 42,
    status: 'INDEXED',
    category: 'HR & People',
    description: 'Annual leave entitlement, carryover caps, sick leave rules, and parental leave policy.',
    uploadedAt: daysAgo(6),
    updatedAt: daysAgo(6),
    errorMessage: null,
  },
  {
    id: 'doc_102',
    fileName: 'Information_Security_Handbook.pdf',
    contentType: 'application/pdf',
    fileSize: 3_412_992,
    pageCount: 34,
    chunkCount: 79,
    status: 'INDEXED',
    category: 'Security',
    description: 'Password standards, SSO/MFA enforcement, incident escalation SLAs, and data classification.',
    uploadedAt: daysAgo(4),
    updatedAt: daysAgo(4),
    errorMessage: null,
  },
  {
    id: 'doc_103',
    fileName: 'Q4_Cloud_Architecture_Notes.txt',
    contentType: 'text/plain',
    fileSize: 94_208,
    pageCount: 6,
    chunkCount: 15,
    status: 'INDEXED',
    category: 'Engineering',
    description: 'PostgreSQL pgvector HNSW indexing configuration, Ollama embedding model selection, and API latency targets.',
    uploadedAt: daysAgo(2),
    updatedAt: daysAgo(2),
    errorMessage: null,
  },
  {
    id: 'doc_104',
    fileName: 'Vendor_Onboarding_Checklist.pdf',
    contentType: 'application/pdf',
    fileSize: 824_320,
    pageCount: 9,
    chunkCount: 19,
    status: 'INDEXED',
    category: 'Operations',
    description: 'SOC 2 verification, DPA signing steps, procurement approval thresholds, and billing setup.',
    uploadedAt: hoursAgo(18),
    updatedAt: hoursAgo(18),
    errorMessage: null,
  },
  {
    id: 'doc_105',
    fileName: 'FY2026_Travel_Expense_Guidelines.pdf',
    contentType: 'application/pdf',
    fileSize: 1_125_800,
    pageCount: 12,
    chunkCount: 0,
    status: 'PROCESSING',
    category: 'Finance',
    description: 'Updated per-diem allowances and international flight booking rules.',
    uploadedAt: hoursAgo(2),
    updatedAt: hoursAgo(1),
    errorMessage: null,
  },
  {
    id: 'doc_106',
    fileName: 'Legacy_Contract_Scan_Corrupted.pdf',
    contentType: 'application/pdf',
    fileSize: 412_672,
    pageCount: null,
    chunkCount: 0,
    status: 'FAILED',
    category: 'Legal',
    description: 'Scanned archive uploaded without embedded OCR text layer.',
    uploadedAt: daysAgo(1),
    updatedAt: daysAgo(1),
    errorMessage: 'Text extraction returned 0 readable characters. PDF appears to be image-only; please upload an OCR-enabled PDF.',
  },
]

export const INITIAL_MOCK_USERS = [
  {
    id: 'usr_admin_01',
    fullName: 'Jainil Patel',
    email: 'admin@rag.local',
    password: 'Admin@12345',
    role: 'ADMIN',
    status: 'ACTIVE',
    department: 'Platform Administration',
    createdAt: daysAgo(30),
    lastLoginAt: hoursAgo(1),
  },
  {
    id: 'usr_02',
    fullName: 'Nandan Shah',
    email: 'user@rag.local',
    password: 'User@12345',
    role: 'USER',
    status: 'ACTIVE',
    department: 'Engineering',
    createdAt: daysAgo(21),
    lastLoginAt: hoursAgo(4),
  },
  {
    id: 'usr_03',
    fullName: 'Huzaif Malek',
    email: 'huzaif@recursiondev.io',
    password: 'User@12345',
    role: 'USER',
    status: 'ACTIVE',
    department: 'Product & Frontend',
    createdAt: daysAgo(14),
    lastLoginAt: daysAgo(1),
  },
  {
    id: 'usr_04',
    fullName: 'Ritesh Ray',
    email: 'ritesh@recursiondev.io',
    password: 'User@12345',
    role: 'USER',
    status: 'ACTIVE',
    department: 'Security & QA',
    createdAt: daysAgo(10),
    lastLoginAt: daysAgo(2),
  },
  {
    id: 'usr_05',
    fullName: 'Meera Nair',
    email: 'meera.nair@recursiondev.io',
    password: 'User@12345',
    role: 'USER',
    status: 'SUSPENDED',
    department: 'External Audit',
    createdAt: daysAgo(18),
    lastLoginAt: daysAgo(9),
  },
]

export function loadMockUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_USERS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // ignore
  }
  saveMockUsers(INITIAL_MOCK_USERS)
  return INITIAL_MOCK_USERS
}

export function saveMockUsers(users) {
  try {
    localStorage.setItem(STORAGE_KEYS.MOCK_USERS, JSON.stringify(users))
  } catch {
    // ignore
  }
}

export function loadMockResetTokens() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_RESET_TOKENS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return parsed
    }
  } catch {
    // ignore
  }
  return {}
}

export function saveMockResetTokens(map) {
  try {
    localStorage.setItem(STORAGE_KEYS.MOCK_RESET_TOKENS, JSON.stringify(map))
  } catch {
    // ignore
  }
}

const KNOWLEDGE_CHUNKS = [
  {
    keywords: ['leave', 'vacation', 'pto', 'carryover', 'carry', 'holiday', 'annual'],
    documentId: 'doc_101',
    fileName: 'Employee_Leave_Policy_2026.pdf',
    pageNumber: 4,
    chunkIndex: 11,
    score: 0.94,
    snippet:
      'Full-time employees accrue 24 days of paid annual leave per calendar year (2.0 days/month). Up to 8 unused days may be carried over into the next fiscal year and must be used by March 31. Leave requests exceeding 5 consecutive working days require manager approval at least 14 days in advance.',
  },
  {
    keywords: ['sick', 'medical', 'parental', 'maternity', 'paternity', 'leave'],
    documentId: 'doc_101',
    fileName: 'Employee_Leave_Policy_2026.pdf',
    pageNumber: 9,
    chunkIndex: 24,
    score: 0.87,
    snippet:
      'Employees receive 12 paid sick days annually. Absences longer than 3 consecutive days require a medical certificate uploaded to the HR portal. Primary caregivers receive 16 weeks of paid parental leave, and secondary caregivers receive 6 weeks within 12 months of birth or adoption.',
  },
  {
    keywords: ['security', 'password', 'mfa', 'sso', 'incident', 'breach', 'sla', 'phishing', 'classification'],
    documentId: 'doc_102',
    fileName: 'Information_Security_Handbook.pdf',
    pageNumber: 12,
    chunkIndex: 29,
    score: 0.93,
    snippet:
      'All production, cloud, and knowledge-base accounts must use SSO with phishing-resistant MFA (hardware key or authenticator app). Passwords for break-glass accounts must be at least 16 characters and rotated every 90 days. Suspected security incidents must be escalated to #sec-incident and secops@company.example within 15 minutes (P1 SLA).',
  },
  {
    keywords: ['data', 'classification', 'confidential', 'restricted', 'public', 'internal'],
    documentId: 'doc_102',
    fileName: 'Information_Security_Handbook.pdf',
    pageNumber: 7,
    chunkIndex: 16,
    score: 0.85,
    snippet:
      'Enterprise data is categorized into four tiers: Public, Internal, Confidential, and Restricted. Restricted assets (PII, encryption keys, payroll exports) must never be uploaded to unapproved LLM endpoints and require AES-256 encryption at rest with TLS 1.3 in transit.',
  },
  {
    keywords: ['pgvector', 'vector', 'hnsw', 'embedding', 'ollama', 'llama', 'nomic', 'architecture', 'database', 'postgres', 'chunk', 'rag'],
    documentId: 'doc_103',
    fileName: 'Q4_Cloud_Architecture_Notes.txt',
    pageNumber: 2,
    chunkIndex: 5,
    score: 0.96,
    snippet:
      'RAG indexing uses Ollama nomic-embed-text generating 768-dimensional embeddings stored in PostgreSQL public.vector_store with an HNSW index and COSINE_DISTANCE metric. Text generation runs on llama3.2:3b at temperature 0.2 to keep answers strictly grounded in retrieved chunks.',
  },
  {
    keywords: ['chunk', 'upload', 'pdf', 'max', 'size', 'latency', 'spring', 'backend', 'api'],
    documentId: 'doc_103',
    fileName: 'Q4_Cloud_Architecture_Notes.txt',
    pageNumber: 4,
    chunkIndex: 10,
    score: 0.88,
    snippet:
      'Spring Boot multipart uploads are capped at 20 MB per file. Target p95 retrieval latency for topK=4 similarity queries is under 180 ms on the local pgvector container. Chunks preserve source metadata (fileName, pageNumber, chunkIndex) for UI citation linking.',
  },
  {
    keywords: ['vendor', 'onboarding', 'soc', 'soc2', 'procurement', 'dpa', 'billing', 'approval', 'contract'],
    documentId: 'doc_104',
    fileName: 'Vendor_Onboarding_Checklist.pdf',
    pageNumber: 3,
    chunkIndex: 7,
    score: 0.91,
    snippet:
      'Before any SaaS vendor receives company data, procurement requires: (1) a current SOC 2 Type II report or ISO 27001 certificate, (2) a signed Data Processing Agreement (DPA), and (3) Security Architecture sign-off. Annual contracts above $25,000 require VP Finance approval.',
  },
]

export const INITIAL_MOCK_CONVERSATIONS = [
  {
    id: 'conv_leave_01',
    title: 'Annual leave carryover and approval rules',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    messages: [
      {
        id: 'm_101',
        role: 'user',
        content: 'How many annual leave days can employees carry over, and what approval is needed for a long trip?',
        sources: [],
        mode: 'rag',
        createdAt: daysAgo(3),
      },
      {
        id: 'm_102',
        role: 'assistant',
        content:
          'According to the **Employee Leave Policy 2026**, full-time employees accrue **24 paid annual leave days per year** (2.0 days/month) [1].\n\n- **Carryover limit:** Up to **8 unused days** may roll over into the next fiscal year, and they must be used by **March 31** [1].\n- **Extended leave approval:** Any request exceeding **5 consecutive working days** requires manager approval submitted at least **14 days in advance** [1].\n- **Related medical policy:** If an employee needs more than 3 consecutive sick days during or outside planned leave, a medical certificate is required [2].',
        sources: [
          {
            id: 'src_1',
            rank: 1,
            documentId: 'doc_101',
            fileName: 'Employee_Leave_Policy_2026.pdf',
            pageNumber: 4,
            chunkIndex: 11,
            score: 0.94,
            snippet: KNOWLEDGE_CHUNKS[0].snippet,
          },
          {
            id: 'src_2',
            rank: 2,
            documentId: 'doc_101',
            fileName: 'Employee_Leave_Policy_2026.pdf',
            pageNumber: 9,
            chunkIndex: 24,
            score: 0.87,
            snippet: KNOWLEDGE_CHUNKS[1].snippet,
          },
        ],
        mode: 'rag',
        model: 'llama3.2:3b',
        createdAt: daysAgo(3),
      },
    ],
  },
  {
    id: 'conv_rag_02',
    title: 'pgvector dimensions and embedding model',
    createdAt: hoursAgo(20),
    updatedAt: hoursAgo(20),
    messages: [
      {
        id: 'm_201',
        role: 'user',
        content: 'What vector dimensions and Ollama models does the RAG backend use?',
        sources: [],
        mode: 'rag',
        createdAt: hoursAgo(20),
      },
      {
        id: 'm_202',
        role: 'assistant',
        content:
          'The backend uses the following Spring AI + pgvector configuration [1]:\n\n- **Embedding model:** `nomic-embed-text` via Ollama, producing **768-dimensional** vectors [1].\n- **Vector index:** PostgreSQL `public.vector_store` configured with **HNSW** indexing and `COSINE_DISTANCE` similarity [1].\n- **Chat model:** `llama3.2:3b` running at **temperature 0.2** to prioritize grounded, deterministic answers [1].\n- **Upload limit & metadata:** Multipart uploads allow up to **20 MB**, storing `fileName`, `pageNumber`, and `chunkIndex` on every chunk [2].',
        sources: [
          {
            id: 'src_3',
            rank: 1,
            documentId: 'doc_103',
            fileName: 'Q4_Cloud_Architecture_Notes.txt',
            pageNumber: 2,
            chunkIndex: 5,
            score: 0.96,
            snippet: KNOWLEDGE_CHUNKS[4].snippet,
          },
          {
            id: 'src_4',
            rank: 2,
            documentId: 'doc_103',
            fileName: 'Q4_Cloud_Architecture_Notes.txt',
            pageNumber: 4,
            chunkIndex: 10,
            score: 0.88,
            snippet: KNOWLEDGE_CHUNKS[5].snippet,
          },
        ],
        mode: 'rag',
        model: 'llama3.2:3b',
        createdAt: hoursAgo(20),
      },
    ],
  },
  {
    id: 'conv_sec_03',
    title: 'Security incident SLA and vendor checks',
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(5),
    messages: [
      {
        id: 'm_301',
        role: 'user',
        content: 'What is our P1 incident escalation SLA and what do we need from a new SaaS vendor?',
        sources: [],
        mode: 'rag',
        createdAt: hoursAgo(5),
      },
      {
        id: 'm_302',
        role: 'assistant',
        content:
          'Here is a summary from the **Information Security Handbook** and **Vendor Onboarding Checklist**:\n\n- **P1 incident SLA:** Suspected security incidents must be escalated to `#sec-incident` and `secops@company.example` within **15 minutes** [1].\n- **Vendor security requirements:** Collect a current **SOC 2 Type II** report (or ISO 27001 certificate), a signed **Data Processing Agreement (DPA)**, and Security Architecture approval before sharing company data [2].\n- **Procurement threshold:** Contracts above **$25,000/year** require VP Finance sign-off [2].',
        sources: [
          {
            id: 'src_5',
            rank: 1,
            documentId: 'doc_102',
            fileName: 'Information_Security_Handbook.pdf',
            pageNumber: 12,
            chunkIndex: 29,
            score: 0.93,
            snippet: KNOWLEDGE_CHUNKS[2].snippet,
          },
          {
            id: 'src_6',
            rank: 2,
            documentId: 'doc_104',
            fileName: 'Vendor_Onboarding_Checklist.pdf',
            pageNumber: 3,
            chunkIndex: 7,
            score: 0.91,
            snippet: KNOWLEDGE_CHUNKS[6].snippet,
          },
        ],
        mode: 'rag',
        model: 'llama3.2:3b',
        createdAt: hoursAgo(5),
      },
    ],
  },
]

export const STARTER_PROMPTS = [
  'How many annual leave days can employees carry over to next year?',
  'What vector dimensions and Ollama models does our RAG backend use?',
  'What is the P1 security incident escalation SLA?',
  'What approvals are required before onboarding a new SaaS vendor?',
]

export function loadMockDocuments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_DOCUMENTS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore
  }
  return INITIAL_MOCK_DOCUMENTS
}

export function saveMockDocuments(docs) {
  try {
    localStorage.setItem(STORAGE_KEYS.MOCK_DOCUMENTS, JSON.stringify(docs))
  } catch {
    // ignore
  }
}

export function loadMockConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_CONVERSATIONS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore
  }
  return INITIAL_MOCK_CONVERSATIONS
}

export function saveMockConversations(convs) {
  try {
    localStorage.setItem(STORAGE_KEYS.MOCK_CONVERSATIONS, JSON.stringify(convs))
  } catch {
    // ignore
  }
}

export function generateMockRagAnswer(question, documentIds = [], availableDocs = []) {
  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2)

  const scopedChunks =
    documentIds && documentIds.length > 0
      ? KNOWLEDGE_CHUNKS.filter((c) => documentIds.includes(c.documentId))
      : KNOWLEDGE_CHUNKS

  const ranked = scopedChunks
    .map((chunk) => {
      const keywordHits = chunk.keywords.reduce(
        (acc, kw) => (tokens.some((t) => kw.includes(t) || t.includes(kw)) ? acc + 2 : acc),
        0,
      )
      const snippetHits = tokens.reduce(
        (acc, t) => (chunk.snippet.toLowerCase().includes(t) ? acc + 1 : acc),
        0,
      )
      return { chunk, hits: keywordHits + snippetHits }
    })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3)

  // If user selected a newly uploaded mock document with no predefined chunks
  if (ranked.length === 0 && documentIds.length > 0) {
    const customDoc = availableDocs.find((d) => documentIds.includes(d.id))
    if (customDoc) {
      return {
        answer: `In **Preview Mode**, your uploaded file **${customDoc.fileName}** is queued as indexed metadata (${customDoc.chunkCount || 12} simulated chunks). Connect the live Spring Boot backend to run real PDF/TXT extraction, \`nomic-embed-text\` embeddings, and semantic retrieval against this document [1].`,
        sources: [
          {
            id: createClientId('src'),
            rank: 1,
            documentId: customDoc.id,
            fileName: customDoc.fileName,
            pageNumber: 1,
            chunkIndex: 1,
            score: 0.78,
            snippet:
              customDoc.description ||
              `Preview metadata excerpt for ${customDoc.fileName}. Switch to Live Java Backend mode to query actual pgvector embeddings.`,
          },
        ],
      }
    }
  }

  if (ranked.length === 0) {
    const fallback = (scopedChunks[0] || KNOWLEDGE_CHUNKS[0])
    return {
      answer: `I couldn't find an exact match for that specific question in the current preview corpus. Here is the closest related excerpt I retrieved from **${fallback.fileName}** [1]:\n\n> ${fallback.snippet}\n\nTry asking about **leave carryover**, **security incident SLAs**, **pgvector architecture**, or **vendor onboarding** — or switch to **Live Java Backend** mode to query your real Spring Boot API.`,
      sources: [
        {
          id: createClientId('src'),
          rank: 1,
          documentId: fallback.documentId,
          fileName: fallback.fileName,
          pageNumber: fallback.pageNumber,
          chunkIndex: fallback.chunkIndex,
          score: 0.62,
          snippet: fallback.snippet,
        },
      ],
    }
  }

  const sources = ranked.map((item, idx) => ({
    id: createClientId('src'),
    rank: idx + 1,
    documentId: item.chunk.documentId,
    fileName: item.chunk.fileName,
    pageNumber: item.chunk.pageNumber,
    chunkIndex: item.chunk.chunkIndex,
    score: Math.max(0.71, Math.min(0.97, item.chunk.score - idx * 0.04)),
    snippet: item.chunk.snippet,
  }))

  const lines = [
    `Based on the indexed enterprise documents, here is what I found for your question:`,
    '',
    ...sources.map(
      (src) => `- **${src.fileName}** (p. ${src.pageNumber}) [${src.rank}]: ${src.snippet}`,
    ),
    '',
    `*Note: This response is generated in local **Mock Preview Mode** so you can test the UI and citation panel before ` +
      '`ChatController` is connected.*',
  ]

  return { answer: lines.join('\n'), sources }
}
