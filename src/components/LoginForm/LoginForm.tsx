import { useState, useId } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import {
  validateEmail,
  validatePassword,
  validateLoginForm,
  hasErrors,
  type ValidationErrors,
} from '../../utils/validation'
import styles from './LoginForm.module.css'

export interface LoginFormProps {
  onSubmit: (email: string, password: string) => Promise<void>
  isLoading?: boolean
  serverError?: string
}

interface FormState {
  email: string
  password: string
}

const INITIAL_STATE: FormState = { email: '', password: '' }

// Validators keyed by field name, used to validate only the blurred field
const FIELD_VALIDATORS: Record<keyof FormState, (value: string) => string | undefined> = {
  email: validateEmail,
  password: validatePassword,
}

export function LoginForm({ onSubmit, isLoading = false, serverError }: LoginFormProps) {
  const [fields, setFields] = useState<FormState>(INITIAL_STATE)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({})
  const [showPassword, setShowPassword] = useState(false)

  const emailId = useId()
  const passwordId = useId()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFields((prev) => ({ ...prev, [name]: value }))

    // Re-validate field on change if it has been touched
    if (touched[name as keyof FormState]) {
      const next = { ...fields, [name]: value }
      const nextErrors = validateLoginForm(next.email, next.password)
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name as keyof ValidationErrors] }))
    }
  }

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const field = name as keyof FormState
    setTouched((prev) => ({ ...prev, [field]: true }))
    const error = FIELD_VALIDATORS[field]?.(value)
    setErrors((prev) => ({ ...prev, [field]: error }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Mark all fields as touched and validate
    setTouched({ email: true, password: true })
    const validationErrors = validateLoginForm(fields.email, fields.password)
    setErrors(validationErrors)

    if (hasErrors(validationErrors)) return

    await onSubmit(fields.email, fields.password)
  }

  const isEmailInvalid = touched.email && !!errors.email
  const isPasswordInvalid = touched.password && !!errors.password

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Login form"
    >
      <div className={styles.field}>
        <label htmlFor={emailId} className={styles.label}>
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          value={fields.email}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`${styles.input} ${isEmailInvalid ? styles.inputError : ''}`}
          placeholder="you@example.com"
          aria-describedby={isEmailInvalid ? `${emailId}-error` : undefined}
          aria-invalid={isEmailInvalid || undefined}
          disabled={isLoading}
        />
        {isEmailInvalid && (
          <p id={`${emailId}-error`} className={styles.errorMessage} role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={passwordId} className={styles.label}>
          Password
        </label>
        <div className={styles.passwordWrapper}>
          <input
            id={passwordId}
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={fields.password}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`${styles.input} ${isPasswordInvalid ? styles.inputError : ''}`}
            placeholder="••••••••"
            aria-describedby={isPasswordInvalid ? `${passwordId}-error` : undefined}
            aria-invalid={isPasswordInvalid || undefined}
            disabled={isLoading}
          />
          <button
            type="button"
            className={styles.togglePassword}
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
        {isPasswordInvalid && (
          <p id={`${passwordId}-error`} className={styles.errorMessage} role="alert">
            {errors.password}
          </p>
        )}
      </div>

      {serverError && (
        <div className={styles.serverError} role="alert" aria-live="assertive">
          <AlertIcon />
          <span>{serverError}</span>
        </div>
      )}

      <button
        type="submit"
        className={styles.submitButton}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <span className={styles.spinner} aria-hidden="true" />
            Signing in…
          </>
        ) : (
          'Sign in'
        )}
      </button>
    </form>
  )
}

// Inline SVG icons — no extra dependency needed
function EyeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}
