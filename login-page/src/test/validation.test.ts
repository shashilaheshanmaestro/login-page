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

  it('returns an error for a single space', () => {
    expect(validateEmail(' ')).toBe('Email is required.')
  })

  it('returns an error for invalid email format — no @', () => {
    expect(validateEmail('notanemail')).toMatch(/valid email/i)
  })

  it('returns an error for invalid email format — missing domain', () => {
    expect(validateEmail('missing@')).toMatch(/valid email/i)
  })

  it('returns an error for invalid email format — missing local part', () => {
    expect(validateEmail('@nodomain.com')).toMatch(/valid email/i)
  })

  it('returns an error for double-@ address', () => {
    expect(validateEmail('a@@b.com')).toMatch(/valid email/i)
  })

  it('returns undefined for a standard valid email', () => {
    expect(validateEmail('user@example.com')).toBeUndefined()
  })

  it('returns undefined for an uppercase email', () => {
    expect(validateEmail('USER@EXAMPLE.COM')).toBeUndefined()
  })

  it('returns undefined for an email with plus tag', () => {
    expect(validateEmail('user+tag@sub.domain.org')).toBeUndefined()
  })

  it('returns undefined for a numeric local part', () => {
    expect(validateEmail('123@numbers.io')).toBeUndefined()
  })

  it('returns the exact required message for empty input', () => {
    expect(validateEmail('')).toBe('Email is required.')
  })
})

describe('validatePassword', () => {
  it('returns an error for empty string', () => {
    expect(validatePassword('')).toBe('Password is required.')
  })

  it('returns an error when password is 1 character', () => {
    expect(validatePassword('a')).toMatch(/at least 6 characters/i)
  })

  it('returns an error when password is 5 characters', () => {
    expect(validatePassword('12345')).toMatch(/at least 6 characters/i)
  })

  it('returns an error when password is exactly 3 characters', () => {
    expect(validatePassword('abc')).toMatch(/at least 6 characters/i)
  })

  it('returns undefined for password of exactly 6 characters', () => {
    expect(validatePassword('123456')).toBeUndefined()
  })

  it('returns undefined for a long password', () => {
    expect(validatePassword('averylongandsecurepassword')).toBeUndefined()
  })

  it('returns undefined for a password with special characters', () => {
    expect(validatePassword('p@$$w0rd!')).toBeUndefined()
  })

  it('returns the exact required message for empty input', () => {
    expect(validatePassword('')).toBe('Password is required.')
  })
})

describe('validateLoginForm', () => {
  it('returns errors for both fields when empty', () => {
    const errors = validateLoginForm('', '')
    expect(errors.email).toBeDefined()
    expect(errors.password).toBeDefined()
  })

  it('returns only an email error when email is invalid but password is valid', () => {
    const errors = validateLoginForm('bad-email', 'password123')
    expect(errors.email).toBeDefined()
    expect(errors.password).toBeUndefined()
  })

  it('returns only a password error when email is valid but password is short', () => {
    const errors = validateLoginForm('user@example.com', 'abc')
    expect(errors.email).toBeUndefined()
    expect(errors.password).toBeDefined()
  })

  it('returns no errors for valid inputs', () => {
    const errors = validateLoginForm('user@example.com', 'password123')
    expect(errors.email).toBeUndefined()
    expect(errors.password).toBeUndefined()
  })

  it('returns the email object key even when there is no error (undefined value)', () => {
    const errors = validateLoginForm('user@example.com', 'password123')
    expect('email' in errors).toBe(true)
    expect('password' in errors).toBe(true)
  })
})

describe('hasErrors', () => {
  it('returns true when email error is present', () => {
    expect(hasErrors({ email: 'Email is required.' })).toBe(true)
  })

  it('returns true when password error is present', () => {
    expect(hasErrors({ password: 'Password is required.' })).toBe(true)
  })

  it('returns true when both errors are present', () => {
    expect(hasErrors({ email: 'x', password: 'y' })).toBe(true)
  })

  it('returns false for an empty error object', () => {
    expect(hasErrors({})).toBe(false)
  })

  it('returns false when both values are undefined', () => {
    expect(hasErrors({ email: undefined, password: undefined })).toBe(false)
  })

  it('returns false when one value is undefined and key is still present', () => {
    expect(hasErrors({ email: undefined })).toBe(false)
  })
})
