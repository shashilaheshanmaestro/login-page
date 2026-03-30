import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from '../pages/LoginPage'
import * as authService from '../services/auth'

// We mock the auth module so tests are fast and deterministic
vi.mock('../services/auth')

const mockAuthenticate = vi.mocked(authService.authenticate)

const defaultProps = { onLoginSuccess: vi.fn() }

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('LoginPage', () => {
  describe('rendering', () => {
    it('renders the "Welcome back" heading', () => {
      render(<LoginPage {...defaultProps} />)
      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    })

    it('renders the sub-heading', () => {
      render(<LoginPage {...defaultProps} />)
      expect(screen.getByText(/sign in to your account/i)).toBeInTheDocument()
    })

    it('renders the login form', () => {
      render(<LoginPage {...defaultProps} />)
      expect(screen.getByRole('form', { name: /login form/i })).toBeInTheDocument()
    })

    it('renders demo credentials hint', () => {
      render(<LoginPage {...defaultProps} />)
      expect(screen.getByText(/demo credentials/i)).toBeInTheDocument()
    })
  })

  describe('successful authentication', () => {
    it('calls onLoginSuccess with the user name after valid login', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '1', email: 'admin@example.com', name: 'Admin User' },
      })

      const onLoginSuccess = vi.fn()
      const user = userEvent.setup()
      render(<LoginPage onLoginSuccess={onLoginSuccess} />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(onLoginSuccess).toHaveBeenCalledOnce()
        expect(onLoginSuccess).toHaveBeenCalledWith('Admin User')
      })
    })

    it('does not display a server error on success', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: true,
        user: { id: '1', email: 'admin@example.com', name: 'Admin User' },
      })

      const user = userEvent.setup()
      render(<LoginPage {...defaultProps} />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
    })
  })

  describe('failed authentication', () => {
    it('displays the server error message on authentication failure', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: false,
        error: 'Invalid email or password. Please try again.',
      })

      const user = userEvent.setup()
      render(<LoginPage {...defaultProps} />)

      await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument()
    })

    it('does not call onLoginSuccess on authentication failure', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: false,
        error: 'Invalid email or password. Please try again.',
      })

      const onLoginSuccess = vi.fn()
      const user = userEvent.setup()
      render(<LoginPage onLoginSuccess={onLoginSuccess} />)

      await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument()
      })
      expect(onLoginSuccess).not.toHaveBeenCalled()
    })
  })

  describe('loading state', () => {
    it('disables the form while authentication is in progress', async () => {
      // Never resolves during this test — keeps loading state active
      mockAuthenticate.mockImplementationOnce(() => new Promise(() => {}))

      const user = userEvent.setup()
      render(<LoginPage {...defaultProps} />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
      })
    })

    it('re-enables the form after authentication fails', async () => {
      mockAuthenticate.mockResolvedValueOnce({
        success: false,
        error: 'Invalid email or password. Please try again.',
      })

      const user = userEvent.setup()
      render(<LoginPage {...defaultProps} />)

      await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /sign in/i })).not.toBeDisabled()
      })
    })
  })

  describe('network / unexpected error handling', () => {
    it('shows a generic error message when authenticate throws', async () => {
      mockAuthenticate.mockRejectedValueOnce(new Error('Network error'))

      const user = userEvent.setup()
      render(<LoginPage {...defaultProps} />)

      await user.type(screen.getByLabelText(/email address/i), 'admin@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument()
    })

    it('calls authenticate with the entered credentials', async () => {
      mockAuthenticate.mockResolvedValueOnce({ success: false, error: 'Bad credentials' })

      const user = userEvent.setup()
      render(<LoginPage {...defaultProps} />)

      await user.type(screen.getByLabelText(/email address/i), 'test@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'mypassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(mockAuthenticate).toHaveBeenCalledOnce()
        expect(mockAuthenticate).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'mypassword',
        })
      })
    })
  })
})
