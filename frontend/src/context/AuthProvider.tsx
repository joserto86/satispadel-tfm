import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import AuthApiService from '../infraestructure/auth/auth-service'
import {
  AUTH_SESSION_EXPIRED_EVENT,
  setAccessToken,
} from '../infraestructure/auth/auth-token'
import type { LoginRequest, LoginResponse } from '../infraestructure/auth/auth-definitions'
import { AuthContext, type AuthContextValue } from './auth-context'

const authService = new AuthApiService()
let sessionRefresh: Promise<LoginResponse> | null = null

function refreshSession(): Promise<LoginResponse> {
  if (!sessionRefresh) {
    sessionRefresh = authService.refreshToken().finally(() => {
      sessionRefresh = null
    })
  }

  return sessionRefresh
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isInitializing, setIsInitializing] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    let active = true

    refreshSession()
      .then((response) => {
        if (!active) return
        setAccessToken(response.accessToken, response.tokenType)
        setIsAuthenticated(true)
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error('Session restoration failed:', error)
      })
      .finally(() => {
        if (active) setIsInitializing(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleSessionExpired = () => {
      setAccessToken(null)
      setIsAuthenticated(false)
    }

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired)

    return () => {
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired)
    }
  }, [])

  const login = useCallback(async (credentials: LoginRequest) => {
    const response = await authService.login(credentials)
    setAccessToken(response.accessToken, response.tokenType)
    setIsAuthenticated(true)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch (error: unknown) {
      console.error('Logout failed:', error)
    } finally {
      setAccessToken(null)
      setIsAuthenticated(false)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ isInitializing, isAuthenticated, login, logout }),
    [isInitializing, isAuthenticated, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
