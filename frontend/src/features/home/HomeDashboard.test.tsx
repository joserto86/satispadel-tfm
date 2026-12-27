import type { AxiosAdapter } from 'axios'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../infraestructure/api/http-client'
import HomeDashboard from './HomeDashboard'

const PLAYER = {
  id: 'player-1',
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

const TODAY_AT_2130 = new Date()
TODAY_AT_2130.setHours(21, 30, 0, 0)
const offsetMinutes = -TODAY_AT_2130.getTimezoneOffset()
const offsetSign = offsetMinutes >= 0 ? '+' : '-'
const offsetHours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, '0')
const offsetRemainder = String(Math.abs(offsetMinutes) % 60).padStart(2, '0')
const TODAY_2130_ISO = `${TODAY_AT_2130.getFullYear()}-${String(TODAY_AT_2130.getMonth() + 1).padStart(2, '0')}-${String(TODAY_AT_2130.getDate()).padStart(2, '0')}T21:30:00${offsetSign}${offsetHours}:${offsetRemainder}`

const MATCH = {
  id: 'match-1',
  dateTime: TODAY_2130_ISO,
  status: 'OPEN',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, decision: null },
  ],
  place: 'Pista 02',
}

describe('HomeDashboard', () => {
  afterEach(() => {
    apiClient.defaults.adapter = undefined
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('requests the player profile and club matches when mounted', async () => {
    const requestUrls: string[] = []
    const adapter: AxiosAdapter = async (config) => {
      requestUrls.push(config.url ?? '')

      return {
        data: config.url === '/players/me' ? PLAYER : { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    await waitFor(() => {
      expect(requestUrls).toContain('/players/me')
      expect(requestUrls).toContain('/matches')
    })
  })

  it('connects API profile and match data to the dashboard regions', async () => {
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [MATCH] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    expect(await screen.findByText('Partidos disponibles')).toBeInTheDocument()
    expect(screen.getByText('Alex Jugador', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir mi perfil' })).toHaveTextContent('AJ')
  })

  it('does not render match details unless a match exactly matches the selected schedule', async () => {
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [MATCH] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    expect(await screen.findByRole('button', { name: 'Abrir mi perfil' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Detalle del partido' })).not.toBeInTheDocument()
  })

  it('keeps successfully loaded matches visible when the profile request fails', async () => {
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') throw new Error('Profile unavailable')

      return {
        data: { items: [MATCH] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    expect(await screen.findByText('Partidos disponibles')).toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar el perfil.'
    )
  })

  it('keeps the successfully loaded profile visible when the matches request fails', async () => {
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/matches') throw new Error('Matches unavailable')

      return {
        data: PLAYER,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    expect(await screen.findByText('Alex Jugador', { selector: 'strong' })).toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los partidos.'
    )
  })

  it('keeps the header and both menus synchronized after selecting a tab', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    const { container } = render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mis partidos' }))

    expect(container.querySelector('.breadcrumb')).toHaveTextContent('Mis partidos')
    expect(screen.getAllByRole('button', { name: 'Mis partidos' })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Mis partidos' })[0]).toHaveClass('active')
    expect(screen.getAllByRole('button', { name: 'Mis partidos' })[1]).toHaveClass('active')
  })

  it('shows the profile when the header avatar is activated', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    await user.click(screen.getByRole('button', { name: 'Abrir mi perfil' }))

    expect(await screen.findByRole('heading', { name: 'Editar perfil' })).toBeInTheDocument()
  })

  it('opens the profile from the mobile navigation', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mi perfil' }))

    expect(await screen.findByRole('heading', { name: 'Editar perfil' })).toBeInTheDocument()
  })

  it('opens the profile from the desktop sidebar', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const sidebarNav = screen.getByRole('navigation', { name: 'Navegación principal' })
    await user.click(within(sidebarNav).getByRole('button', { name: 'Mi perfil' }))

    expect(await screen.findByRole('heading', { name: 'Editar perfil' })).toBeInTheDocument()
  })

  it('returns to the dashboard when Inicio is selected from the profile', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mi perfil' }))
    await screen.findByRole('heading', { name: 'Editar perfil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Inicio' }))

    expect(await screen.findByRole('heading', { name: '¡Vamos a jugar!' })).toBeInTheDocument()
  })

  it('shows the profile loading error and retry action after the player request fails', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') throw new Error('Profile unavailable')

      return {
        data: { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    await user.click(screen.getByRole('button', { name: 'Abrir mi perfil' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar el perfil.'
    )
    expect(screen.getByRole('button', { name: 'Reintentar perfil' })).toBeInTheDocument()
  })

  it('saves profile changes through the API and refreshes the header player', async () => {
    const user = userEvent.setup()
    let updateBody: unknown
    const updatedPlayer = { ...PLAYER, name: 'Alex Nuevo' }
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me' && config.method === 'patch') {
        updateBody =
          typeof config.data === 'string' ? JSON.parse(config.data) : config.data

        return {
          data: updatedPlayer,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      return {
        data: config.url === '/players/me' ? PLAYER : { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    await user.click(screen.getByRole('button', { name: 'Abrir mi perfil' }))
    const nameInput = await screen.findByLabelText('Nombre')
    await user.clear(nameInput)
    await user.type(nameInput, 'Alex Nuevo')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => expect(updateBody).toEqual({ name: 'Alex Nuevo' }))
    expect(await screen.findByRole('button', { name: 'Cambios guardados' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir mi perfil' })).toHaveTextContent('AN')
  })

  it('shows an update error without announcing a successful save', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => {
      if (config.method === 'patch') throw new Error('Update unavailable')

      return {
        data: config.url === '/players/me' ? PLAYER : { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    await user.click(screen.getByRole('button', { name: 'Abrir mi perfil' }))
    const nameInput = await screen.findByLabelText('Nombre')
    await user.clear(nameInput)
    await user.type(nameInput, 'Alex Nuevo')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron guardar los cambios.'
    )
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument()
  })

  it('retries only the failed matches request', async () => {
    const user = userEvent.setup()
    let matchesRequests = 0
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/matches') {
        matchesRequests += 1
        if (matchesRequests === 1) throw new Error('Matches unavailable')

        return {
          data: { items: [MATCH] },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      return {
        data: PLAYER,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    await screen.findByText('No se pudieron cargar los partidos.')
    await user.click(screen.getByRole('button', { name: 'Reintentar partidos' }))

    expect(await screen.findByText('Partidos disponibles')).toBeInTheDocument()
    expect(matchesRequests).toBe(2)
  })

  it('retries only the failed profile request', async () => {
    const user = userEvent.setup()
    let profileRequests = 0
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        profileRequests += 1
        if (profileRequests === 1) throw new Error('Profile unavailable')

        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      return {
        data: { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    await screen.findByText('No se pudo cargar el perfil.')
    await user.click(screen.getByRole('button', { name: 'Reintentar perfil' }))

    expect(await screen.findByText('Alex Jugador', { selector: 'strong' })).toBeInTheDocument()
    expect(profileRequests).toBe(2)
  })

  it('connects the header menu control to the sidebar open state', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    const { container } = render(<HomeDashboard />)

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))

    expect(container.querySelector('aside.sidebar')).toHaveClass('sidebar-open')
  })

  it('connects the header theme control to the dashboard shell', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    const { container } = render(<HomeDashboard />)

    await user.click(screen.getByRole('button', { name: 'Cambiar tema' }))

    expect(container.querySelector('main.app-shell')).toHaveClass('dark-shell')
  })

  it('updates the selected date through the main content callback', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    const nextDateButton = dateButtons[3]
    await user.click(nextDateButton)

    expect(nextDateButton).toHaveClass('date-chip')
  })

  it('confirms successful match creation and refreshes the home match list', async () => {
    const user = userEvent.setup()
    let createdMatch: typeof MATCH | undefined
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      if (config.url === '/matches' && config.method === 'post') {
        const requestBody =
          typeof config.data === 'string' ? JSON.parse(config.data) : config.data
        createdMatch = {
          ...MATCH,
          id: 'created-match',
          dateTime: requestBody.dateTime,
          players: [
            {
              id: PLAYER.id,
              name: PLAYER.name,
              slot: 1,
              decision: null,
            },
          ],
        }

        return {
          data: createdMatch,
          status: 201,
          statusText: 'Created',
          headers: {},
          config,
        }
      }

      return {
        data: { items: createdMatch ? [createdMatch] : [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    await user.click(dateButtons[2])
    const createButtons = await screen.findAllByRole('button', { name: 'Crear partido' })
    await user.click(createButtons[0])

    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    expect(screen.getByText('Partido creado')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Aceptar' }))
    expect(await screen.findByText('1/4 jugadores')).toBeInTheDocument()
  })

  it('shows the created match before the follow-up list request completes', async () => {
    const user = userEvent.setup()
    let createdMatch: typeof MATCH | undefined
    let matchesRequests = 0
    let releaseRefresh: (() => void) | undefined
    const refreshPending = new Promise<void>((resolve) => {
      releaseRefresh = resolve
    })
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      if (config.url === '/matches' && config.method === 'post') {
        const requestBody =
          typeof config.data === 'string' ? JSON.parse(config.data) : config.data
        createdMatch = {
          ...MATCH,
          id: 'created-match',
          dateTime: requestBody.dateTime,
          players: [
            { id: PLAYER.id, name: PLAYER.name, slot: 1, decision: null },
          ],
        }
        return {
          data: createdMatch,
          status: 201,
          statusText: 'Created',
          headers: {},
          config,
        }
      }

      matchesRequests += 1
      if (matchesRequests > 1) await refreshPending

      return {
        data: { items: createdMatch ? [createdMatch] : [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    await user.click(dateButtons[2])
    await user.click((await screen.findAllByRole('button', { name: 'Crear partido' }))[0])
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Aceptar' }))

    const createdCardVisible = screen.queryByText('Pista 02') !== null
    await act(async () => {
      releaseRefresh?.()
    })
    expect(createdCardVisible).toBe(true)
  })

  it('shows a match creation error without announcing success', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      if (config.url === '/matches' && config.method === 'post') {
        throw new Error('Creation unavailable')
      }

      return {
        data: { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    await user.click(dateButtons[2])
    await user.click((await screen.findAllByRole('button', { name: 'Crear partido' }))[0])

    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    expect(screen.getByText('No se pudo crear el partido.')).toBeInTheDocument()
    expect(screen.queryByText('Partido creado')).not.toBeInTheDocument()
  })

  it('disables match creation and shows progress while the request is pending', async () => {
    const user = userEvent.setup()
    let releaseCreation: (() => void) | undefined
    let createdMatch: typeof MATCH | undefined
    const creationPending = new Promise<void>((resolve) => {
      releaseCreation = resolve
    })
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      if (config.url === '/matches' && config.method === 'post') {
        const requestBody =
          typeof config.data === 'string' ? JSON.parse(config.data) : config.data
        await creationPending
        createdMatch = { ...MATCH, id: 'created-match', dateTime: requestBody.dateTime }

        return {
          data: createdMatch,
          status: 201,
          statusText: 'Created',
          headers: {},
          config,
        }
      }

      return {
        data: { items: createdMatch ? [createdMatch] : [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    await user.click(dateButtons[2])
    const createButtons = await screen.findAllByRole('button', { name: 'Crear partido' })
    await user.click(createButtons[0])

    const progressButtons = screen.getAllByRole('button', { name: 'Creando...' })
    expect(progressButtons.every((button) => button.disabled)).toBe(true)
    releaseCreation?.()
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    expect(screen.getByText('Partido creado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aceptar' })).toBeInTheDocument()
  })

  it('confirms a successful match join and refreshes its player count', async () => {
    const user = userEvent.setup()
    const matchDate = new Date()
    matchDate.setDate(matchDate.getDate() + 1)
    // Asegurar día laborable para que 17:00 sea un horario válido del calendario
    while (matchDate.getDay() === 0 || matchDate.getDay() === 6) {
      matchDate.setDate(matchDate.getDate() + 1)
    }
    matchDate.setHours(17, 0, 0, 0)
    const dateIso = [
      matchDate.getFullYear(),
      String(matchDate.getMonth() + 1).padStart(2, '0'),
      String(matchDate.getDate()).padStart(2, '0'),
    ].join('-')
    const offsetMinutes = -matchDate.getTimezoneOffset()
    const offsetSign = offsetMinutes >= 0 ? '+' : '-'
    const offsetHours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, '0')
    const offsetRemainder = String(Math.abs(offsetMinutes) % 60).padStart(2, '0')
    const matchDateTime = `${dateIso}T17:00:00${offsetSign}${offsetHours}:${offsetRemainder}`
    let hasJoined = false
    let matchesRequests = 0
    let releaseRefresh: (() => void) | undefined
    const refreshPending = new Promise<void>((resolve) => {
      releaseRefresh = resolve
    })
    const match = {
      ...MATCH,
      dateTime: matchDateTime,
      players: [
        { id: 'opponent-1', name: 'Otro jugador', slot: 1, decision: null },
      ],
    }
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      if (config.url === '/matches/match-1/players' && config.method === 'post') {
        hasJoined = true
        return {
          data: {
            matchId: 'match-1',
            playerId: PLAYER.id,
            slot: 2,
            matchStatus: 'OPEN',
            decision: null,
          },
          status: 201,
          statusText: 'Created',
          headers: {},
          config,
        }
      }

      matchesRequests += 1
      if (matchesRequests > 1) await refreshPending

      return {
        data: {
          items: [
            hasJoined
              ? {
                  ...match,
                  players: [
                    ...match.players,
                    {
                      id: PLAYER.id,
                      name: PLAYER.name,
                      slot: 2,
                      decision: null,
                    },
                  ],
                }
              : match,
          ],
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    const matchDay = String(matchDate.getDate())
    const targetButton = dateButtons.find(btn => {
      const strong = btn.querySelector('strong')
      return strong && strong.textContent === matchDay
    })
    await user.click(targetButton)
    await user.click(await screen.findByRole('button', { name: 'Apuntarme al partido' }))

    expect(await screen.findByText('Te has apuntado al partido.')).toBeInTheDocument()
    const playerCountUpdated = screen.queryByText('2/4 jugadores') !== null
    await act(async () => {
      releaseRefresh?.()
    })
    expect(playerCountUpdated).toBe(true)
  })

  it('removes a match from home after its only player leaves', async () => {
    const user = userEvent.setup()
    const matchDate = new Date()
    matchDate.setDate(matchDate.getDate() + 1)
    // Asegurar día laborable para que 17:00 sea un horario válido del calendario
    while (matchDate.getDay() === 0 || matchDate.getDay() === 6) {
      matchDate.setDate(matchDate.getDate() + 1)
    }
    matchDate.setHours(17, 0, 0, 0)
    const dateIso = [
      matchDate.getFullYear(),
      String(matchDate.getMonth() + 1).padStart(2, '0'),
      String(matchDate.getDate()).padStart(2, '0'),
    ].join('-')
    const offsetMinutes = -matchDate.getTimezoneOffset()
    const offsetSign = offsetMinutes >= 0 ? '+' : '-'
    const offsetHours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, '0')
    const offsetRemainder = String(Math.abs(offsetMinutes) % 60).padStart(2, '0')
    const match = {
      ...MATCH,
      dateTime: `${dateIso}T17:00:00${offsetSign}${offsetHours}:${offsetRemainder}`,
    }
    let hasLeft = false
    let deleteRequests = 0
    let matchesRequests = 0
    let releaseRefresh: (() => void) | undefined
    const refreshPending = new Promise<void>((resolve) => {
      releaseRefresh = resolve
    })
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === '/players/me') {
        return {
          data: PLAYER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      }

      if (config.url === '/matches/match-1/players' && config.method === 'delete') {
        hasLeft = true
        deleteRequests += 1
        return {
          data: null,
          status: 204,
          statusText: 'No Content',
          headers: {},
          config,
        }
      }

      matchesRequests += 1
      if (matchesRequests > 1) await refreshPending

      return {
        data: { items: hasLeft ? [] : [match] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const dateButtons = within(screen.getByLabelText('Seleccionar fecha')).getAllByRole('button')
    const matchDay = String(matchDate.getDate())
    const targetButton = dateButtons.find(btn => {
      const strong = btn.querySelector('strong')
      return strong && strong.textContent === matchDay
    })
    await user.click(targetButton)
    await user.click(await screen.findByRole('button', { name: 'Ver Partido' }))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Desinscribirme' }))

    await waitFor(() => expect(deleteRequests).toBe(1))

    const matchRemoved = screen.queryByText('Pista 02') === null
    await act(async () => {
      releaseRefresh?.()
    })
    expect(matchRemoved).toBe(true)
  })

  it('shows enrolled matches when Mis partidos is selected from the menus', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [MATCH] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    const { container } = render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mis partidos' }))

    expect(container.querySelector('.breadcrumb')).toHaveTextContent('Mis partidos')
    expect(screen.getAllByRole('button', { name: 'Mis partidos' })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Mis partidos' })[0]).toHaveClass('active')
    expect(screen.getAllByRole('button', { name: 'Mis partidos' })[1]).toHaveClass('active')
  })

  it('shows enrolled matches data when Mis partidos tab is selected', async () => {
    const user = userEvent.setup()
    const futureMatch = {
      ...MATCH,
      dateTime: '2030-01-15T20:00:00+01:00',
    }
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [futureMatch] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mis partidos' }))

    await waitFor(() => expect(screen.getByText('Pista 02')).toBeInTheDocument())
    expect(screen.getByText('Abierto')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Desinscribirme' })).toBeInTheDocument()
  })

  it('shows empty state when there are no enrolled matches', async () => {
    const user = userEvent.setup()
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mis partidos' }))

    await waitFor(() =>
      expect(screen.getByText('No tienes partidos inscritos.')).toBeInTheDocument()
    )
  })

  it('opens the match detail modal when "Ver partido" is activated from Mis partidos', async () => {
    const user = userEvent.setup()
    const futureMatch = {
      ...MATCH,
      dateTime: '2030-01-15T20:00:00+01:00',
    }
    const adapter: AxiosAdapter = async (config) => ({
      data: config.url === '/players/me' ? PLAYER : { items: [futureMatch] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })

    apiClient.defaults.adapter = adapter
    render(<HomeDashboard />)

    const bottomNav = screen.getByRole('navigation', { name: 'Navegación móvil' })
    await user.click(within(bottomNav).getByRole('button', { name: 'Mis partidos' }))

    await waitFor(() => expect(screen.getByText('Pista 02')).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Ver partido' }))

    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    const dialog = screen.getByRole('dialog')
    expect(
      screen.getByRole('heading', { name: 'Detalle del partido' })
    ).toBeInTheDocument()
    expect(within(dialog).getByText('Desinscribirme')).toBeInTheDocument()
  })
})
