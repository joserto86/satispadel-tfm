import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Match } from '../../../../infraestructure/matches/matches-definitions'
import type { Player } from '../../../../infraestructure/player/player-definitions'
import MyMatches from './MyMatches'

const PLAYER: Player = {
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

const enrolledMatch: Match = {
  id: 'match-1',
  dateTime: '2026-12-25T18:30:00+01:00',
  status: 'OPEN',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: null },
    { id: 'player-2', name: 'Otro jugador', slot: 2, confirmation: null },
  ],
  place: 'Pista 01',
}

const completedMatch: Match = {
  id: 'match-2',
  dateTime: '2026-12-26T17:00:00+01:00',
  status: 'COMPLETED',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: 'CONFIRMED' },
  ],
  place: 'Pista 02',
}

const confirmedMatch: Match = {
  id: 'match-3',
  dateTime: '2026-12-27T20:00:00+01:00',
  status: 'OPEN',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: null },
  ],
  place: null,
}

const completedPendingMatch: Match = {
  id: 'match-4',
  dateTime: '2026-12-28T20:00:00+01:00',
  status: 'COMPLETED',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: null },
  ],
  place: 'Pista 05',
}

const cancelledFutureMatch: Match = {
  id: 'match-5',
  dateTime: '2026-12-29T19:00:00+01:00',
  status: 'CANCELLED',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: null },
    { id: 'player-2', name: 'Otro jugador', slot: 2, confirmation: null },
  ],
  place: 'Pista 03',
}

const cancelledPastMatch: Match = {
  id: 'match-6',
  dateTime: '2026-12-10T19:00:00+01:00',
  status: 'CANCELLED',
  players: [
    { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: null },
  ],
  place: 'Pista 04',
}

const baseProps = {
  player: PLAYER,
  myMatches: [enrolledMatch],
  isMyMatchesLoading: false,
  myMatchesError: null,
  onRetryMyMatches: vi.fn(),
  onLeaveMatch: vi.fn(),
  onConfirmMatch: vi.fn(),
  onDeclineMatch: vi.fn(),
}

describe('MyMatches', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('renders only matches where the enrolled player is inscribed', () => {
    const otherPlayerMatch: Match = {
      ...completedMatch,
      id: 'other-match',
      players: [{ id: 'player-99', name: 'Otro', slot: 1, confirmation: null }],
    }

    render(<MyMatches {...baseProps} myMatches={[enrolledMatch, otherPlayerMatch]} />)

    expect(screen.getByText('Pista 01')).toBeInTheDocument()
    expect(screen.queryByText('Pista 02')).not.toBeInTheDocument()
  })

  it('shows cancelled matches when they are future', () => {
    render(<MyMatches {...baseProps} myMatches={[cancelledFutureMatch]} />)

    expect(screen.getByText('Pista 03')).toBeInTheDocument()
    expect(screen.getByText('Cancelado')).toBeInTheDocument()
  })

  it('does not show cancelled matches when they are past', () => {
    render(<MyMatches {...baseProps} myMatches={[cancelledPastMatch]} />)

    expect(screen.queryByText('Pista 04')).not.toBeInTheDocument()
    expect(screen.getByText('No tienes partidos inscritos.')).toBeInTheDocument()
  })

  it('does not show "Confirmar" nor "Rechazar" when the match is cancelled', () => {
    render(<MyMatches {...baseProps} myMatches={[cancelledFutureMatch]} />)

    expect(screen.getByText('Pista 03')).toBeInTheDocument()
    expect(screen.getByText('Cancelado')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Rechazar' })).not.toBeInTheDocument()
  })

  it('shows match information: date, time, status, place and players', () => {
    render(<MyMatches {...baseProps} />)

    expect(screen.getByText('Pista 01')).toBeInTheDocument()
    expect(screen.getByText('Abierto')).toBeInTheDocument()
    expect(screen.getByText('A')).toBeInTheDocument()
    expect(screen.getByText('O')).toBeInTheDocument()
    expect(screen.getByText('2/4 jugadores')).toBeInTheDocument()
    expect(screen.getByText('18:30')).toBeInTheDocument()
  })

  it('shows neutral place text when place is null', () => {
    render(<MyMatches {...baseProps} myMatches={[confirmedMatch]} />)

    expect(screen.getByText('Pendiente de asignar')).toBeInTheDocument()
  })

  it('shows "Desinscribirme" when the match is not completed', () => {
    render(<MyMatches {...baseProps} />)

    expect(screen.getByRole('button', { name: 'Desinscribirme' })).toBeInTheDocument()
  })

  it('does not show "Desinscribirme" when the match is completed', () => {
    render(<MyMatches {...baseProps} myMatches={[completedMatch]} />)

    expect(screen.getByText('Pista 02')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Desinscribirme' })
    ).not.toBeInTheDocument()
  })

  it('does not show "Desinscribirme" when the match is cancelled', () => {
    render(<MyMatches {...baseProps} myMatches={[cancelledFutureMatch]} />)

    expect(screen.getByText('Pista 03')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Desinscribirme' })
    ).not.toBeInTheDocument()
  })

  it('shows "Confirmar" when the match is completed and confirmation is pending', () => {
    render(<MyMatches {...baseProps} myMatches={[completedPendingMatch]} />)

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
  })

  it('shows "Rechazar" when the match is completed and confirmation is pending', () => {
    render(<MyMatches {...baseProps} myMatches={[completedPendingMatch]} />)

    expect(screen.getByRole('button', { name: 'Rechazar' })).toBeInTheDocument()
  })

  it('does not show "Confirmar" nor "Rechazar" when confirmation is already set', () => {
    const matchWithConfirmationSet: Match = {
      ...completedPendingMatch,
      id: 'match-5',
      players: [
        { id: PLAYER.id, name: PLAYER.name, slot: 1, confirmation: 'CONFIRMED' },
      ],
      place: 'Pista 03',
    }
    render(<MyMatches {...baseProps} myMatches={[matchWithConfirmationSet]} />)

    expect(screen.getByText('Pista 03')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Confirmar' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Rechazar' })
    ).not.toBeInTheDocument()
  })

  it('does not show "Confirmar" nor "Rechazar" when the match is not completed', () => {
    render(<MyMatches {...baseProps} myMatches={[completedMatch]} />)

    expect(screen.getByText('Pista 02')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Confirmar' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Rechazar' })
    ).not.toBeInTheDocument()
  })

  it('notifies the selected match when "Ver partido" is activated', async () => {
    const user = userEvent.setup()
    const onViewMatch = vi.fn()

    render(<MyMatches {...baseProps} onViewMatch={onViewMatch} />)

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Ver partido' })).toBeInTheDocument()
    )
    await user.click(screen.getByRole('button', { name: 'Ver partido' }))

    expect(onViewMatch).toHaveBeenCalledTimes(1)
    expect(onViewMatch).toHaveBeenCalledWith(enrolledMatch)
  })

  it('disables the action and shows progress text while the leave request is pending', async () => {
    const user = userEvent.setup()
    let releaseLeave: (() => void) | undefined
    const leavePending = new Promise<void>((resolve) => {
      releaseLeave = resolve
    })
    const onLeaveMatch = vi.fn(() => leavePending)

    render(<MyMatches {...baseProps} onLeaveMatch={onLeaveMatch} />)

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Desinscribirme' })).toBeInTheDocument()
    )
    await user.click(screen.getByRole('button', { name: 'Desinscribirme' }))

    const progressButtons = screen.getAllByRole('button', { name: 'Desinscribiéndose...' })
    expect(progressButtons.every((button) => button.disabled)).toBe(true)

    releaseLeave?.()
    await waitFor(() =>
      expect(onLeaveMatch).toHaveBeenCalledTimes(1)
    )
  })

  it('calls onLeaveMatch when leaving a match', async () => {
    const user = userEvent.setup()
    const onLeaveMatch = vi.fn()

    render(<MyMatches {...baseProps} onLeaveMatch={onLeaveMatch} />)

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Desinscribirme' })).toBeInTheDocument()
    )
    await user.click(screen.getByRole('button', { name: 'Desinscribirme' }))

    expect(onLeaveMatch).toHaveBeenCalledTimes(1)
    expect(onLeaveMatch).toHaveBeenCalledWith(enrolledMatch.id)
  })

  it('calls onConfirmMatch when confirming a completed match', async () => {
    const user = userEvent.setup()
    const onConfirmMatch = vi.fn()

    render(
      <MyMatches {...baseProps} myMatches={[completedPendingMatch]} onConfirmMatch={onConfirmMatch} />
    )

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
    )
    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(onConfirmMatch).toHaveBeenCalledTimes(1)
    expect(onConfirmMatch).toHaveBeenCalledWith(completedPendingMatch.id)
  })

  it('calls onDeclineMatch when declining a completed match', async () => {
    const user = userEvent.setup()
    const onDeclineMatch = vi.fn()

    render(
      <MyMatches {...baseProps} myMatches={[completedPendingMatch]} onDeclineMatch={onDeclineMatch} />
    )

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Rechazar' })).toBeInTheDocument()
    )
    await user.click(screen.getByRole('button', { name: 'Rechazar' }))

    expect(onDeclineMatch).toHaveBeenCalledTimes(1)
    expect(onDeclineMatch).toHaveBeenCalledWith(completedPendingMatch.id)
  })

  it('shows an empty state when there are no enrolled matches', () => {
    render(<MyMatches {...baseProps} myMatches={[]} />)

    expect(screen.getByText('No tienes partidos inscritos.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows loading state while the request is pending', () => {
    render(<MyMatches {...baseProps} isMyMatchesLoading={true} myMatches={[]} />)

    expect(screen.getByText('Cargando mis partidos...')).toBeInTheDocument()
  })

  it('shows error and retry action when the enrolled matches request fails', async () => {
    const user = userEvent.setup()
    const onRetryMyMatches = vi.fn()

    render(
      <MyMatches
        {...baseProps}
        myMatchesError='No se pudieron cargar los partidos inscritos.'
        onRetryMyMatches={onRetryMyMatches}
      />
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los partidos inscritos.'
    )
    expect(screen.getByRole('button', { name: 'Reintentar mis partidos' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reintentar mis partidos' }))

    expect(onRetryMyMatches).toHaveBeenCalledOnce()
  })
})
