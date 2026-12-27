import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Match } from '../../../../infraestructure/matches/matches-definitions'
import { MatchResultModal } from './MatchResultModal'

const MATCH: Match = {
  id: 'match-123',
  dateTime: '2026-10-10T18:00:00+02:00',
  status: 'OPEN',
  players: [
    { id: 'player-1', name: 'Alex Jugador', slot: 1, confirmation: null },
  ],
  place: 'Pista 02',
}

describe('MatchResultModal', () => {
  it('shows the created match data returned by POST /api/matches', () => {
    render(
      <MatchResultModal
        isOpen
        onClose={vi.fn()}
        result={{ status: 'success', match: MATCH }}
      />
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Partido creado')).toBeInTheDocument()
    expect(screen.getByText('Pista 02')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aceptar' })).toBeInTheDocument()
  })

  it('calls onClose when the accept button is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <MatchResultModal
        isOpen
        onClose={onClose}
        result={{ status: 'success', match: MATCH }}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Aceptar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows the error message when the request failed', () => {
    render(
      <MatchResultModal
        isOpen
        onClose={vi.fn()}
        result={{ status: 'error', message: 'No se pudo crear el partido.' }}
      />
    )

    expect(screen.getByText('No se pudo crear el partido.')).toBeInTheDocument()
    expect(screen.queryByText('Partido creado')).not.toBeInTheDocument()
  })

  it('does not render when isOpen is false', () => {
    render(
      <MatchResultModal
        isOpen={false}
        onClose={vi.fn()}
        result={{ status: 'success', match: MATCH }}
      />
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
