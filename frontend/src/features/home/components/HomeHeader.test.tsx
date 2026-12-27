import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import HomeHeader from './HomeHeader'

describe('HomeHeader', () => {
  it('shows the active tab and the authenticated player avatar', () => {
    const { container } = render(
      <HomeHeader
        activeTab="Mis partidos"
        playerName="Alex Jugador"
        playerInitials="AJ"
        isDarkMode={false}
        onToggleTheme={vi.fn()}
        onOpenMenu={vi.fn()}
        onOpenProfile={vi.fn()}
      />
    )

    expect(container.querySelector('.breadcrumb')).toHaveTextContent('Mis partidos')
    expect(screen.getByRole('button', { name: 'Abrir mi perfil' })).toHaveTextContent('AJ')
  })

  it('notifies the dashboard when the mobile menu is opened', async () => {
    const user = userEvent.setup()
    const onOpenMenu = vi.fn()

    render(
      <HomeHeader
        activeTab="Inicio"
        playerInitials=""
        isDarkMode={false}
        onToggleTheme={vi.fn()}
        onOpenMenu={onOpenMenu}
        onOpenProfile={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))

    expect(onOpenMenu).toHaveBeenCalledOnce()
  })

  it('notifies the dashboard when the theme is toggled', async () => {
    const user = userEvent.setup()
    const onToggleTheme = vi.fn()

    render(
      <HomeHeader
        activeTab="Inicio"
        playerInitials=""
        isDarkMode={false}
        onToggleTheme={onToggleTheme}
        onOpenMenu={vi.fn()}
        onOpenProfile={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Cambiar tema' }))

    expect(onToggleTheme).toHaveBeenCalledOnce()
  })

  it('keeps notification and profile controls accessible without an unread indicator', () => {
    const { container } = render(
      <HomeHeader
        activeTab="Inicio"
        playerName="Alex Jugador"
        playerInitials="AJ"
        isDarkMode={false}
        onToggleTheme={vi.fn()}
        onOpenMenu={vi.fn()}
        onOpenProfile={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir mi perfil' })).toHaveTextContent('AJ')
    expect(container.querySelector('.notification-button i')).toBeNull()
  })

  it('opens the profile when the player avatar is activated', async () => {
    const user = userEvent.setup()
    const onOpenProfile = vi.fn()

    render(
      <HomeHeader
        activeTab="Inicio"
        playerName="Alex Jugador"
        playerInitials="AJ"
        isDarkMode={false}
        onToggleTheme={vi.fn()}
        onOpenMenu={vi.fn()}
        onOpenProfile={onOpenProfile}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Abrir mi perfil' }))

    expect(onOpenProfile).toHaveBeenCalledOnce()
  })
})
