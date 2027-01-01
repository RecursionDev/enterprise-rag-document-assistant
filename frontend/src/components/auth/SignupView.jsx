import { useMemo, useState } from 'react'
import { AlertCircle, ArrowRight, Building2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { evaluatePasswordStrength, isValidEmail } from '../../utils/validators.js'

const DEPARTMENTS = [
  'Engineering',
  'Product & Design',
  'Operations',
  'HR & People',
  'Security & Compliance',
  'Finance & Legal',
]

export default function SignupView({ onSignup, onGoToLogin }) {
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState('Engineering')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const strength = useMemo(() => evaluatePasswordStrength(password), [password])

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const errors = {}
    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.'
    }
    if (!email.trim()) {
      errors.email = 'Work email is required.'
    } else if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.'
    }
    if (!password || !strength.isAcceptable) {
      errors.password = 'Password must be at least 8 characters.'
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.'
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
      await onSignup({
        fullName: fullName.trim(),
        department,
        email: email.trim(),
        password,
      })
    } catch (err) {
      setSubmitError(err?.message || 'Unable to create account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-card surface-card">
      <div className="auth-card-head">
        <h2>Create your account</h2>
        <p>Join your organization’s knowledge base with role-based access.</p>
      </div>

      {submitError && (
        <div className="alert alert-danger" role="alert" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} />
          <span>{submitError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-grid-2">
          <div className="auth-field">
            <label className="field-label" htmlFor="signup-name">
              Full Name
            </label>
            <div className="input-with-icon">
              <User size={15} className="input-lead-icon" aria-hidden="true" />
              <input
                id="signup-name"
                type="text"
                className={`input${fieldErrors.fullName ? ' input-error' : ''}`}
                placeholder="Jainil Patel"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  clearFieldError('fullName')
                }}
              />
            </div>
            {fieldErrors.fullName && <p className="field-error">{fieldErrors.fullName}</p>}
          </div>

          <div className="auth-field">
            <label className="field-label" htmlFor="signup-department">
              Department
            </label>
            <div className="input-with-icon">
              <Building2 size={15} className="input-lead-icon" aria-hidden="true" />
              <select
                id="signup-department"
                className="select"
                style={{ paddingLeft: 34 }}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="auth-field">
          <label className="field-label" htmlFor="signup-email">
            Work Email
          </label>
          <div className="input-with-icon">
            <Mail size={15} className="input-lead-icon" aria-hidden="true" />
            <input
              id="signup-email"
              type="email"
              className={`input${fieldErrors.email ? ' input-error' : ''}`}
              placeholder="name@company.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                clearFieldError('email')
              }}
            />
          </div>
          {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
        </div>

        <div className="auth-field">
          <label className="field-label" htmlFor="signup-password">
            Password
          </label>
          <div className="input-with-icon">
            <Lock size={15} className="input-lead-icon" aria-hidden="true" />
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              className={`input input-has-trail${fieldErrors.password ? ' input-error' : ''}`}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                clearFieldError('password')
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
          {password && (
            <div className="strength-row" aria-live="polite">
              <div className="strength-bars">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`strength-bar${strength.score >= step ? ` level-${strength.score}` : ''}`}
                  />
                ))}
              </div>
              <span className="strength-label">{strength.label}</span>
            </div>
          )}
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>

        <div className="auth-field">
          <label className="field-label" htmlFor="signup-confirm">
            Confirm Password
          </label>
          <div className="input-with-icon">
            <Lock size={15} className="input-lead-icon" aria-hidden="true" />
            <input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              className={`input${fieldErrors.confirmPassword ? ' input-error' : ''}`}
              placeholder="Repeat password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                clearFieldError('confirmPassword')
              }}
            />
          </div>
          {fieldErrors.confirmPassword && (
            <p className="field-error">{fieldErrors.confirmPassword}</p>
          )}
        </div>

        <button
          id="signup-submit-btn"
          type="submit"
          className="btn btn-primary auth-submit-btn"
          disabled={submitting}
        >
          <span>{submitting ? 'Creating account…' : 'Create account'}</span>
          {!submitting && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="auth-card-foot">
        <span>Already have an account?</span>
        <button type="button" className="auth-link-btn" onClick={onGoToLogin}>
          Sign in
        </button>
      </div>
    </div>
  )
}
