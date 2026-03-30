import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import * as authService from '../services/auth'

vi.mock('../services/auth')

const mockAuthenticate = vi.mocked(authService.authenticate)

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('App (integration)', () => {
  describe('initial state', () => {
    it('renders the login page on first load', () => {
      render(<App />)
      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    })

    it('does not render the dashboard on first load', () => {
      render(<App />)
      expect(screen.queryByRole('button', { name: /sign out/i })).not.toBeInTheDocument()
    })
  })

  describe('login flow', () => {
    it('navigates to the dashboard after a successful login', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '1', email: 'admin@example.com', name: 'Admin User' },
      })

      const user = userEvent.setup()
      render(<App />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /welcome, admin user/i })).toBeInTheDocument()
      })
    })

    it('hides the login page after successful login', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '1', email: 'admin@example.com', name: 'Admin User' },
      })

      const user = userEvent.setup()
      render(<App />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.queryByRole('heading', { name: /welcome back/i })).not.toBeInTheDocument()
      })
    })

    it('stays on the login page after a failed login', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: false,
        error: 'Invalid email or password. Please try again.',
      })

      const user = userEvent.setup()
      render(<App />)

      await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
      })
      expect(screen.queryByRole('button', { name: /sign out/i })).not.toBeInTheDocument()
    })
  })

  describe('logout flow', () => {
    async function loginAs(name: string) {
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '1', email: 'admin@example.com', name },
      })

      const user = userEvent.setup()
      render(<App />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: new RegExp(`welcome, ${name}`, 'i') })).toBeInTheDocument()
      })

      return user
    }

    it('returns to the login page after signing out', async () => {
      const user = await loginAs('Admin User')
      await user.click(screen.getByRole('button', { name: /sign out/i }))
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
      })
    })

    it('hides the dashboard after signing out', async () => {
      const user = await loginAs('Admin User')
      await user.click(screen.getByRole('button', { name: /sign out/i }))
      await waitFor(() => {
        expect(screen.queryByRole('button', { name: /sign out/i })).not.toBeInTheDocument()
      })
    })

    it('clears the username after signing out (login page shows, not dashboard)', async () => {
      const user = await loginAs('Admin User')
      await user.click(screen.getByRole('button', { name: /sign out/i }))
      await waitFor(() => {
        expect(screen.queryByRole('heading', { name: /welcome, admin user/i })).not.toBeInTheDocument()
      })
    })
  })

  describe('full round-trip', () => {
    it('allows a user to login then logout then login again', async () => {
      // First login
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '1', email: 'admin@example.com', name: 'Admin User' },
      })

      const user = userEvent.setup()
      render(<App />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /welcome, admin user/i })).toBeInTheDocument()
      })

      // Logout
      await user.click(screen.getByRole('button', { name: /sign out/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
      })

      // Second login as a different user
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '2', email: 'user@example.com', name: 'John Doe' },
      })

      await user.type(screen.getByLabelText(/email address/i), 'user@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'secret456')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /welcome, john doe/i })).toBeInTheDocument()
      })
    })
  })
})
