# Enterprise RAG Document Assistant

An AI-powered document assistant developed by **RecursionDev** using **Spring Boot, Spring AI, PostgreSQL/pgvector, and Ollama**. It implements PDF/TXT ingestion, vector retrieval, document-grounded chat, conversation history, and document analytics.

> **Status — 1 January 2027:** The backend API implementations described below exist on `main`, but they have **not been verified end-to-end** as part of this documentation update. The frontend `App.jsx` on `main` remains the Vite starter screen, although frontend API service modules exist. This is an active development project, not a production-ready enterprise deployment.

## Technology stack

| Layer | Technology |
| --- | --- |
| Backend | Java 17, Spring Boot 4.0.11, Spring AI 2.0.4, Maven |
| Frontend | React 19, Vite 8 |
| Database | PostgreSQL 18, pgvector, Docker Compose |
| Local LLM | Ollama `llama3.2:3b` |
| Embedding model | Ollama `nomic-embed-text` (768 dimensions) |
| Developer tools | IntelliJ IDEA, Springdoc OpenAPI, Actuator, Postman |

## How it works

```text
PDF/TXT upload -> file validation -> text/page extraction
   -> token chunking + metadata -> embeddings -> PostgreSQL pgvector

Question -> vector similarity search -> supporting passages
   -> Ollama chat -> answer + source excerpts -> saved chat history
```

Source excerpts are retrieved from documents, but citations are not independently verified. Always check critical answers against original documents.

## Repository structure

```text
enterprise-rag-document-assistant/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recursiondev/rag/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/{request,response}/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   ├── service/{ai,document}/
│       │   └── util/
│       └── resources/{application.yaml,prompts/}
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── config/apiConfig.js
│       └── services/{api.js,chatService.js,documentService.js}
└── docker-compose.yml
```

## Setup — Windows PowerShell

### Prerequisites

JDK 17, Maven/Maven Wrapper, Docker Desktop, Node.js/npm, and [Ollama](https://ollama.com/download).

### 1. Clone the project

```powershell
git clone https://github.com/RecursionDev/enterprise-rag-document-assistant.git
cd enterprise-rag-document-assistant
```

### 2. Configure PostgreSQL password

Create a `.env` file at the repository root:

```dotenv
DB_PASSWORD=replace_with_a_private_password
```

**Known configuration issue:** The current checked-in `docker-compose.yml` has an empty `POSTGRES_PASSWORD:` value, while the backend expects `${DB_PASSWORD}`. A root `.env` file alone does **not** connect these settings. Before creating a new container, update the Compose environment line to:

```yaml
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
```

Pass the same password to the Spring Boot process. Do not commit `.env` or actual credentials. Changing the Compose variable does not update an already-initialized PostgreSQL user's password.

### 3. Start PostgreSQL + pgvector

```powershell
docker compose up -d
docker ps
docker exec -it rag-postgres psql -U postgres -d enterprise_rag
```

In `psql`, execute:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';
```

Exit with `\q`. The currently configured host is `127.0.0.1:5435`; database `enterprise_rag`; user `postgres`.

### 4. Download Ollama models

```powershell
ollama pull llama3.2:3b
ollama pull nomic-embed-text
ollama list
```

Ollama runs at `http://localhost:11434` by default.

### 5. Run the backend

Set `DB_PASSWORD` in the IntelliJ run configuration, or use PowerShell:

```powershell
$env:DB_PASSWORD = "your_private_database_password"
cd backend
.\mvnw.cmd spring-boot:run
```

Use `mvn spring-boot:run` if `mvnw.cmd` is not present. Backend URL: `http://localhost:8080`.

Current `application.yaml` includes 20 MB upload limit, pgvector dimensions 768, HNSW/cosine distance, chunk size **700**, retrieval top K **5**, similarity threshold **0.0**.

### 6. Run the frontend

From the repository root in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

**Frontend state:** API helpers are present, but `frontend/src/App.jsx` on `main` is still the starter page. A connected UI and the required Vite proxy or CORS settings are separate integration tasks.

## API reference

These routes exist in backend controller source. Their successful runtime behavior has not been verified by this README update.

### Documents

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/documents/upload` | Upload PDF/TXT with multipart field `file` |
| GET | `/api/documents` | List all document metadata |
| GET | `/api/documents/page?page=0&size=10` | Paginated list (optional `sortBy`, `direction`) |
| GET | `/api/documents/filter?status=COMPLETED` | Filter by processing status |
| GET | `/api/documents/search?query=policy` | Search document filenames |
| GET | `/api/documents/advanced-search?name=policy&from=2026-12-01&to=2026-12-31` | Name, status and upload date filtering |
| GET | `/api/documents/recent?limit=5` | Recently uploaded document metadata |
| GET | `/api/documents/matching-filename?name=policy.pdf` | Case-insensitive exact filename matches, not content deduplication |
| GET | `/api/documents/stats` | Counts by processing status |
| GET | `/api/documents/storage-stats` | Recorded upload bytes, not physical disk/vector usage |
| GET | `/api/documents/file-type-stats` | Upload totals by content type |
| GET | `/api/documents/{id}` | Get one document's metadata |
| DELETE | `/api/documents/{id}` | Delete document metadata and associated vector chunks |

### RAG chat and conversations

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/chat/ask` | Ask question; optional `conversationId` |
| GET | `/api/conversations` | Paginated conversation list |
| GET | `/api/conversations/search?keyword=project` | Search conversation titles |
| GET | `/api/conversations/search-messages?keyword=policy` | Global saved message search |
| GET | `/api/conversations/{conversationId}/search?keyword=policy` | Search within a conversation |
| GET | `/api/conversations/{conversationId}/messages` | Conversation messages |
| GET | `/api/conversations/{conversationId}/activity` | Message count and last activity |
| GET | `/api/conversations/stats` | Conversation statistics |
| PATCH | `/api/conversations/{conversationId}` | Rename with JSON `{"title":"New title"}` |
| DELETE | `/api/conversations/{conversationId}` | Delete conversation and associated chats |
| GET | `/api/conversations/history` | Global chat history |
| GET | `/api/conversations/history/{id}` | One saved chat entry |
| DELETE | `/api/conversations/history/{id}` | Delete a saved chat entry |

Other development endpoints include `GET /api/ai/ask`, `POST /api/vector/add`, `GET /api/vector/search`, `GET /actuator/health` and the Springdoc UI at `/swagger-ui/index.html` when available.

### Example requests

PDF upload (run from the file's directory):

```powershell
curl.exe -X POST "http://localhost:8080/api/documents/upload" -F "file=@sample.pdf"
```

Document-grounded chat:

```powershell
$body = @{ question = "Summarize the uploaded policy" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8080/api/chat/ask" -Method Post -ContentType "application/json" -Body $body
```

To continue the conversation, pass the UUID returned by the API as `conversationId`.

## Current limitations and roadmap

- Finish wiring the React UI to document upload, chat, source display, and conversation APIs.
- Perform compilation, Postman/integration tests, and improve partial indexing failure recovery.
- Add **authentication, document ownership, and per-user/tenant authorization** before handling private enterprise files.
- Verify source citation correctness and answer grounding against documents.
- Replace development-only database initialization with migrations and secure production configuration.

The backend adds `X-Request-ID` response headers for request tracing. Do not log sensitive text or credentials.

## Team workflow

Prefer feature branches, focused commits, and reviewed pull requests. Never commit secrets, `.env`, database volumes, or sensitive sample documents.

---

Maintained by [RecursionDev](https://github.com/RecursionDev) · Active development.
