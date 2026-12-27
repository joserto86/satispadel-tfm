import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProfileEditor } from './ProfileEditor'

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

describe('ProfileEditor', () => {
  it('displays surname, nickname and position from the authenticated player', () => {
    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    expect(screen.getByLabelText('Apellidos')).toHaveValue('Martínez')
    expect(screen.getByLabelText('Apodo')).toHaveValue('alex-padel')
    expect(screen.getByLabelText('Posición en pista')).toHaveValue('right')
  })

  it('displays the authenticated player data instead of demo values', () => {
    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    expect(screen.getByLabelText('Nombre')).toHaveValue('Alex Jugador')
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('alex@example.com')
    expect(screen.getByLabelText('Teléfono')).toHaveValue('+34600111222')
  })

  it('submits only changed editable fields', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => null)

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={onSave}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    await user.clear(screen.getByLabelText('Nombre'))
    await user.type(screen.getByLabelText('Nombre'), 'Alex Nuevo')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onSave).toHaveBeenCalledWith({ name: 'Alex Nuevo' })
  })

  it('submits surname, nickname and position without unchanged fields', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => null)

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={onSave}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    await user.clear(screen.getByLabelText('Apellidos'))
    await user.type(screen.getByLabelText('Apellidos'), 'García')
    await user.clear(screen.getByLabelText('Apodo'))
    await user.type(screen.getByLabelText('Apodo'), 'nuevo-apodo')
    await user.selectOptions(screen.getByLabelText('Posición en pista'), 'left')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onSave).toHaveBeenCalledWith({
      surname: 'García',
      nickname: 'nuevo-apodo',
      position: 'left',
    })
  })

  it('sends null when the position preference is cleared', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => null)

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={onSave}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    await user.selectOptions(screen.getByLabelText('Posición en pista'), '')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onSave).toHaveBeenCalledWith({ position: null })
  })

  it('submits changed email and phone without including unchanged fields', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => null)

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={onSave}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    await user.clear(screen.getByLabelText('Correo electrónico'))
    await user.type(screen.getByLabelText('Correo electrónico'), 'nuevo@example.com')
    await user.clear(screen.getByLabelText('Teléfono'))
    await user.type(screen.getByLabelText('Teléfono'), '+34600999888')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onSave).toHaveBeenCalledWith({
      email: 'nuevo@example.com',
      phone: '+34600999888',
    })
  })

  it('does not send an empty update when no field changed', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => null)

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={onSave}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onSave).not.toHaveBeenCalled()
  })

  it('does not send an empty nickname', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => null)

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={onSave}
        isSaving={false}
        hasSaved={false}
        saveError={null}
      />
    )

    await user.clear(screen.getByLabelText('Apodo'))
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onSave).not.toHaveBeenCalled()
  })

  it('disables the save action while an update is in progress', () => {
    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving
        hasSaved={false}
        saveError={null}
      />
    )

    expect(screen.getByRole('button', { name: 'Guardando...' })).toBeDisabled()
  })

  it('prevents editing fields while the update is in progress', () => {
    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving
        hasSaved={false}
        saveError={null}
      />
    )

    expect(screen.getByLabelText('Nombre')).toBeDisabled()
  })

  it('invokes onCancel when the Cancel button is clicked', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving={false}
        hasSaved={false}
        saveError={null}
        onCancel={onCancel}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('invokes onCancel and keeps the edited value when cancelled', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving={false}
        hasSaved={false}
        saveError={null}
        onCancel={onCancel}
      />
    )

    const nameInput = screen.getByLabelText('Nombre')
    await user.clear(nameInput)
    await user.type(nameInput, 'Cambio sin guardar')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(nameInput).toHaveValue('Cambio sin guardar')
  })

  it('shows the save action again after editing data that was previously saved', async () => {
    const user = userEvent.setup()

    render(
      <ProfileEditor
        player={PLAYER}
        isPlayerLoading={false}
        playerError={null}
        onRetryPlayer={vi.fn()}
        onSave={vi.fn(async () => null)}
        isSaving={false}
        hasSaved
        saveError={null}
      />
    )

    await user.type(screen.getByLabelText('Nombre'), ' actualizado')

    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument()
  })
})
