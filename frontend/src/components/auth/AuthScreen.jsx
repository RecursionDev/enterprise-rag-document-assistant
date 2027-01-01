import { Database, LockKeyhole, Moon, ShieldCheck, Sun } from 'lucide-react'
import LoginView from './LoginView.jsx'
import SignupView from './SignupView.jsx'
import ForgotPasswordView from './ForgotPasswordView.jsx'

export default function AuthScreen({
  mode, // 'login' | 'signup' | 'forgot'
  onChangeMode,
  apiMode,
  onChangeApiMode,
  theme,
  onToggleTheme,
  onLogin,
  onSignup,
  onRequestReset,
  onResetPassword,
}) {
  return (
    <div className="auth-shell">
      <header className="auth-topbar">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 4.5h8.5L19 9v10.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5V6A1.5 1.5 0 0 1 6.5 4.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M14 4.5V9h4.5M8.5 13h7M8.5 16.5h4.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">Enterprise RAG</span>
            <span className="brand-sub">Document Assistant</span>
          </div>
        </div>

        <div className="auth-topbar-controls">
          <div className="mode-switch auth-mode-switch" role="group" aria-label="API connection mode">
            <button
              type="button"
              className={`mode-switch-btn${apiMode === 'mock' ? ' active' : ''}`}
              onClick={() => onChangeApiMode('mock')}
            >
              Mock Preview
            </button>
            <button
              type="button"
              className={`mode-switch-btn${apiMode === 'live' ? ' active' : ''}`}
              onClick={() => onChangeApiMode('live')}
            >
              Live API
            </button>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-icon"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            onClick={onToggleTheme}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-split">
          <section className="auth-aside" aria-label="Platform highlights">
            <span className="badge badge-accent">RecursionDev • Enterprise Knowledge Portal</span>
            <h1>Grounded AI answers with role-based access control.</h1>
            <p className="auth-aside-sub">
              Search indexed corporate documents, verify answers with inline pgvector citations,
              and govern workspace users from a unified Admin Console.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <LockKeyhole size={16} />
                </div>
                <div>
                  <strong>Authenticated RAG Sessions</strong>
                  <span>JWT bearer authentication across chat, documents, and history endpoints.</span>
                </div>
              </div>
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <Database size={16} />
                </div>
                <div>
                  <strong>768-dim pgvector + Ollama</strong>
                  <span>Semantic chunk retrieval powered by nomic-embed-text and llama3.2:3b.</span>
                </div>
              </div>
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <strong>Admin Governance Console</strong>
                  <span>Manage user roles, account status, knowledge indexing, and backend health.</span>
                </div>
              </div>
            </div>
          </section>

          <section className="auth-form-col">
            {mode === 'login' && (
              <LoginView
                apiMode={apiMode}
                onLogin={onLogin}
                onGoToSignup={() => onChangeMode('signup')}
                onGoToForgot={() => onChangeMode('forgot')}
              />
            )}
            {mode === 'signup' && (
              <SignupView
                onSignup={onSignup}
                onGoToLogin={() => onChangeMode('login')}
              />
            )}
            {mode === 'forgot' && (
              <ForgotPasswordView
                onRequestReset={onRequestReset}
                onResetPassword={onResetPassword}
                onGoToLogin={() => onChangeMode('login')}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
