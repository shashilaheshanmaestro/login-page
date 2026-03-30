import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { authenticate } from '../services/auth'
import type { LoginCredentials } from '../services/auth'

// Speed up tests by removing the simulated network delay
beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

async function authenticateWithFakeTimers(credentials: LoginCredentials) {
  const promise = authenticate(credentials)
  // Advance past the 800 ms simulated latency
  await vi.runAllTimersAsync()
  return promise
}

describe('authenticate', () => {
  describe('successful login', () => {
    it('returns success=true for valid admin credentials', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'password123',
      })
      expect(result.success).toBe(true)
    })

    it('returns the correct user object for admin', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'password123',
      })
      expect(result.user).toEqual({ id: '1', email: 'admin@example.com', name: 'Admin User' })
    })

    it('returns success=true for valid user credentials', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'user@example.com',
        password: 'secret456',
      })
      expect(result.success).toBe(true)
      expect(result.user).toEqual({ id: '2', email: 'user@example.com', name: 'John Doe' })
    })

    it('does NOT return the password field in the user object', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'password123',
      })
      expect(result.user).toBeDefined()
      expect((result.user as unknown as Record<string, unknown>)['password']).toBeUndefined()
    })

    it('is case-insensitive for the email field', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'ADMIN@EXAMPLE.COM',
        password: 'password123',
      })
      expect(result.success).toBe(true)
    })

    it('accepts mixed-case email', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'Admin@Example.Com',
        password: 'password123',
      })
      expect(result.success).toBe(true)
    })

    it('returns no error property on success', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'password123',
      })
      expect(result.error).toBeUndefined()
    })
  })

  describe('failed login', () => {
    it('returns success=false for wrong password', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'wrongpassword',
      })
      expect(result.success).toBe(false)
    })

    it('returns an error message for wrong password', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'wrongpassword',
      })
      expect(result.error).toMatch(/invalid email or password/i)
    })

    it('returns success=false for non-existent email', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'nobody@example.com',
        password: 'password123',
      })
      expect(result.success).toBe(false)
    })

    it('returns no user object on failure', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'wrongpassword',
      })
      expect(result.user).toBeUndefined()
    })

    it('is case-sensitive for the password field', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: 'PASSWORD123',
      })
      expect(result.success).toBe(false)
    })

    it('returns success=false for empty credentials', async () => {
      const result = await authenticateWithFakeTimers({ email: '', password: '' })
      expect(result.success).toBe(false)
    })

    it('returns success=false when correct email but empty password', async () => {
      const result = await authenticateWithFakeTimers({
        email: 'admin@example.com',
        password: '',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('async behaviour', () => {
    it('returns a Promise', () => {
      const result = authenticate({ email: 'admin@example.com', password: 'password123' })
      expect(result).toBeInstanceOf(Promise)
      // Resolve to avoid unhandled promise warning
      vi.runAllTimersAsync()
    })
  })
})
