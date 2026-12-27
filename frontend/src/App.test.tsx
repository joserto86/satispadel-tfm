import type { AxiosAdapter } from 'axios'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import { AuthContext } from './context/auth-context'
import { apiClient } from './infraestructure/api/http-client'

const PLAYER = {
  playerId: 'player-1',
  name: 'Alex Jugador',
  surname: 'Martínez',
  nickname: 'alex-padel',
  email: 'alex@example.com',
  phone: '+34600111222',
  position: 'right',
  active: true,
  isAdmin: false,
  createdAt: '2022-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

afterEach(() => {
  apiClient.defaults.adapter = undefined
})

describe('App', () => {
  it('shows the session loading state before choosing an authenticated view', () => {
    render(
      <AuthContext.Provider
        value={{
          isInitializing: true,
          isAuthenticated: false,
          login: async () => {},
        }}
      >
        <App />
      </AuthContext.Provider>
    )

    expect(screen.getByRole('status')).toHaveTextContent('Cargando tu sesión...')
    expect(screen.queryByRole('heading', { name: '¡Vamos a jugar!' })).not.toBeInTheDocument()
  })

  it('shows the login form when session initialization ends unauthenticated', () => {
    render(
      <AuthContext.Provider
        value={{
          isInitializing: false,
          isAuthenticated: false,
          login: async () => {},
        }}
      >
        <App />
      </AuthContext.Provider>
    )

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '¡Vamos a jugar!' })).not.toBeInTheDocument()
  })

  it('renders the home dashboard when the session is authenticated', async () => {
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(
      <AuthContext.Provider
        value={{
          isInitializing: false,
          isAuthenticated: true,
          login: async () => {},
        }}
      >
        <App />
      </AuthContext.Provider>
    )

    expect(await screen.findByRole('heading', { name: '¡Vamos a jugar!' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Navegación móvil' })).toBeInTheDocument()
  })
})
