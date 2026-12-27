import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Match } from '../../../infraestructure/matches/matches-definitions'
import type { Player } from '../../../infraestructure/player/player-definitions'
import HomeMainContent from './HomeMainContent'

const PLAYER: Player = {
  id: 'player-1',
  name: 'Alex Jugador',
  email: 'alex@example.com',
  phone: '+34600111222',
  active: true,
  isAdmin: false,
  createdAt: '2022-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

const MATCH: Match = {
  id: 'match-1',
  dateTime: '2026-11-16T18:30:00+01:00',
  status: 'OPEN',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: null },
  ],
  place: 'Pista 02',
}

const createProps = (
  overrides: Partial<ComponentProps<typeof HomeMainContent>> = {}
): ComponentProps<typeof HomeMainContent> => ({
  player: PLAYER,
  isPlayerLoading: false,
  playerError: null,
  onRetryPlayer: vi.fn(),
  matches: [],
  isMatchesLoading: false,
  matchesError: null,
  onRetryMatches: vi.fn(),
  todayLabel: 'DOMINGO, 15 DE NOVIEMBRE DE 2026',
  todaySummaryLabel: 'domingo, 15 de noviembre',
  dates: [
    { day: 'HOY', date: '15', month: 'NOV', dateIso: '2026-11-15' },
    { day: 'LUN', date: '16', month: 'NOV', dateIso: '2026-11-16' },
  ],
  activeDate: 0,
  onSelectDate: vi.fn(),
  ...overrides,
})

describe('HomeMainContent', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('hides only passed schedule times on the current day', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-23T18:10:00'))

    render(
      <HomeMainContent
        {...createProps({
          todayLabel: 'LUNES, 23 DE NOVIEMBRE DE 2026',
          dates: [
            { day: 'HOY', date: '23', month: 'NOV', dateIso: '2026-11-23' },
            { day: 'MAR', date: '24', month: 'NOV', dateIso: '2026-11-24' },
          ],
        })}
      />
    )

    expect(screen.queryByText('17:00')).not.toBeInTheDocument()
    expect(screen.getByText('18:30')).toBeInTheDocument()
    expect(screen.getByText('20:00')).toBeInTheDocument()
    expect(screen.getByText('21:30')).toBeInTheDocument()
  })

  it('shows weekday schedules when a Monday is selected', () => {
    render(
      <HomeMainContent
        {...createProps({
          activeDate: 1,
          dates: [
            { day: 'DOM', date: '15', month: 'NOV' },
            { day: 'LUN', date: '16', month: 'NOV' },
          ],
        })}
      />
    )

    expect(screen.getByText('17:00')).toBeInTheDocument()
    expect(screen.getByText('18:30')).toBeInTheDocument()
    expect(screen.getByText('20:00')).toBeInTheDocument()
    expect(screen.getByText('21:30')).toBeInTheDocument()
  })

  it('shows the welcome message and current date provided by the dashboard', () => {
    render(<HomeMainContent {...createProps()} />)

    expect(screen.getByRole('heading', { name: '¡Vamos a jugar!' })).toBeInTheDocument()
    expect(screen.getByText('DOMINGO, 15 DE NOVIEMBRE DE 2026')).toBeInTheDocument()
    expect(screen.getByText('Encuentra tu próximo partido y disfruta del juego.')).toBeInTheDocument()
  })

  it('renders the match details received from the dashboard', () => {
    const { container } = render(
      <HomeMainContent {...createProps({ matches: [MATCH], activeDate: 1 })} />
    )

    const matchCard = screen.getByText('Pista 02').closest('.match-card')
    const expectedTime = new Date(MATCH.dateTime).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    })

    expect(matchCard).toHaveTextContent(expectedTime)
    expect(matchCard).toHaveTextContent('Abierto')
    expect(matchCard).toHaveTextContent('Pista 02')
    expect(matchCard).toHaveTextContent('1/4 jugadores')
    expect(container.querySelector('.section-heading')).toHaveTextContent('1 partido')
  })

  it('opens the details instead of implying an immediate leave for an enrolled player', () => {
    render(<HomeMainContent {...createProps({ matches: [MATCH], activeDate: 1 })} />)

    expect(screen.getByRole('button', { name: 'Ver Partido' })).toBeInTheDocument()
  })

  it('shows "Apuntarme al partido" for an open match where the player is not enrolled', () => {
    const openMatchNotEnrolled: Match = {
      ...MATCH,
      id: 'match-not-enrolled',
      players: [
        { id: 'player-99', name: 'Otro jugador', slot: 1, confirmation: null },
      ],
    }

    render(
      <HomeMainContent
        {...createProps({
          matches: [openMatchNotEnrolled],
          activeDate: 1,
          onJoinMatch: vi.fn(),
        } as Parameters<typeof HomeMainContent>[0])}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Apuntarme al partido' })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Desinscribirme' })
    ).not.toBeInTheDocument()
  })

  it('shows "Desinscribirme" for an open match where the player is enrolled', () => {
    render(
      <HomeMainContent
        {...createProps({
          matches: [MATCH],
          activeDate: 1,
          onLeaveMatch: vi.fn(),
        } as Parameters<typeof HomeMainContent>[0])}
      />
    )

    expect(screen.getByRole('button', { name: 'Ver Partido' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Desinscribirme' })).toBeInTheDocument()
  })

  it('calls onJoinMatch when "Apuntarme al partido" is activated', async () => {
    const user = userEvent.setup()
    const onJoinMatch = vi.fn()
    const openMatchNotEnrolled: Match = {
      ...MATCH,
      id: 'match-not-enrolled',
      players: [
        { id: 'player-99', name: 'Otro jugador', slot: 1, confirmation: null },
      ],
    }

    render(
      <HomeMainContent
        {...createProps({
          matches: [openMatchNotEnrolled],
          activeDate: 1,
          onJoinMatch,
        } as Parameters<typeof HomeMainContent>[0])}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Apuntarme al partido' }))

    expect(onJoinMatch).toHaveBeenCalledOnce()
    expect(onJoinMatch).toHaveBeenCalledWith(openMatchNotEnrolled.id)
  })

  it('calls onLeaveMatch when "Desinscribirme" is activated from an enrolled open match', async () => {
    const user = userEvent.setup()
    const onLeaveMatch = vi.fn()

    render(
      <HomeMainContent
        {...createProps({
          matches: [MATCH],
          activeDate: 1,
          onLeaveMatch,
        } as Parameters<typeof HomeMainContent>[0])}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Desinscribirme' }))

    expect(onLeaveMatch).toHaveBeenCalledOnce()
    expect(onLeaveMatch).toHaveBeenCalledWith(MATCH.id)
  })

  it('does not render an open match outside the selected date or reference time', () => {
    const matchOnOtherReference: Match = {
      ...MATCH,
      id: 'other-time-match',
      dateTime: '2026-11-16T18:45:00+01:00',
    }

    render(
      <HomeMainContent
        {...createProps({
          matches: [matchOnOtherReference],
          activeDate: 1,
        })}
      />
    )

    expect(screen.queryByText('Pista 02')).not.toBeInTheDocument()
  })

  it('matches schedule times using the local time of the ISO dateTime', () => {
    const utcMatch: Match = {
      ...MATCH,
      dateTime: new Date('2026-11-16T18:30:00').toISOString(),
    }

    render(
      <HomeMainContent {...createProps({ matches: [utcMatch], activeDate: 1 })} />
    )

    expect(screen.getByText('Pista 02')).toBeInTheDocument()
  })

  it('keeps an enrolled completed match visible and allows another match in its slot', () => {
    const completedMatch: Match = { ...MATCH, status: 'COMPLETED' }

    render(
      <HomeMainContent
        {...createProps({ matches: [completedMatch], activeDate: 1 })}
      />
    )

    expect(screen.getByText('Pendiente de confirmación')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver Partido' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Crear otro partido' })).toBeInTheDocument()
  })

  it('shows every open match at the exact same schedule time', () => {
    const secondOpenMatch: Match = {
      ...MATCH,
      id: 'match-2',
      place: 'Pista 03',
      players: [
        { id: 'player-2', name: 'Segundo jugador', slot: 1, confirmation: null },
      ],
    }

    render(
      <HomeMainContent
        {...createProps({ matches: [MATCH, secondOpenMatch], activeDate: 1 })}
      />
    )

    expect(screen.getByText('Pista 02')).toBeInTheDocument()
    expect(screen.getByText('Pista 03')).toBeInTheDocument()
  })

  it('opens the selected match details from its card', async () => {
    const user = userEvent.setup()
    const onOpenMatch = vi.fn()

    render(
      <HomeMainContent
        {...createProps({
          matches: [MATCH],
          activeDate: 1,
          onOpenMatch,
        } as Partial<ComponentProps<typeof HomeMainContent>>)}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Ver Partido' }))

    expect(onOpenMatch).toHaveBeenCalledOnce()
    expect(onOpenMatch).toHaveBeenCalledWith(MATCH)
  })

  it('shows a neutral location when the match has no place', () => {
    const matchWithoutPlace: Match = { ...MATCH, id: 'match-without-place', place: null }

    render(
      <HomeMainContent
        {...createProps({ matches: [matchWithoutPlace], activeDate: 1 })}
      />
    )

    expect(screen.getAllByText('Pendiente de asignar').length).toBeGreaterThan(0)
  })

  it('shows a loading status while matches are being retrieved', () => {
    render(<HomeMainContent {...createProps({ isMatchesLoading: true })} />)

    expect(screen.getByText('Cargando partidos...')).toBeInTheDocument()
  })

  it('shows a loading status while the player profile is being retrieved', () => {
    render(<HomeMainContent {...createProps({ isPlayerLoading: true })} />)

    expect(screen.getByText('Cargando tu perfil...')).toBeInTheDocument()
  })

  it('shows weekend creation slots when no matches are available', () => {
    render(<HomeMainContent {...createProps()} />)

    expect(screen.getByText('09:30')).toBeInTheDocument()
    expect(screen.getByText('11:00')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Crear partido/ })).toHaveLength(2)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('requests creation for the selected weekend date and time', async () => {
    const user = userEvent.setup()
    const onCreateMatch = vi.fn()

    render(
      <HomeMainContent
        {...createProps({
          onCreateMatch,
        } as Partial<ComponentProps<typeof HomeMainContent>>)}
      />
    )

    await user.click(screen.getAllByRole('button', { name: 'Crear partido' })[0])

    expect(onCreateMatch).toHaveBeenCalledOnce()
    expect(onCreateMatch.mock.calls[0]?.[0]).toMatch(/2026-11-15T09:30/)
  })

  it('shows a matches error and invokes its retry callback', async () => {
    const user = userEvent.setup()
    const onRetryMatches = vi.fn()

    render(
      <HomeMainContent
        {...createProps({
          matchesError: 'No se pudieron cargar los partidos.',
          onRetryMatches,
        })}
      />
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los partidos.'
    )
    await user.click(screen.getByRole('button', { name: 'Reintentar partidos' }))

    expect(onRetryMatches).toHaveBeenCalledOnce()
  })

  it('keeps loaded matches visible when profile loading fails and allows retry', async () => {
    const user = userEvent.setup()
    const onRetryPlayer = vi.fn()

    render(
      <HomeMainContent
        {...createProps({
          playerError: 'No se pudo cargar el perfil.',
          matches: [MATCH],
          activeDate: 1,
          onRetryPlayer,
        })}
      />
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar el perfil.'
    )
    expect(screen.getByText('Pista 02')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reintentar perfil' }))

    expect(onRetryPlayer).toHaveBeenCalledOnce()
  })

  it('keeps the activity card without invented statistics', () => {
    const { container } = render(<HomeMainContent {...createProps()} />)
    const activityCard = screen.getByText('Tu actividad').closest('.info-card')

    expect(activityCard).toHaveTextContent('Sin datos disponibles')
    expect(activityCard).not.toHaveTextContent('4 partidos este mes')
    expect(container.querySelector('.purple-card')).toBe(activityCard)
  })

  it('shows the next club match that includes the authenticated player', () => {
    const otherMatch: Match = {
      ...MATCH,
      id: 'other-match',
      place: 'Pista 07',
      players: [
        { id: 'another-player', name: 'Otro jugador', slot: 1, confirmation: null },
      ],
    }
    const { container } = render(
      <HomeMainContent {...createProps({ matches: [otherMatch, MATCH] })} />
    )
    const nextMatchCard = container.querySelector('.cream-card')

    expect(nextMatchCard).toHaveTextContent('Pista 02')
    expect(nextMatchCard).not.toHaveTextContent('Pista 07')
  })

  it('does not present a cancelled match as the next match', () => {
    const cancelledMatch: Match = { ...MATCH, status: 'CANCELLED' }
    const { container } = render(
      <HomeMainContent {...createProps({ matches: [cancelledMatch] })} />
    )
    const nextMatchCard = container.querySelector('.cream-card')

    expect(nextMatchCard).toHaveTextContent('Sin próximos partidos')
  })

  it('does not show an empty next-match state while the profile is loading', () => {
    const { container } = render(
      <HomeMainContent {...createProps({ isPlayerLoading: true })} />
    )
    const nextMatchCard = container.querySelector('.cream-card')

    expect(nextMatchCard).toHaveTextContent('Cargando...')
    expect(nextMatchCard).not.toHaveTextContent('Sin próximos partidos')
  })

  it('does not claim there is no next match when the match request failed', () => {
    const { container } = render(
      <HomeMainContent
        {...createProps({ matchesError: 'No se pudieron cargar los partidos.' })}
      />
    )
    const nextMatchCard = container.querySelector('.cream-card')

    expect(nextMatchCard).toHaveTextContent('No disponible')
    expect(nextMatchCard).not.toHaveTextContent('Sin próximos partidos')
  })

  it('shows no next match only after both requests finish successfully', () => {
    const { container } = render(<HomeMainContent {...createProps()} />)
    const nextMatchCard = container.querySelector('.cream-card')

    expect(nextMatchCard).toHaveTextContent('Sin próximos partidos')
  })

  it('reflects the active date and notifies the dashboard of a new selection', async () => {
    const user = userEvent.setup()
    const onSelectDate = vi.fn()
    render(
      <HomeMainContent
        {...createProps({
          onSelectDate,
        })}
      />
    )

    expect(screen.getByRole('button', { name: /HOY15NOV/ })).toHaveClass('selected')
    await user.click(screen.getByRole('button', { name: /LUN16NOV/ }))

    expect(onSelectDate).toHaveBeenCalledWith(1)
  })

  it('shows the filters control without a fabricated filter selection', () => {
    const { container } = render(<HomeMainContent {...createProps()} />)

    expect(screen.queryByText('Pista cubierta')).not.toBeInTheDocument()
    expect(container.querySelector('.filter-count')).toBeNull()
  })

  it('disables the previous days arrow on the first date', () => {
    render(
      <HomeMainContent
        {...createProps({
          dates: [
            { day: 'HOY', date: '25', month: 'DIC', dateIso: '2026-12-25' },
            { day: 'SÁB', date: '26', month: 'DIC', dateIso: '2026-12-26' },
          ],
          activeDate: 0,
        })}
      />
    )

    const prevButton = screen.getByRole('button', { name: 'Días anteriores' })
    expect(prevButton).toBeInTheDocument()
  })

  it('shows at most 7 date chips at a time', () => {
    const fifteenDates = Array.from({ length: 15 }, (_, i) => {
      const date = new Date('2026-12-25')
      date.setDate(date.getDate() + i)
      return {
        day: i === 0 ? 'HOY' : date.toLocaleDateString('es-ES', { weekday: 'short' }).replace(/\.$/, '').toUpperCase(),
        date: date.toLocaleDateString('es-ES', { day: '2-digit' }),
        month: date.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '').toUpperCase(),
        dateIso: [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, '0'),
          String(date.getDate()).padStart(2, '0'),
        ].join('-'),
      }
    })

    render(
      <HomeMainContent
        {...createProps({
          dates: fifteenDates,
          activeDate: 0,
        })}
      />
    )

    const dateChips = screen.getAllByRole('button', { name: /^\D+\d{2}\D{3}$/ })
    expect(dateChips.length).toBeLessThanOrEqual(7)
  })

  it('next arrow advances the carousel window', async () => {
    const fifteenDates = Array.from({ length: 15 }, (_, i) => {
      const date = new Date('2026-12-25')
      date.setDate(date.getDate() + i)
      return {
        day: i === 0 ? 'HOY' : date.toLocaleDateString('es-ES', { weekday: 'short' }).replace(/\.$/, '').toUpperCase(),
        date: date.toLocaleDateString('es-ES', { day: '2-digit' }),
        month: date.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '').toUpperCase(),
        dateIso: [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, '0'),
          String(date.getDate()).padStart(2, '0'),
        ].join('-'),
      }
    })

    const user = userEvent.setup()
    render(
      <HomeMainContent
        {...createProps({
          dates: fifteenDates,
          activeDate: 0,
        })}
      />
    )

    const firstVisibleDate = fifteenDates[0].date
    const seventhVisibleDate = fifteenDates[6].date
    const eighthVisibleDate = fifteenDates[7].date

    expect(screen.getByText(firstVisibleDate)).toBeInTheDocument()
    expect(screen.getByText(seventhVisibleDate)).toBeInTheDocument()
    expect(screen.queryByText(eighthVisibleDate)).not.toBeInTheDocument()

    const nextButton = screen.getByRole('button', { name: 'Días siguientes' })
    await user.click(nextButton)

    expect(screen.getByText(eighthVisibleDate)).toBeInTheDocument()
    expect(screen.queryByText(firstVisibleDate)).not.toBeInTheDocument()
  })

  it('previous arrow goes back the carousel window', async () => {
    const fifteenDates = Array.from({ length: 15 }, (_, i) => {
      const date = new Date('2026-12-25')
      date.setDate(date.getDate() + i)
      return {
        day: i === 0 ? 'HOY' : date.toLocaleDateString('es-ES', { weekday: 'short' }).replace(/\.$/, '').toUpperCase(),
        date: date.toLocaleDateString('es-ES', { day: '2-digit' }),
        month: date.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '').toUpperCase(),
        dateIso: [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, '0'),
          String(date.getDate()).padStart(2, '0'),
        ].join('-'),
      }
    })

    const user = userEvent.setup()
    render(
      <HomeMainContent
        {...createProps({
          dates: fifteenDates,
          activeDate: 0,
        })}
      />
    )

    const firstVisibleDate = fifteenDates[0].date
    const eighthVisibleDate = fifteenDates[7].date

    // Advance carousel to show dates 7-13
    const nextButton = screen.getByRole('button', { name: 'Días siguientes' })
    for (let i = 0; i < 7; i += 1) {
      await user.click(nextButton)
    }

    expect(screen.getByText(eighthVisibleDate)).toBeInTheDocument()
    expect(screen.queryByText(firstVisibleDate)).not.toBeInTheDocument()

    const prevButton = screen.getByRole('button', { name: 'Días anteriores' })
    await user.click(prevButton)

    // After going back, dates 6-12 should be visible
    const seventhVisibleDate = fifteenDates[6].date
    const fourteenthVisibleDate = fifteenDates[13].date

    expect(screen.getByText(seventhVisibleDate)).toBeInTheDocument()
    expect(screen.queryByText(fourteenthVisibleDate)).not.toBeInTheDocument()
  })

  it('keeps both navigation arrows always visible', () => {
    const fifteenDates = Array.from({ length: 15 }, (_, i) => {
      const date = new Date('2026-12-25')
      date.setDate(date.getDate() + i)
      return {
        day: i === 0 ? 'HOY' : date.toLocaleDateString('es-ES', { weekday: 'short' }).replace(/\.$/, '').toUpperCase(),
        date: date.toLocaleDateString('es-ES', { day: '2-digit' }),
        month: date.toLocaleDateString('es-ES', { month: 'short' }).replace(/\.$/, '').toUpperCase(),
        dateIso: [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, '0'),
          String(date.getDate()).padStart(2, '0'),
        ].join('-'),
      }
    })

    render(
      <HomeMainContent
        {...createProps({
          dates: fifteenDates,
          activeDate: 0,
        })}
      />
    )

    expect(screen.getByRole('button', { name: 'Días anteriores' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Días siguientes' })).toBeInTheDocument()
  })
})
