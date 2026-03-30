import { useState } from 'react'
import { LoginForm } from '../components/LoginForm'
import { authenticate } from '../services/auth'
import styles from './LoginPage.module.css'

interface LoginPageProps {
  onLoginSuccess: (username: string) => void
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState<string | undefined>()

  const handleSubmit = async (email: string, password: string) => {
    setIsLoading(true)
    setServerError(undefined)

    try {
      const result = await authenticate({ email, password })
      if (result.success && result.user) {
        onLoginSuccess(result.user.name)
      } else {
        setServerError(result.error)
      }
    } catch {
      setServerError('Something went wrong. Please try again later.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Logo / brand mark */}
        <div className={styles.brand}>
          <div className={styles.logo} aria-hidden="true">
            <LockIcon />
          </div>
          <h1 className={styles.heading}>Welcome back</h1>
          <p className={styles.subheading}>Sign in to your account to continue</p>
        </div>

        <LoginForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          serverError={serverError}
        />

        {import.meta.env.DEV && (
          <p className={styles.hint}>
            <strong>Demo credentials:</strong> admin@example.com / password123
          </p>
        )}
      </div>
    </div>
  )
}

function LockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}
