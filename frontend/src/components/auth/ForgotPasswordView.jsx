import { useMemo, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Copy, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react'
import { evaluatePasswordStrength, isValidEmail } from '../../utils/validators.js'

export default function ForgotPasswordView({
  onRequestReset,
  onResetPassword,
  onGoToLogin,
}) {
  const [step, setStep] = useState('request') // 'request' | 'verify' | 'done'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [devCode, setDevCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const strength = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword])

  const handleRequestCode = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const errors = {}
    if (!email.trim()) {
      errors.email = 'Enter your registered email address.'
    } else if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.'
    }
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      const res = await onRequestReset({ email: email.trim() })
      const receivedCode = res?.devResetCode || res?.resetToken || ''
      setDevCode(receivedCode)
      setStep('verify')
    } catch (err) {
      setSubmitError(err?.message || 'Could not initiate password reset.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirmReset = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const errors = {}
    if (!code.trim()) {
      errors.code = 'Verification code is required.'
    }
    if (!newPassword || !strength.isAcceptable) {
      errors.newPassword = 'New password must be at least 8 characters.'
    }
    if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await onResetPassword({
        email: email.trim(),
        token: code.trim(),
        newPassword,
      })
      setStep('done')
    } catch (err) {
      setSubmitError(err?.message || 'Password reset failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const copyDevCode = async () => {
    if (!devCode) return
    setCode(devCode)
    try {
      await navigator.clipboard.writeText(devCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 1800)
    } catch {
      // still autofilled
    }
  }

  return (
    <div className="auth-card surface-card">
      <div className="auth-card-head">
        <h2>
          {step === 'request'
            ? 'Reset your password'
            : step === 'verify'
              ? 'Enter verification code'
              : 'Password updated'}
        </h2>
        <p>
          {step === 'request'
            ? 'Enter your account email and we will generate a reset verification code.'
            : step === 'verify'
              ? `Resetting password for ${email}`
              : 'Your credentials have been updated. Sign in with your new password.'}
        </p>
      </div>

      {submitError && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} />
          <span>{submitError}</span>
        </div>
      )}

      {step === 'request' && (
        <form className="auth-form" onSubmit={handleRequestCode} noValidate>
          <div className="auth-field">
            <label className="field-label" htmlFor="forgot-email">
              Registered Email
            </label>
            <div className="input-with-icon">
              <Mail size={15} className="input-lead-icon" aria-hidden="true" />
              <input
                id="forgot-email"
                type="email"
                className={`input${fieldErrors.email ? ' input-error' : ''}`}
                placeholder="name@company.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) setFieldErrors({})
                }}
              />
            </div>
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>

          <button
            id="forgot-request-btn"
            type="submit"
            className="btn btn-primary auth-submit-btn"
            disabled={submitting}
          >
            <span>{submitting ? 'Sending code…' : 'Send verification code'}</span>
          </button>
        </form>
      )}

      {step === 'verify' && (
        <>
          {devCode && (
            <div className="alert alert-info" style={{ marginBottom: 16 }}>
              <KeyRound size={16} />
              <div style={{ flex: 1 }}>
                <div>
                  <strong>Preview Reset Code:</strong>{' '}
                  <code className="mono">{devCode}</code>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={copyDevCode}
                >
                  <Copy size={12} />
                  <span>{copiedCode ? 'Copied & Filled' : 'Copy & Autofill Code'}</span>
                </button>
              </div>
            </div>
          )}

          <form className="auth-form" onSubmit={handleConfirmReset} noValidate>
            <div className="auth-field">
              <label className="field-label" htmlFor="reset-code">
                Verification Code
              </label>
              <div className="input-with-icon">
                <KeyRound size={15} className="input-lead-icon" aria-hidden="true" />
                <input
                  id="reset-code"
                  type="text"
                  className={`input mono${fieldErrors.code ? ' input-error' : ''}`}
                  placeholder="6-digit code"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value)
                    if (fieldErrors.code) setFieldErrors((p) => ({ ...p, code: '' }))
                  }}
                />
              </div>
              {fieldErrors.code && <p className="field-error">{fieldErrors.code}</p>}
            </div>

            <div className="auth-field">
              <label className="field-label" htmlFor="reset-new-password">
                New Password
              </label>
              <div className="input-with-icon">
                <Lock size={15} className="input-lead-icon" aria-hidden="true" />
                <input
                  id="reset-new-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input input-has-trail${fieldErrors.newPassword ? ' input-error' : ''}`}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    if (fieldErrors.newPassword) setFieldErrors((p) => ({ ...p, newPassword: '' }))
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
              {newPassword && (
                <div className="strength-row" aria-live="polite">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((s) => (
                      <span
                        key={s}
                        className={`strength-bar${strength.score >= s ? ` level-${strength.score}` : ''}`}
                      />
                    ))}
                  </div>
                  <span className="strength-label">{strength.label}</span>
                </div>
              )}
              {fieldErrors.newPassword && <p className="field-error">{fieldErrors.newPassword}</p>}
            </div>

            <div className="auth-field">
              <label className="field-label" htmlFor="reset-confirm-password">
                Confirm New Password
              </label>
              <div className="input-with-icon">
                <Lock size={15} className="input-lead-icon" aria-hidden="true" />
                <input
                  id="reset-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input${fieldErrors.confirmPassword ? ' input-error' : ''}`}
                  placeholder="Repeat new password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (fieldErrors.confirmPassword) {
                      setFieldErrors((p) => ({ ...p, confirmPassword: '' }))
                    }
                  }}
                />
              </div>
              {fieldErrors.confirmPassword && (
                <p className="field-error">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setStep('request')
                  setSubmitError('')
                }}
              >
                Back
              </button>
              <button
                id="reset-submit-btn"
                type="submit"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={submitting}
              >
                <span>{submitting ? 'Updating…' : 'Update password'}</span>
              </button>
            </div>
          </form>
        </>
      )}

      {step === 'done' && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={16} />
          <div>
            <strong>Password reset successful.</strong>
            <div style={{ marginTop: 10 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={onGoToLogin}>
                Continue to Sign in
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="auth-card-foot">
        <button type="button" className="auth-link-btn" onClick={onGoToLogin}>
          <ArrowLeft size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Back to Sign in
        </button>
      </div>
    </div>
  )
}
