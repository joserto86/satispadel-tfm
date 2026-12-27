import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Match } from '../../../../infraestructure/matches/matches-definitions'
import type { Player } from '../../../../infraestructure/player/player-definitions'
import MatchDetailModal from './MatchDetailModal'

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
    { id: 'player-2', name: 'Otro jugador', slot: 2, confirmation: null },
  ],
  place: 'Pista 02',
}

function MatchModalHarness() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Abrir partido
      </button>
      {isOpen && (
        <MatchDetailModal
          match={MATCH}
          player={PLAYER}
          isOperating={false}
          error={null}
          onJoin={vi.fn()}
          onLeave={vi.fn()}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

describe('MatchDetailModal', () => {
  it('shows the enrolled player the match date, status, players, and open slots', () => {
    const localizedDate = new Date(MATCH.dateTime).toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

    render(
      <MatchDetailModal
        match={MATCH}
        player={PLAYER}
        isOperating={false}
        error={null}
        onJoin={vi.fn()}
        onLeave={vi.fn()}
        onClose={vi.fn()}
      />
    )

    expect(screen.getByRole('dialog')).toHaveTextContent(localizedDate)
    expect(screen.getByText('Abierto')).toBeInTheDocument()
    expect(screen.getByText('Alex Jugador')).toBeInTheDocument()
    expect(screen.getByText('Otro jugador')).toBeInTheDocument()
    expect(screen.getAllByText('Plaza disponible')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Desinscribirme' })).toBeInTheDocument()
  })

  it('keeps completed match details visible without offering leave or join', () => {
    render(
      <MatchDetailModal
        match={{ ...MATCH, status: 'COMPLETED' }}
        player={PLAYER}
        isOperating={false}
        error={null}
        onJoin={vi.fn()}
        onLeave={vi.fn()}
        onClose={vi.fn()}
      />
    )

    expect(screen.getByText('Pendiente de confirmación')).toBeInTheDocument()
    expect(screen.getByText('Alex Jugador')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Desinscribirme' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Apuntarme al partido' })).not.toBeInTheDocument()
  })

  it('locks background scrolling and restores focus when closed with Escape', async () => {
    const user = userEvent.setup()
    render(<MatchModalHarness />)
    const trigger = screen.getByRole('button', { name: 'Abrir partido' })

    await user.click(trigger)

    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByRole('button', { name: 'Cerrar detalle' })).toHaveFocus()
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
    expect(trigger).toHaveFocus()
  })

  it('keeps keyboard focus inside the open dialog', async () => {
    const user = userEvent.setup()
    render(<MatchModalHarness />)
    await user.click(screen.getByRole('button', { name: 'Abrir partido' }))

    const closeButton = screen.getByRole('button', { name: 'Cerrar detalle' })
    const leaveButton = screen.getByRole('button', { name: 'Desinscribirme' })

    await user.tab({ shift: true })
    expect(leaveButton).toHaveFocus()
    await user.tab()
    expect(closeButton).toHaveFocus()
  })
})
