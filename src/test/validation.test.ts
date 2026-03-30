import { describe, it, expect } from 'vitest'
import {
  validateEmail,
  validatePassword,
  validateLoginForm,
  hasErrors,
} from '../utils/validation'

describe('validateEmail', () => {
  it('returns an error for empty string', () => {
    expect(validateEmail('')).toBe('Email is required.')
  })

  it('returns an error for whitespace-only string', () => {
    expect(validateEmail('   ')).toBe('Email is required.')
  })

  it('returns an error for invalid email format', () => {
    expect(validateEmail('notanemail')).toMatch(/valid email/i)
    expect(validateEmail('missing@')).toMatch(/valid email/i)
    expect(validateEmail('@nodomain.com')).toMatch(/valid email/i)
  })

  it('returns undefined for valid email', () => {
    expect(validateEmail('user@example.com')).toBeUndefined()
    expect(validateEmail('USER@EXAMPLE.COM')).toBeUndefined()
    expect(validateEmail('user+tag@sub.domain.org')).toBeUndefined()
  })
})

describe('validatePassword', () => {
  it('returns an error for empty string', () => {
    expect(validatePassword('')).toBe('Password is required.')
  })

  it('returns an error when password is too short', () => {
    expect(validatePassword('abc')).toMatch(/at least 6 characters/i)
    expect(validatePassword('12345')).toMatch(/at least 6 characters/i)
  })

  it('returns undefined for valid password', () => {
    expect(validatePassword('password')).toBeUndefined()
    expect(validatePassword('123456')).toBeUndefined()
  })
})

describe('validateLoginForm', () => {
  it('returns errors for both fields when empty', () => {
    const errors = validateLoginForm('', '')
    expect(errors.email).toBeDefined()
    expect(errors.password).toBeDefined()
  })

  it('returns no errors for valid inputs', () => {
    const errors = validateLoginForm('user@example.com', 'password123')
    expect(errors.email).toBeUndefined()
    expect(errors.password).toBeUndefined()
  })
})

describe('hasErrors', () => {
  it('returns true when any error is present', () => {
    expect(hasErrors({ email: 'Email is required.' })).toBe(true)
    expect(hasErrors({ email: 'x', password: 'y' })).toBe(true)
  })

  it('returns false when no errors are present', () => {
    expect(hasErrors({})).toBe(false)
    expect(hasErrors({ email: undefined, password: undefined })).toBe(false)
  })
})
