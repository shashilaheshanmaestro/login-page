export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  name: string
}

export interface AuthResult {
  success: boolean
  user?: AuthUser
  error?: string
}

/**
 * Mock user database — FOR DEVELOPMENT / DEMO USE ONLY.
 * Passwords are stored in plain text here intentionally because this is a
 * client-side mock. A real application must NEVER store plain-text passwords;
 * use a backend with proper hashing (e.g. bcrypt) instead.
 */
const MOCK_USERS: Array<AuthUser & { password: string }> = [
  {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    password: 'password123',
  },
  {
    id: '2',
    email: 'user@example.com',
    name: 'John Doe',
    password: 'secret456',
  },
]

/**
 * Simulates an async authentication request.
 * In a real app this would call an API endpoint.
 */
export async function authenticate(
  credentials: LoginCredentials,
): Promise<AuthResult> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 800))

  const match = MOCK_USERS.find(
    (u) =>
      u.email.toLowerCase() === credentials.email.toLowerCase() &&
      u.password === credentials.password,
  )

  if (match) {
    const { password: _pw, ...user } = match
    return { success: true, user }
  }

  return {
    success: false,
    error: 'Invalid email or password. Please try again.',
  }
}
