import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from '../components/LoginForm'

const noop = vi.fn()

beforeEach(() => {
  noop.mockReset()
})

describe('LoginForm', () => {
  describe('rendering', () => {
    it('renders email and password inputs', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    })

    it('renders the sign in button', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('shows a server error when provided', () => {
      render(<LoginForm onSubmit={noop} serverError="Invalid credentials" />)
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials')
    })

    it('disables inputs and button while loading', () => {
      render(<LoginForm onSubmit={noop} isLoading />)
      expect(screen.getByLabelText(/email address/i)).toBeDisabled()
      expect(screen.getByPlaceholderText('••••••••')).toBeDisabled()
      expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
    })
  })

  describe('validation', () => {
    it('shows required errors on empty submit', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
      expect(await screen.findByText(/password is required/i)).toBeInTheDocument()
      expect(noop).not.toHaveBeenCalled()
    })

    it('shows an error for invalid email format', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByLabelText(/email address/i), 'notanemail')
      await user.tab()
      expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
    })

    it('shows an error when password is too short', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByPlaceholderText('••••••••'), 'abc')
      await user.tab()
      expect(await screen.findByText(/at least 6 characters/i)).toBeInTheDocument()
    })

    it('clears field error after correcting input', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      const emailInput = screen.getByLabelText(/email address/i)
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
      await user.type(emailInput, 'valid@example.com')
      await waitFor(() => {
        expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument()
      })
    })
  })

  describe('submission', () => {
    it('calls onSubmit with email and password when form is valid', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByLabelText(/email address/i), 'test@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      await waitFor(() => {
        expect(noop).toHaveBeenCalledOnce()
        expect(noop).toHaveBeenCalledWith('test@example.com', 'password123')
      })
    })
  })

  describe('password toggle', () => {
    it('toggles password visibility', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      const passwordInput = screen.getByPlaceholderText('••••••••')
      expect(passwordInput).toHaveAttribute('type', 'password')
      await user.click(screen.getByRole('button', { name: /show password/i }))
      expect(passwordInput).toHaveAttribute('type', 'text')
      await user.click(screen.getByRole('button', { name: /hide password/i }))
      expect(passwordInput).toHaveAttribute('type', 'password')
    })
  })
})
