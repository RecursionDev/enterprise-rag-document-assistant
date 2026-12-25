# Frontend ↔ Java Spring Boot API Contract

All endpoint paths, upload rules, and request timeouts live in one place:
`src/config/apiConfig.js`.

During local development, `vite.config.js` proxies `/api` and `/actuator` to
`http://localhost:8080`, so the frontend works immediately with Spring Boot even
before `CorsConfig.java` is added.

## 1. Existing Endpoints on `main`

| Method | Path | Controller | Response |
| --- | --- | --- | --- |
| `GET` | `/actuator/health` | Spring Actuator | `{ "status": "UP" }` |
| `GET` | `/api/ai/ask?question=...` | `AiTestController` | Plain text `String` |
| `POST` | `/api/vector/add` | `VectorController` | Plain text `String` (`text/plain` body) |
| `GET` | `/api/vector/search?query=...` | `VectorController` | `List<Document>` JSON |

## 2. Document Endpoints (Member 3: `DocumentController`)

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/documents/upload` | `multipart/form-data`, param `file` (PDF/TXT, max 20 MB); optional `category`, `description` | `DocumentResponse` |
| `GET` | `/api/documents` | — | `List<DocumentResponse>` (or Spring `Page.content`) |
| `GET` | `/api/documents/{id}` | Path variable `id` | `DocumentResponse` |
| `DELETE` | `/api/documents/{id}` | Path variable `id` | `204 No Content` or `200 OK` |

### `DocumentResponse`
```json
{
  "id": "doc_101",
  "fileName": "Employee_Leave_Policy_2026.pdf",
  "contentType": "application/pdf",
  "fileSize": 1842304,
  "pageCount": 18,
  "chunkCount": 42,
  "status": "INDEXED",
  "category": "HR & People",
  "description": "Annual leave entitlement and carryover rules",
  "uploadedAt": "2026-12-20T10:15:00Z",
  "errorMessage": null
}
```
Supported statuses (case-insensitive, mapped in `src/utils/normalizers.js`):
`PENDING` (`QUEUED`, `UPLOADED`), `PROCESSING` (`EXTRACTING`, `CHUNKING`, `EMBEDDING`, `INDEXING`), `INDEXED` (`READY`, `COMPLETED`, `SUCCESS`), `FAILED` (`ERROR`).

## 3. RAG Chat & History Endpoints (Members 4 & 5: `ChatController`)

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/chat` | `ChatRequest` JSON | `ChatResponse` JSON |
| `GET` | `/api/chat/history` | — | `List<ConversationSummary>` |
| `GET` | `/api/chat/history/{conversationId}` | Path variable `conversationId` | `ConversationDetail` with `messages` |
| `DELETE` | `/api/chat/history/{conversationId}` | Path variable `conversationId` | `204 No Content` or `200 OK` |

### `ChatRequest`
```json
{
  "question": "How many annual leave days can employees carry over?",
  "conversationId": "conv_leave_01",
  "documentIds": ["doc_101"]
}
```
(`conversationId` may be `null` for a new chat; `documentIds` is `[]` when querying all indexed documents.)

### `ChatResponse`
```json
{
  "conversationId": "conv_leave_01",
  "answer": "Employees may carry over up to **8 unused days** [1].",
  "model": "llama3.2:3b",
  "createdAt": "2026-12-22T08:00:00Z",
  "sources": [
    {
      "rank": 1,
      "documentId": "doc_101",
      "fileName": "Employee_Leave_Policy_2026.pdf",
      "pageNumber": 4,
      "chunkIndex": 11,
      "score": 0.94,
      "snippet": "Up to 8 unused days may be carried over into the next fiscal year..."
    }
  ]
}
```

## 4. Error Format (`GlobalExceptionHandler`)

The frontend displays `message`, `error`, `detail`, or validation `errors[]` from Spring Boot error responses:
```json
{
  "timestamp": "2026-12-22T08:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Only PDF and TXT files up to 20 MB are supported."
}
```

## 5. Flexible Field Normalization

`src/utils/normalizers.js` accepts common variations so minor Java DTO naming differences won't break the UI:
- Document name: `fileName` / `filename` / `originalFilename` / `name`
- File size: `fileSize` / `sizeBytes` / `size`
- Source text: `snippet` / `content` / `text` / `excerpt`
- Page: `pageNumber` / `page` (top-level or inside `metadata`)
- Similarity: `score` / `similarityScore` / `similarity`
- List payloads: raw JSON arrays, `{ content: [...] }`, `{ data: [...] }`, `{ documents: [...] }`, `{ conversations: [...] }`
