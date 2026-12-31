import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  FileText,
  Layers, ChevronDown, ArrowUpRight, ListChecks, Files, TextSearch, Upload,
  RefreshCw,
  ArrowUp,
  Bot,
  X,
} from 'lucide-react'
import RichMessageContent from '../common/RichMessageContent.jsx'
import SourcesPanel from './SourcesPanel.jsx'
import { formatRelativeTime } from '../../utils/validators.js'

const tasks = [
  [ListChecks, 'Summarize', 'Outline the main points', 'Summarize the main points in the retrieved passages and cite the evidence for each.'],
  [TextSearch, 'Find key facts', 'Extract dates and figures', 'List important dates, numbers and names from the retrieved passages. Cite each source.'],
  [Files, 'Compare', 'Find similarities and differences', 'Compare the main claims in the retrieved passages. Identify where they agree or differ and cite both sources.'],
]

export default function ChatView({
  docsLoading,
  docsError,
  onUpload,
  messages,
  sending,
  error,
  documents,
  selectedDocIds,
  onChangeSelectedDocIds,
  sourcesPanelOpen,
  onSetSourcesPanelOpen,
  activeSources,
  highlightedSourceId,
  onInspectMessageSources,
  onCitationClick,
  onSendMessage,
  onRetryLast,
  onOpenDocumentById,
}) {
  const [input, setInput] = useState('')
  const [scopePickerOpen, setScopePickerOpen] = useState(false)
  const [copiedId, setCopiedId] = useState(null)

  const bottomRef = useRef(null)
  const textareaRef = useRef(null)
  const popoverRef = useRef(null)

  const indexedDocs = (documents || []).filter((d) => d.status === 'INDEXED')

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' })
  }, [messages.length, sending, error])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setScopePickerOpen(false)
      }
    }
    if (scopePickerOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [scopePickerOpen])

  const resizeTextarea = (el) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`
  }

  const handleSubmit = async (questionText) => {
    const trimmed = (questionText ?? input).trim()
    if (!trimmed || sending) return
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
    await onSendMessage(trimmed)
  }

  const toggleDocScope = (docId) => {
    if (selectedDocIds.includes(docId)) {
      onChangeSelectedDocIds(selectedDocIds.filter((id) => id !== docId))
    } else {
      onChangeSelectedDocIds([...selectedDocIds, docId])
    }
  }

  const handleCopy = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg.content)
      setCopiedId(msg.id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      // ignore
    }
  }

  const selectedDocObjects = selectedDocIds
    .map((id) => indexedDocs.find((d) => String(d.id) === String(id)))
    .filter(Boolean)

  const welcome = !messages.length && !sending
  const ready = indexedDocs.length > 0
  return (
    <div className={welcome ? 'chat-layout landing' : 'chat-layout'}>
      <div className="chat-main">
        <div className="chat-scroll">
          {messages.length === 0 && !sending ? (
            <div className="chat-welcome">
              
              <h2>Document Assistant</h2>
              <p>{docsLoading ? 'Checking your library…' : docsError ? 'Library unavailable. Open Documents to retry the connection.' :
                ready ? 'Get answers with citations from your PDF and text files.' :
                'Upload a PDF or text file to start asking questions.'}</p>
            </div>
          ) : (
            <div className="chat-inner">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="msg-row user">
                      <div className="msg-bubble-user">{msg.content}</div>
                    </div>
                  )
                }

                const msgSources = msg.sources || []

                return (
                  <div key={msg.id} className="msg-row assistant">
                    <div className="msg-avatar" aria-hidden="true">
                      <Bot size={15} />
                    </div>
                    <article className="msg-assistant-body">
                      <div className="msg-assistant-header">
                        <div className="msg-sender-label">
                          <span>RAG Assistant</span>
                          {msg.model && (
                            <span className="badge badge-neutral mono" style={{ fontSize: 10.5 }}>
                              {msg.model}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {formatRelativeTime(msg.createdAt)}
                        </span>
                      </div>

                      <RichMessageContent
                        content={msg.content}
                        sources={msgSources}
                        onCitationClick={(source) => onCitationClick(msg.id, source)}
                      />

                      <div className="msg-footer">
                        <div className="msg-source-pills">
                          {msgSources.length > 0 ? (
                            msgSources.map((src) => (
                              <button
                                key={src.id}
                                type="button"
                                className={`source-pill-btn${
                                  highlightedSourceId === src.id ? ' active' : ''
                                }`}
                                onClick={() => onCitationClick(msg.id, src)}
                                title={`${src.fileName}${src.pageNumber ? ` (p. ${src.pageNumber})` : ''}`}
                              >
                                <span className="source-pill-num">[{src.rank}]</span>
                                <span className="truncate">{src.fileName}</span>
                              </button>
                            ))
                          ) : (
                            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                              No citations returned
                            </span>
                          )}
                        </div>

                        <div className="msg-actions">
                          {msgSources.length > 0 && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => onInspectMessageSources(msg)}
                            >
                              <BookOpen size={13} />
                              <span>{msgSources.length} sources</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon-sm"
                            title="Copy answer"
                            aria-label="Copy answer"
                            onClick={() => handleCopy(msg)}
                          >
                            {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                )
              })}

              {sending && (
                <div className="msg-row assistant">
                  <div className="msg-avatar" aria-hidden="true">
                    <Bot size={15} />
                  </div>
                  <div className="msg-assistant-body">
                    <div className="msg-sender-label" style={{ marginBottom: 4 }}>
                      <span>
                        Searching your documents…
                      </span>
                    </div>
                    <div className="typing-indicator" aria-label="Generating answer">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="alert alert-danger">
                  <AlertCircle size={16} />
                  <div style={{ flex: 1 }}>
                    <strong>Unable to get response:</strong> {error}
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={onRetryLast}
                      >
                        <RefreshCw size={13} />
                        <span>Retry</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Sticky Composer */}
        <div className="composer-wrapper">
          {welcome && !ready ? (
            <div className="library-start">
              {!docsLoading && <button type="button" className="btn btn-primary" onClick={onUpload}><Upload size={17}/> Upload a document</button>}
            </div>
          ) : <form
            className="composer-box"
            onSubmit={(e) => {
              e.preventDefault()
              handleSubmit()
            }}
          >
            {selectedDocObjects.length > 0 && (
              <div className="composer-controls-top">
                {selectedDocObjects.map((doc) => (
                  <span key={doc.id} className="scope-chip">
                    <FileText size={11} />
                    <span className="truncate" style={{ maxWidth: 160 }}>
                      {doc.fileName}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${doc.fileName} filter`}
                      onClick={() => toggleDocScope(doc.id)}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <textarea
              ref={textareaRef}
              id="chat-question-input"
              className="composer-textarea"
              rows={1}
              aria-label="Question" placeholder="Ask a question about your documents…"
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                resizeTextarea(e.target)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  handleSubmit()
                }
              }}
              disabled={sending}
            />

            <div className="composer-bottom">
              <div className="composer-tools">
                  <div className="scope-picker-wrap" ref={popoverRef}>
                    <button
                      type="button"
                      className={`endpoint-toggle-btn${
                        selectedDocIds.length > 0 ? ' active' : ''
                      }`}
                      onClick={() => setScopePickerOpen((v) => !v)}
                    >
                      <Layers size={15} />
                      <span>
                        {selectedDocIds.length === 0
                          ? `All documents (${indexedDocs.length})`
                          : `${selectedDocIds.length} doc${selectedDocIds.length > 1 ? 's' : ''} selected`}
                      </span>
                      <ChevronDown size={13}/>
                    </button>

                    {scopePickerOpen && (
                      <div className="scope-popover" role="menu">
                        <div className="scope-popover-header">
                          <span>Filter document context</span>
                          {selectedDocIds.length > 0 && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ height: 22, padding: '0 6px', fontSize: 11.5 }}
                              onClick={() => onChangeSelectedDocIds([])}
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {indexedDocs.length === 0 ? (
                          <p
                            style={{
                              fontSize: 12,
                              color: 'var(--text-muted)',
                              padding: '8px',
                            }}
                          >
                            No indexed documents available.
                          </p>
                        ) : (
                          indexedDocs.map((doc) => {
                            const checked = selectedDocIds.includes(doc.id)
                            return (
                              <button
                                key={doc.id}
                                type="button"
                                className="scope-option"
                                onClick={() => toggleDocScope(doc.id)}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  readOnly
                                  style={{ accentColor: 'var(--accent)' }}
                                />
                                <span className="truncate" style={{ flex: 1 }}>
                                  {doc.fileName}
                                </span>
                              </button>
                            )
                          })
                        )}
                      </div>
                    )}
                  </div>
              </div>

              <div className="composer-send-group">
                <span className="composer-hint">Enter to send</span>
                <button
                  id="chat-send-btn"
                  type="submit"
                  className="send-btn"
                  disabled={!input.trim() || sending}
                  aria-label="Send message"
                >
                  <ArrowUp size={20} />
                </button>
              </div>
            </div>
          </form>}
          {welcome && ready && <div className="task-cards grid gap-3">
            {tasks.map(([Icon, title, detail, prompt]) => (
              <button type="button" key={title} onClick={()=>{
                setInput(prompt)
                requestAnimationFrame(()=>{
                  const el=textareaRef.current
                  if(el){ resizeTextarea(el); el.focus() }
                })
              }}>
                <span className="task-icon"><Icon size={17}/></span>
                <ArrowUpRight className="task-arrow" size={16}/>
                <strong>{title}</strong>
                <span>{detail}</span>
              </button>
            ))}
          </div>}
        </div>
      </div>

      <SourcesPanel
        open={sourcesPanelOpen}
        sources={activeSources}
        highlightedSourceId={highlightedSourceId}
        onSelectSource={(src) => {
          // Keeps highlight synced cleanly
          if (src?.id) onCitationClick(null, src)
        }}
        onOpenDocumentById={onOpenDocumentById}
        onClose={() => onSetSourcesPanelOpen(false)}
      />
    </div>
  )
}
