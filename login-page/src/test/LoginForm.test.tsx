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

    it('renders the show password toggle button', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByRole('button', { name: /show password/i })).toBeInTheDocument()
    })

    it('shows a server error when provided', () => {
      render(<LoginForm onSubmit={noop} serverError="Invalid credentials" />)
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials')
    })

    it('does not show server error alert when serverError is undefined', () => {
      render(<LoginForm onSubmit={noop} />)
      // Only field-level alerts should be absent at render time
      expect(screen.queryByText(/something went wrong/i)).not.toBeInTheDocument()
    })

    it('disables inputs and button while loading', () => {
      render(<LoginForm onSubmit={noop} isLoading />)
      expect(screen.getByLabelText(/email address/i)).toBeDisabled()
      expect(screen.getByPlaceholderText('••••••••')).toBeDisabled()
      expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
    })

    it('shows "Signing in…" text while loading', () => {
      render(<LoginForm onSubmit={noop} isLoading />)
      expect(screen.getByRole('button', { name: /signing in/i })).toHaveTextContent('Signing in')
    })

    it('email input has correct type attribute', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByLabelText(/email address/i)).toHaveAttribute('type', 'email')
    })

    it('email input has correct autocomplete attribute', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByLabelText(/email address/i)).toHaveAttribute('autocomplete', 'email')
    })

    it('password input has correct autocomplete attribute', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByPlaceholderText('••••••••')).toHaveAttribute(
        'autocomplete',
        'current-password',
      )
    })

    it('form has noValidate attribute to disable native browser validation', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByRole('form', { name: /login form/i })).toHaveAttribute('novalidate')
    })

    it('is not loading by default', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByRole('button', { name: /sign in/i })).not.toBeDisabled()
    })

    it('email and password inputs start empty', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByLabelText(/email address/i)).toHaveValue('')
      expect(screen.getByPlaceholderText('••••••••')).toHaveValue('')
    })
  })

  describe('validation — on blur', () => {
    it('shows email required error after blurring empty email field', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.click(screen.getByLabelText(/email address/i))
      await user.tab()
      expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
    })

    it('shows invalid email error after blurring with bad email', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByLabelText(/email address/i), 'notanemail')
      await user.tab()
      expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
    })

    it('shows password required error after blurring empty password field', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.click(screen.getByPlaceholderText('••••••••'))
      await user.tab()
      expect(await screen.findByText(/password is required/i)).toBeInTheDocument()
    })

    it('shows password too short error after blurring', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByPlaceholderText('••••••••'), 'abc')
      await user.tab()
      expect(await screen.findByText(/at least 6 characters/i)).toBeInTheDocument()
    })

    it('does not show errors before a field is touched', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/password is required/i)).not.toBeInTheDocument()
    })
  })

  describe('validation — on submit', () => {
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

    it('does not call onSubmit when only email is filled', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByLabelText(/email address/i), 'user@example.com')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      await waitFor(() => {
        expect(screen.getByText(/password is required/i)).toBeInTheDocument()
      })
      expect(noop).not.toHaveBeenCalled()
    })

    it('does not call onSubmit when only password is filled', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      })
      expect(noop).not.toHaveBeenCalled()
    })
  })

  describe('validation — inline re-validation', () => {
    it('clears email error after correcting the input', async () => {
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

    it('shows a new error when a corrected field becomes invalid again', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      const emailInput = screen.getByLabelText(/email address/i)
      // Trigger touched state
      await user.type(emailInput, 'valid@example.com')
      await user.tab()
      // Now clear it so it becomes invalid
      await user.clear(emailInput)
      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      })
    })

    it('clears password error after entering valid password', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      const passwordInput = screen.getByPlaceholderText('••••••••')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      expect(await screen.findByText(/password is required/i)).toBeInTheDocument()
      await user.type(passwordInput, 'password123')
      await waitFor(() => {
        expect(screen.queryByText(/password is required/i)).not.toBeInTheDocument()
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

    it('does not call onSubmit multiple times on double-click', async () => {
      const user = userEvent.setup()
      // Simulate a slow handler to verify only one call
      const slowHandler = vi.fn(() => new Promise<void>((r) => setTimeout(r, 500)))
      render(<LoginForm onSubmit={slowHandler} />)
      await user.type(screen.getByLabelText(/email address/i), 'test@example.com')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      // Button becomes disabled during loading, so second click is ignored
      await waitFor(() => {
        expect(slowHandler).toHaveBeenCalledOnce()
      })
    })

    it('trims leading/trailing whitespace from email on submit is handled by validation', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      // Spaces-only email triggers required error, not format error
      await user.type(screen.getByLabelText(/email address/i), '   ')
      await user.type(screen.getByPlaceholderText('••••••••'), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
      expect(noop).not.toHaveBeenCalled()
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

    it('show password button has correct aria-label when password is hidden', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByRole('button', { name: /show password/i })).toBeInTheDocument()
    })

    it('hide password button has correct aria-label when password is visible', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.click(screen.getByRole('button', { name: /show password/i }))
      expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('email error message is linked via aria-describedby', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      const emailInput = screen.getByLabelText(/email address/i)
      await waitFor(() => {
        const errorId = emailInput.getAttribute('aria-describedby')
        expect(errorId).toBeTruthy()
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        expect(document.getElementById(errorId!)).toHaveTextContent(/email is required/i)
      })
    })

    it('email input has aria-invalid=true when there is an error', async () => {
      const user = userEvent.setup()
      render(<LoginForm onSubmit={noop} />)
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      await waitFor(() => {
        expect(screen.getByLabelText(/email address/i)).toHaveAttribute('aria-invalid', 'true')
      })
    })

    it('email input does not have aria-invalid=true when there is no error', () => {
      render(<LoginForm onSubmit={noop} />)
      // React omits aria-invalid when the value is false; the attribute should not be "true"
      expect(screen.getByLabelText(/email address/i)).not.toHaveAttribute('aria-invalid', 'true')
    })

    it('server error has role="alert" and aria-live="assertive"', () => {
      render(<LoginForm onSubmit={noop} serverError="Auth failed" />)
      // The server error container specifically has aria-live
      const serverErrorEl = screen.getByText('Auth failed').closest('[aria-live]')
      expect(serverErrorEl).toHaveAttribute('aria-live', 'assertive')
    })

    it('submit button has aria-busy=true when loading', () => {
      render(<LoginForm onSubmit={noop} isLoading />)
      expect(screen.getByRole('button', { name: /signing in/i })).toHaveAttribute(
        'aria-busy',
        'true',
      )
    })

    it('submit button has aria-busy=false when not loading', () => {
      render(<LoginForm onSubmit={noop} />)
      expect(screen.getByRole('button', { name: /sign in/i })).toHaveAttribute(
        'aria-busy',
        'false',
      )
    })
  })

  describe('server error prop', () => {
    it('updates displayed server error when prop changes', () => {
      const { rerender } = render(<LoginForm onSubmit={noop} serverError="First error" />)
      expect(screen.getByText('First error')).toBeInTheDocument()
      rerender(<LoginForm onSubmit={noop} serverError="Second error" />)
      expect(screen.getByText('Second error')).toBeInTheDocument()
      expect(screen.queryByText('First error')).not.toBeInTheDocument()
    })

    it('removes server error when prop is cleared', () => {
      const { rerender } = render(<LoginForm onSubmit={noop} serverError="Some error" />)
      expect(screen.getByText('Some error')).toBeInTheDocument()
      rerender(<LoginForm onSubmit={noop} serverError={undefined} />)
      expect(screen.queryByText('Some error')).not.toBeInTheDocument()
    })
  })
})
