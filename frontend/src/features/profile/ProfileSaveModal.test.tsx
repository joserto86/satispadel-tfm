import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Player } from '../../infraestructure/player/player-definitions'
import { ProfileSaveModal } from './ProfileSaveModal'

const PLAYER: Player = {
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

describe('ProfileSaveModal', () => {
  it('shows the saved player data returned by PATCH /api/players/me', () => {
    render(
      <ProfileSaveModal
        isOpen
        onClose={vi.fn()}
        result={{ status: 'success', player: PLAYER }}
      />
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Perfil guardado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument()
  })

  it('calls onClose when the close button is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <ProfileSaveModal
        isOpen
        onClose={onClose}
        result={{ status: 'success', player: PLAYER }}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows the error message and not the player data when the request failed', () => {
    render(
      <ProfileSaveModal
        isOpen
        onClose={vi.fn()}
        result={{ status: 'error', message: 'El correo ya está en uso.', player: PLAYER }}
      />
    )

    expect(screen.getByText('No se pudo guardar')).toBeInTheDocument()
    expect(screen.getByText('El correo ya está en uso.')).toBeInTheDocument()
    expect(screen.queryByText(PLAYER.name)).not.toBeInTheDocument()
    expect(screen.queryByText(PLAYER.email)).not.toBeInTheDocument()
  })

  it('does not render when isOpen is false', () => {
    render(
      <ProfileSaveModal
        isOpen={false}
        onClose={vi.fn()}
        result={{ status: 'success', player: PLAYER }}
      />
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
