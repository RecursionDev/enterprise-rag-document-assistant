import {
  getSavedView,
  getSavedTheme,
  saveTheme,
  updateSession,
} from './utils/sessionManager.js'
import Policy from './policies/Policy.jsx'
import { useCallback, useEffect, useState } from 'react'
import { BookOpen, Plus, Upload } from 'lucide-react'
import Header from './components/layout/Header.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import ChatView from './components/chat/ChatView.jsx'
import ChatHistoryView from './components/chat/ChatHistoryView.jsx'
import DocumentListView from './components/documents/DocumentListView.jsx'
import DocumentUploadView from './components/documents/DocumentUploadView.jsx'
import DocumentDetailDrawer from './components/documents/DocumentDetailDrawer.jsx'
import ConfirmModal from './components/common/ConfirmModal.jsx'
import ToastContainer from './components/common/ToastContainer.jsx'
import {
  STORAGE_KEYS,
} from './config/apiConfig.js'
import {
  deleteDocument,
  getDocumentById,
  listDocuments,
  uploadDocument,
} from './services/documentService.js'
import {
  deleteConversation,
  getConversation,
  listConversations,
  sendChatMessage,
} from './services/chatService.js'
import { checkBackendHealth } from './services/systemService.js'
import { createClientId } from './utils/validators.js'

const VIEW_META = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How your information is processed and stored',
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Conditions for using this application',
  },
  chat: {
    title: 'RAG Chat',
    subtitle: '',
  },
  documents: {
    title: 'Documents',
    subtitle: 'Browse your files and check indexing progress',
  },
  upload: {
    title: 'Upload Documents',
    subtitle: 'Add PDF or plain-text files (up to 20 MB) to the knowledge base',
  },
  history: {
    title: 'Chat History',
    subtitle: 'Find and reopen a conversation',
  },
}

function getInitialTheme() {
  const cookieTheme = getSavedTheme()
  if (cookieTheme) return cookieTheme

  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore
  }
  return 'light'
}

export default function App() {
  const [activeView, setActiveView] = useState(getSavedView)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [theme, setTheme] = useState(getInitialTheme)

  // Backend health state
  const [backendHealth, setBackendHealth] = useState({
    status: 'unknown', // 'unknown' | 'up' | 'down'
    latencyMs: null,
    checking: false,
  })

  // Documents state
  const [documents, setDocuments] = useState([])
  const [docsLoading, setDocsLoading] = useState(false)
  const [docsError, setDocsError] = useState(null)
  const [inspectedDocFromChat, setInspectedDocFromChat] = useState(null)
  const [pendingDrawerDelete, setPendingDrawerDelete] = useState(null)
  const [drawerDeleting, setDrawerDeleting] = useState(false)

  // Chat & History state
  const [conversations, setConversations] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState(null)

  const [activeConversationId, setActiveConversationId] = useState(null)
  const [messages, setMessages] = useState([])
  const [sendingChat, setSendingChat] = useState(false)
  const [chatError, setChatError] = useState(null)
  const [lastAttempt, setLastAttempt] = useState(null)
  const [selectedDocIds, setSelectedDocIds] = useState([])

  // Sources / Citations panel state
  const [sourcesPanelOpen, setSourcesPanelOpen] = useState(false)
  const [chatKey, setChatKey] = useState(0)
  const [activeSources, setActiveSources] = useState([])
  const [highlightedSourceId, setHighlightedSourceId] = useState(null)

  // Toasts
  const [toasts, setToasts] = useState([])

  const notify = useCallback((message, type = 'info') => {
    const id = createClientId('toast')
    setToasts((prev) => [...prev.slice(-3), { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme)
      saveTheme(theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    updateSession({ activeView })
  }, [activeView])

  useEffect(() => {
    const trackActivity = () => updateSession()

    window.addEventListener('pointerdown', trackActivity)
    window.addEventListener('keydown', trackActivity)

    return () => {
      window.removeEventListener('pointerdown', trackActivity)
      window.removeEventListener('keydown', trackActivity)
    }
  }, [])

  const refreshDocuments = useCallback(
    async () => {
      setDocsLoading(true)
      setDocsError(null)
      try {
        const list = await listDocuments()
        setDocuments(list)
      } catch (err) {
        setDocsError(err?.message || 'Could not load documents.')
      } finally {
        setDocsLoading(false)
      }
    },
    [],
  )

  const refreshConversations = useCallback(
    async () => {
      setHistoryLoading(true)
      setHistoryError(null)
      try {
        const list = await listConversations()
        setConversations(list)
      } catch (err) {
        setHistoryError(err?.message || 'Could not load chat history.')
      } finally {
        setHistoryLoading(false)
      }
    },
    [],
  )

  // Load documents, history and service status.
  useEffect(() => {
    let cancelled = false

    Promise.resolve().then(() => {
      if (cancelled) return
      setDocsLoading(true)
      setDocsError(null)
      setHistoryLoading(true)
      setHistoryError(null)
        setBackendHealth((prev) => ({ ...prev, checking: true }))
    })

    listDocuments()
      .then((list) => {
        if (!cancelled) setDocuments(list)
      })
      .catch((err) => {
        if (!cancelled) setDocsError(err?.message || 'Could not load documents.')
      })
      .finally(() => {
        if (!cancelled) setDocsLoading(false)
      })

    listConversations()
      .then((list) => {
        if (!cancelled) setConversations(list)
      })
      .catch((err) => {
        if (!cancelled) setHistoryError(err?.message || 'Could not load chat history.')
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false)
      })

    let pending = false
    async function refreshServiceStatus() {
      if (pending || cancelled) return
      pending = true
      try {
        const result = await checkBackendHealth()
        if (!cancelled) setBackendHealth({
          status: result.ok ? 'up' : 'down',
          latencyMs: result.latencyMs,
          checking: false,
        })
      } catch {
        if (!cancelled) setBackendHealth({ status: 'down', latencyMs: null, checking: false })
      } finally {
        pending = false
      }
    }
    void refreshServiceStatus()
    const timer = window.setInterval(refreshServiceStatus, 30000)
    window.addEventListener('focus', refreshServiceStatus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshServiceStatus)
      cancelled = true
    }
  }, [])

  const handleNewChat = () => {
    setChatKey(key => key + 1)
    setSelectedDocIds([])
    setSourcesPanelOpen(false)
    setLastAttempt(null)
    setActiveConversationId(null)
    setMessages([])
    setActiveSources([])
    setHighlightedSourceId(null)
    setChatError(null)
    setActiveView('chat')
  }

  const handleSelectConversation = async (conversationId) => {
    setActiveView('chat')
    setChatError(null)
    try {
      const detail = await getConversation(conversationId)
      if (!detail) return
      setSelectedDocIds([])
      setChatKey(key => key + 1)
      setSourcesPanelOpen(false)
      setActiveConversationId(detail.id)
      const msgs = detail.messages || []
      setMessages(msgs)
      const lastWithSources = [...msgs]
        .reverse()
        .find((m) => m.role === 'assistant' && m.sources?.length > 0)
      setActiveSources(lastWithSources?.sources || [])
      setHighlightedSourceId(null)
      if (lastWithSources?.sources?.length > 0 && window.innerWidth > 1120) {
        setSourcesPanelOpen(true)
      }
    } catch (err) {
      notify(err?.message || 'Unable to load conversation.', 'danger')
    }
  }

  const handleSendMessage = async (question) => {
    setChatError(null)
    setLastAttempt({ question })

    const optimisticUserMsg = {
      id: createClientId('msg_u'),
      role: 'user',
      content: question,
      sources: [],
      mode: 'rag',
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, optimisticUserMsg])
    setSendingChat(true)

    try {
      const res = await sendChatMessage(
        {
          question,
          conversationId: activeConversationId,
          documentIds: selectedDocIds,
        },
      )

      setActiveConversationId(res.conversationId)

      const assistantMsg = {
        id: createClientId('msg_a'),
        role: 'assistant',
        content: res.answer,
        sources: res.sources || [],
        mode: 'rag',
        model: res.model || null,
        createdAt: res.createdAt || new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMsg])
      if (assistantMsg.sources.length > 0) {
        setActiveSources(assistantMsg.sources)
        setHighlightedSourceId(assistantMsg.sources[0].id)
        setSourcesPanelOpen(window.innerWidth > 1120)
      } else {
        setActiveSources([])
        setHighlightedSourceId(null)
      }

      // Update conversation list silently so sidebar stays fresh
      refreshConversations()
    } catch (err) {
      setChatError(err?.message || 'Request failed.')
    } finally {
      setSendingChat(false)
    }
  }

  const handleRetryLast = () => {
    if (!lastAttempt) return
    // Remove the failed trailing user message so retry doesn't duplicate it
    setMessages((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].role === 'user') {
        return prev.slice(0, -1)
      }
      return prev
    })
    handleSendMessage(lastAttempt.question)
  }

  const handleInspectMessageSources = (msg) => {
    setActiveSources(msg.sources || [])
    setHighlightedSourceId(msg.sources?.[0]?.id || null)
    setSourcesPanelOpen(true)
  }

  const handleCitationClick = (msgId, source) => {
    if (msgId) {
      const msg = messages.find((m) => m.id === msgId)
      if (msg?.sources) {
        setActiveSources(msg.sources)
      }
    }
    setHighlightedSourceId(source?.id || null)
    setSourcesPanelOpen(true)
  }

  const handleUploadFile = async (file, metadata, { onProgress } = {}) => {
    const uploaded = await uploadDocument(file, metadata, {
      onProgress,
    })
    setDocuments((prev) => [uploaded, ...prev.filter((d) => d.id !== uploaded.id)])
    notify(`Uploaded "${uploaded.fileName}".`, 'success')
    return uploaded
  }

  const handleDeleteDocument = async (id) => {
    try {
      await deleteDocument(id)
      setDocuments((prev) => prev.filter((d) => String(d.id) !== String(id)))
      setSelectedDocIds((prev) => prev.filter((docId) => String(docId) !== String(id)))
      if (String(inspectedDocFromChat?.id) === String(id)) {
        setInspectedDocFromChat(null)
      }
      notify('Document deleted.', 'success')
    } catch (err) {
      notify(err?.message || 'Failed to delete document.', 'danger')
      throw err
    }
  }

  const handleDeleteConversation = async (id) => {
    try {
      await deleteConversation(id)
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeConversationId === id) {
        setActiveConversationId(null)
        setMessages([])
        setSourcesPanelOpen(false)
        setActiveSources([])
      }
      notify('Conversation removed.', 'success')
    } catch (err) {
      notify(err?.message || 'Failed to delete conversation.', 'danger')
      throw err
    }
  }

  const handleAskAboutDocument = (doc) => {
    handleNewChat()
    setSelectedDocIds([doc.id])
    setActiveView('chat')
    notify(`Chat scoped to "${doc.fileName}".`, 'info')
  }

  const handleOpenDocumentById = async (docId) => {
    const existing = documents.find((d) => String(d.id) === String(docId))
    if (existing) {
      setInspectedDocFromChat(existing)
      return
    }
    try {
      const fetched = await getDocumentById(docId)
      if (fetched) setInspectedDocFromChat(fetched)
      else notify('Document metadata not found.', 'info')
    } catch {
      notify('Could not fetch document details.', 'danger')
    }
  }

  const meta = VIEW_META[activeView] || VIEW_META.chat

  const headerActions = (() => {
    if (activeView === 'chat') {
      if (!messages.length) return (
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveView('upload')}>
          <Upload size={15} /> Upload file
        </button>
      )
      return (
        <>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSourcesPanelOpen((v) => !v)}
          >
            <BookOpen size={14} />
            <span>
              Sources{activeSources.length > 0 ? ` (${activeSources.length})` : ''}
            </span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleNewChat}>
            <Plus size={14} />
            <span>New</span>
          </button>
        </>
      )
    }
    if (activeView === 'history') {
      return (
        <button type="button" className="btn btn-primary btn-sm" onClick={handleNewChat}>
          <Plus size={14} />
          <span>New chat</span>
        </button>
      )
    }
    return null
  })()

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        onNewChat={handleNewChat}
        documentCount={documents.length}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        backendHealth={backendHealth}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="main-area">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          actions={headerActions}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <div
          className="page-content"
          style={
            activeView === 'chat' || activeView === 'history'
              ? { overflow: 'hidden' }
              : undefined
          }
        >
          {activeView === 'chat' && (
            <ChatView
              key={chatKey}
              onUpload={() => setActiveView('upload')}
              docsLoading={docsLoading}
              docsError={docsError}
              messages={messages}
              sending={sendingChat}
              error={chatError}
              documents={documents}
              selectedDocIds={selectedDocIds}
              onChangeSelectedDocIds={setSelectedDocIds}
              sourcesPanelOpen={sourcesPanelOpen && messages.length > 0}
              onSetSourcesPanelOpen={setSourcesPanelOpen}
              activeSources={activeSources}
              highlightedSourceId={highlightedSourceId}
              onInspectMessageSources={handleInspectMessageSources}
              onCitationClick={handleCitationClick}
              onSendMessage={handleSendMessage}
              onRetryLast={handleRetryLast}
              onOpenDocumentById={handleOpenDocumentById}
            />
          )}

          {activeView === 'privacy' && (
            <Policy page="privacy" />
          )}

          {activeView === 'terms' && (
            <Policy page="terms" />
          )}

          {activeView === 'documents' && (
            <DocumentListView
              documents={documents}
              loading={docsLoading}
              error={docsError}
              onRefresh={() => refreshDocuments()}
              onDeleteDocument={handleDeleteDocument}
              onGoToUpload={() => setActiveView('upload')}
              onAskAboutDocument={handleAskAboutDocument}
            />
          )}

          {activeView === 'upload' && (
            <DocumentUploadView
              existingDocuments={documents}
              onUploadFile={handleUploadFile}
              onGoToDocuments={() => setActiveView('documents')}
            />
          )}

          {activeView === 'history' && (
            <ChatHistoryView
              conversations={conversations}
              loading={historyLoading}
              error={historyError}
              onRefresh={() => refreshConversations()}
              onResumeConversation={handleSelectConversation}
              onDeleteConversation={handleDeleteConversation}
              onNewChat={handleNewChat}
            />
          )}

        </div>
      </main>

      <DocumentDetailDrawer
        document={inspectedDocFromChat}
        onClose={() => setInspectedDocFromChat(null)}
        onAskAboutDocument={(doc) => {
          setInspectedDocFromChat(null)
          handleAskAboutDocument(doc)
        }}
        onDeleteDocument={(doc) => setPendingDrawerDelete(doc)}
      />

      <ConfirmModal
        open={Boolean(pendingDrawerDelete)}
        title="Delete document?"
        message={
          pendingDrawerDelete
            ? `Remove "${pendingDrawerDelete.fileName}" from the knowledge base?`
            : ''
        }
        confirmLabel="Delete document"
        danger
        loading={drawerDeleting}
        onCancel={() => setPendingDrawerDelete(null)}
        onConfirm={async () => {
          if (!pendingDrawerDelete) return
          setDrawerDeleting(true)
          try {
            await handleDeleteDocument(pendingDrawerDelete.id)
            setPendingDrawerDelete(null)
          } catch {
            // toast already shown by handleDeleteDocument
          } finally {
            setDrawerDeleting(false)
          }
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
