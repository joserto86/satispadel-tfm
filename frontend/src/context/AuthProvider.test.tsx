import { StrictMode } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getAccessToken, setAccessToken } from '../infraestructure/auth/auth-token'
import type { LoginResponse } from '../infraestructure/auth/auth-definitions'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './auth-context'

const { loginMock, refreshTokenMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  refreshTokenMock: vi.fn(),
}))

vi.mock('../infraestructure/auth/auth-service', () => ({
  default: class MockAuthApiService {
    login = loginMock
    refreshToken = refreshTokenMock
  },
}))

const TOKENS: LoginResponse = {
  accessToken: 'access-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  refreshTokenExpiresAt: '2026-10-27T12:00:00Z',
}

function AuthStateProbe() {
  const { isInitializing, isAuthenticated, login } = useAuth()

  return (
    <>
      <p>{isInitializing ? 'loading' : isAuthenticated ? 'authenticated' : 'anonymous'}</p>
      <button onClick={() => void login({ email: 'player@example.com', password: 'secret' })}>
        Sign in
      </button>
    </>
  )
}

describe('AuthProvider', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  beforeEach(() => {
    loginMock.mockReset()
    refreshTokenMock.mockReset()
    setAccessToken(null)
  })

  it('restores the session using the refresh cookie when it mounts', async () => {
    refreshTokenMock.mockResolvedValueOnce(TOKENS)

    render(
      <StrictMode>
        <AuthProvider>
          <AuthStateProbe />
        </AuthProvider>
      </StrictMode>
    )

    expect(screen.getByText('loading')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByText('authenticated')).toBeInTheDocument()
      expect(getAccessToken()).toBe(TOKENS.accessToken)
    })
    expect(refreshTokenMock).toHaveBeenCalledOnce()
  })

  it('stores the access token and updates the authenticated state after login', async () => {
    refreshTokenMock.mockRejectedValueOnce(new Error('No refresh cookie'))
    loginMock.mockResolvedValueOnce(TOKENS)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()

    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>
    )

    expect(screen.getByText('loading')).toBeInTheDocument()
    await screen.findByText('anonymous')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(screen.getByText('authenticated')).toBeInTheDocument()
      expect(getAccessToken()).toBe(TOKENS.accessToken)
    })
  })

  it('ends the local session when the API reports that refresh failed', async () => {
    refreshTokenMock.mockResolvedValueOnce(TOKENS)

    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>
    )

    await screen.findByText('authenticated')
    await act(async () => {
      window.dispatchEvent(new Event('auth:session-expired'))
    })

    expect(screen.getByText('anonymous')).toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
  })
})
