import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Dashboard from '../pages/Dashboard'

const onLogout = vi.fn()

beforeEach(() => {
  onLogout.mockReset()
})

describe('Dashboard', () => {
  describe('rendering', () => {
    it('renders a welcome heading with the username', () => {
      render(<Dashboard username="Alice" onLogout={onLogout} />)
      expect(screen.getByRole('heading', { name: /welcome, alice/i })).toBeInTheDocument()
    })

    it('renders the success sub-heading', () => {
      render(<Dashboard username="Alice" onLogout={onLogout} />)
      expect(screen.getByText(/successfully signed in/i)).toBeInTheDocument()
    })

    it('renders the sign out button', () => {
      render(<Dashboard username="Alice" onLogout={onLogout} />)
      expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
    })

    it('renders the avatar with the first character of the username uppercased', () => {
      render(<Dashboard username="john" onLogout={onLogout} />)
      // The avatar div contains the uppercased first letter
      expect(screen.getByText('J')).toBeInTheDocument()
    })

    it('renders the avatar correctly for multi-word names', () => {
      render(<Dashboard username="Admin User" onLogout={onLogout} />)
      expect(screen.getByText('A')).toBeInTheDocument()
    })

    it('includes the username in the heading', () => {
      render(<Dashboard username="Bob" onLogout={onLogout} />)
      expect(screen.getByRole('heading')).toHaveTextContent('Bob')
    })
  })

  describe('logout', () => {
    it('calls onLogout when the sign out button is clicked', async () => {
      const user = userEvent.setup()
      render(<Dashboard username="Alice" onLogout={onLogout} />)
      await user.click(screen.getByRole('button', { name: /sign out/i }))
      expect(onLogout).toHaveBeenCalledOnce()
    })

    it('calls onLogout exactly once when the button is clicked', async () => {
      const user = userEvent.setup()
      render(<Dashboard username="Alice" onLogout={onLogout} />)
      await user.click(screen.getByRole('button', { name: /sign out/i }))
      // The button passes the click event to onLogout; verify it was called once
      expect(onLogout).toHaveBeenCalledOnce()
    })
  })

  describe('different usernames', () => {
    it.each([
      ['Admin User', 'A'],
      ['john doe', 'J'],
      ['Z', 'Z'],
    ])('shows the correct avatar initial for "%s"', (username, expectedInitial) => {
      render(<Dashboard username={username} onLogout={onLogout} />)
      expect(screen.getByText(expectedInitial)).toBeInTheDocument()
    })
  })
})
