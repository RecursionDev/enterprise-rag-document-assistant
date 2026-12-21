# Enterprise RAG Document Assistant

An AI-powered document assistant being developed by **RecursionDev**. The project aims to let users upload documents, find relevant information through semantic search, and receive answers grounded in the retrieved content using **Retrieval-Augmented Generation (RAG)**.

> **Development status:** Local infrastructure and the Spring AI chat endpoint have been tested. Document ingestion, grounded RAG answers, citations, and the React chat interface are still being developed.

## Technology stack

| Layer | Technology |
| --- | --- |
| Backend | Java 17, Spring Boot 4.0.11, Spring AI 2.0.4, Maven |
| Frontend | React 19, Vite 8 (initial scaffold) |
| Database | PostgreSQL 18, pgvector, Docker Compose |
| Local AI | Ollama with `llama3.2:3b` and `nomic-embed-text` |
| Embeddings | 768 dimensions |
| API tools | Postman, Swagger/OpenAPI, Spring Boot Actuator |

## Project structure

```text
enterprise-rag-document-assistant/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/recursiondev/rag/
│       └── resources/application.yaml
├── frontend/
├── docker-compose.yml
└── .gitignore
```

## Prerequisites

- JDK 17 and an IDE such as IntelliJ IDEA
- Node.js and npm
- Docker Desktop with Docker Compose
- Ollama installed and running locally
- Optional: pgAdmin and Postman

## Local setup (Windows PowerShell)

### 1. Clone the repository

```powershell
git clone https://github.com/RecursionDev/enterprise-rag-document-assistant.git
cd enterprise-rag-document-assistant
```

### 2. Configure the database password

Create a root-level `.env` file alongside `docker-compose.yml`:

```dotenv
DB_PASSWORD=choose_a_strong_private_password
```

Keep this password private. `.env` must **never** be committed. If you create `.env.example`, use a placeholder, not a real password.

### 3. Start PostgreSQL + pgvector

Start Docker Desktop, then run from the repository root:

```powershell
docker compose up -d
docker ps
```

The Compose file exposes the database at `127.0.0.1:5435`, with database name `enterprise_rag` and user `postgres`.

Initialize the extension once:

```powershell
docker exec -it rag-postgres psql -U postgres -d enterprise_rag
```

Inside the PostgreSQL shell:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';
```

Exit using `\q`.

### 4. Install the Ollama models

Install [Ollama](https://ollama.com/download), then run:

```powershell
ollama pull llama3.2:3b
ollama pull nomic-embed-text
ollama list
```

The Ollama server should be accessible at `http://localhost:11434`.

### 5. Start the Spring Boot backend

Open `backend/pom.xml` as a Maven project in IntelliJ and select **Java 17**.

In **Run → Edit Configurations → RagApplication**, set the environment variable `DB_PASSWORD` to the same password as the root `.env` file. Spring Boot does not automatically read Docker Compose's `.env` file.

If PostgreSQL rejects the `Asia/Calcutta` timezone, add this **VM option**:

```text
-Duser.timezone=Asia/Kolkata
```

Run `com.recursiondev.rag.RagApplication` in IntelliJ. Alternatively, from PowerShell:

```powershell
$env:DB_PASSWORD = "your_private_database_password"
cd backend
.\mvnw.cmd spring-boot:run
```

The backend is configured for `http://localhost:8080`.

### 6. Start the React frontend

In a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend is currently a starter app; full document/chat integration is planned.

## API status

| Method | Endpoint | Current status |
| --- | --- | --- |
| GET | `/api/ai/ask?question=Hello` | Implemented and manually tested with Ollama |
| GET | `/actuator/health` | Configured |
| GET | `/swagger-ui/index.html` | Swagger configured |
| POST | `/api/vector/add` | Planned; not verified on `main` |
| GET | `/api/vector/search?query=...` | Planned; not verified on `main` |
| — | Document upload, citations, RAG chat | In development |

Example request:

```powershell
Invoke-RestMethod "http://localhost:8080/api/ai/ask?question=Hello"
```

**Note:** The current AI endpoint is a basic LLM test. It does not yet retrieve documents, so its answers may be inaccurate.

## Verify the vector store

Spring AI is configured to initialize `public.vector_store` with **768-dimensional** embeddings. Run in the Docker PostgreSQL database:

```sql
SELECT COUNT(*) FROM public.vector_store;

SELECT attname, format_type(atttypid, atttypmod)
FROM pg_attribute
WHERE attrelid = 'public.vector_store'::regclass
  AND attname = 'embedding';
```

The embedding column should be `vector(768)`. A zero row count is normal before documents are ingested.

## Development roadmap

1. **Vector store testing:** Add sample text, generate embeddings, and perform similarity search.
2. **Document ingestion:** Upload PDF/text documents, extract content, split into chunks, and index embeddings.
3. **RAG workflow:** Retrieve relevant document chunks and use them as context for grounded answers.
4. **Structured responses:** Add answer DTOs/records, source citations, and error handling.
5. **Frontend integration:** Build document upload, chat, and citation views in React.
6. **Production readiness:** Add authorization, tenant/workspace isolation, input validation, and testing.

## Team guidelines

Create feature branches, make focused commits, and review changes through pull requests. Do not upload credentials, private documents, or sensitive data to this public repository.

---

Maintained by [RecursionDev](https://github.com/RecursionDev). **Project in active development.**
