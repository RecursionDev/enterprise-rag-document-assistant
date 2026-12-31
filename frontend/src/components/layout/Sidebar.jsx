import { resetSession } from '../../utils/sessionManager.js'
import {
  FileText,
  RotateCcw,
  ShieldCheck,
  Scale,
  History,
  MessageSquare,
  Moon,
  Plus,
  Sun,
  Upload,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'chat', label: 'RAG Chat', Icon: MessageSquare },
  { id: 'documents', label: 'Documents', Icon: FileText },
  { id: 'upload', label: 'Upload', Icon: Upload },
  { id: 'history', label: 'Chat history', Icon: History },
]

export default function Sidebar({
  activeView,
  onNavigate,
  onNewChat,
  documentCount,
  conversations,
  activeConversationId,
  onSelectConversation,
  backendHealth,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}) {
  const recentConversations = (conversations || []).slice(0, 5)

  const statusClass =
    backendHealth?.status === 'up'
        ? 'status-dot up'
        : backendHealth?.status === 'down'
          ? 'status-dot down'
          : 'status-dot'

  const statusText =
    backendHealth?.status === 'up'
        ? 'Server connected'
        : backendHealth?.status === 'down'
          ? 'Health check failed'
          : 'Checking connection…'

  return (
    <>
      <div
        className={`sidebar-overlay${mobileOpen ? ' open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar${mobileOpen ? ' open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <div className="brand-icon" aria-hidden="true">
              <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
                <path d="M3 25L20 15L37 25L20 35Z" fill="#199b99"/>
                <path d="M3 19L20 9L37 19L20 29Z" fill="#2ad1ba" stroke="#0e2035" strokeWidth="1.8"/>
                <path d="M3 13L20 3L37 13L20 23Z" fill="#91f6dd" stroke="#0e2035" strokeWidth="1.8"/>
                <path d="M20 4L35 13L20 22Z" fill="#5be7ce"/>
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-name">Enterprise RAG</span>
              <span className="brand-sub">Document Assistant</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon-sm sidebar-close-btn"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-cta">
          <button
            id="sidebar-new-chat-btn"
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onNewChat()
              onCloseMobile()
            }}
          >
            <Plus size={16} />
            <span>New chat</span>
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeView === id
            return (
              <button
                key={id}
                id={`nav-${id}`}
                type="button"
                className={`nav-item${isActive ? ' active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onNavigate(id)
                  onCloseMobile()
                }}
              >
                <Icon size={16} aria-hidden="true" />
                <span className="nav-item-label">{label}</span>
                {id === 'documents' && documentCount > 0 && (
                  <span className="nav-count">{documentCount}</span>
                )}
                {id === 'history' && conversations.length > 0 && (
                  <span className="nav-count">{conversations.length}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-recent">
          <div className="nav-section-label">Recent chats</div>
          {recentConversations.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '6px 10px' }}>
              No conversations yet.
            </p>
          ) : (
            recentConversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                className={`recent-chat-btn${
                  activeView === 'chat' && activeConversationId === conv.id ? ' active' : ''
                }`}
                onClick={() => {
                  onSelectConversation(conv.id)
                  onCloseMobile()
                }}
                title={conv.title}
              >
                <MessageSquare size={13} aria-hidden="true" />
                <span className="recent-chat-title">{conv.title}</span>
              </button>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <div className="nav-section-label">Legal</div>

          <button
            id="nav-privacy"
            type="button"
            className={`nav-item${activeView === 'privacy' ? ' active' : ''}`}
            aria-current={activeView === 'privacy' ? 'page' : undefined}
            onClick={() => {
              onNavigate('privacy')
              onCloseMobile()
            }}
          >
            <ShieldCheck size={16} />
            <span className="nav-item-label">Privacy Policy</span>
          </button>

          <button
            id="nav-terms"
            type="button"
            className={`nav-item${activeView === 'terms' ? ' active' : ''}`}
            aria-current={activeView === 'terms' ? 'page' : undefined}
            onClick={() => {
              onNavigate('terms')
              onCloseMobile()
            }}
          >
            <Scale size={16} />
            <span className="nav-item-label">Terms &amp; Conditions</span>
          </button>

          <button
            type="button"
            className="nav-item"
            onClick={() => {
              if (window.confirm('Reset workspace session?')) {
                resetSession()
                window.location.reload()
              }
            }}
          >
            <RotateCcw size={16} />
            <span className="nav-item-label">Reset session</span>
          </button>

          <div className="footer-status-row">
            <div className="status-indicator" title={statusText}>
              <span className={statusClass} aria-hidden="true" />
              <span className="truncate">{statusText}</span>
            </div>
            <button
              id="theme-toggle-btn"
              type="button"
              className="btn btn-ghost btn-icon-sm"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              onClick={onToggleTheme}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
