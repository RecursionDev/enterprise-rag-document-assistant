import { useState } from 'react'
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { isValidEmail } from '../../utils/validators.js'

export default function LoginView({
  apiMode,
  onLogin,
  onGoToSignup,
  onGoToForgot,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const errors = {}
    if (!email.trim()) {
      errors.email = 'Work email is required.'
    } else if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.'
    }
    if (!password) {
      errors.password = 'Password is required.'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      await onLogin({ email: email.trim(), password })
    } catch (err) {
      setSubmitError(err?.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setFieldErrors({})
    setSubmitError('')
  }

  return (
    <div className="auth-card surface-card">
      <div className="auth-card-head">
        <h2>Sign in to Enterprise RAG</h2>
        <p>Access grounded document search, private chat history, and workspace controls.</p>
      </div>

      {submitError && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} />
          <span>{submitError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label className="field-label" htmlFor="login-email">
            Work Email
          </label>
          <div className="input-with-icon">
            <Mail size={15} className="input-lead-icon" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              className={`input${fieldErrors.email ? ' input-error' : ''}`}
              placeholder="name@company.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }))
              }}
            />
          </div>
          {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
        </div>

        <div className="auth-field">
          <div className="field-label-row">
            <label className="field-label" htmlFor="login-password" style={{ marginBottom: 0 }}>
              Password
            </label>
            <button
              type="button"
              className="auth-link-btn"
              onClick={onGoToForgot}
            >
              Forgot password?
            </button>
          </div>
          <div className="input-with-icon">
            <Lock size={15} className="input-lead-icon" aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`input input-has-trail${fieldErrors.password ? ' input-error' : ''}`}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }))
              }}
            />
            <button
              type="button"
              className="input-trail-btn"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>

        <button
          id="login-submit-btn"
          type="submit"
          className="btn btn-primary auth-submit-btn"
          disabled={submitting}
        >
          <span>{submitting ? 'Signing in…' : 'Sign in'}</span>
          {!submitting && <ArrowRight size={15} />}
        </button>
      </form>

      {apiMode === 'mock' && (
        <div className="auth-demo-box">
          <div className="auth-demo-head">
            <Sparkles size={13} />
            <span>Quick Mock Preview Accounts</span>
          </div>
          <div className="auth-demo-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('admin@rag.local', 'Admin@12345')}
            >
              <ShieldCheck size={13} />
              <span>Fill Admin (admin@rag.local)</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('user@rag.local', 'User@12345')}
            >
              <KeyRound size={13} />
              <span>Fill Standard User</span>
            </button>
          </div>
        </div>
      )}

      <div className="auth-card-foot">
        <span>New to Enterprise RAG?</span>
        <button type="button" className="auth-link-btn" onClick={onGoToSignup}>
          Create an account
        </button>
      </div>
    </div>
  )
}
