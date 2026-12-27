import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import HomeSidebar from './HomeSidebar'

describe('HomeSidebar', () => {
  it('renders the club navigation and authenticated player details', () => {
    render(
      <HomeSidebar
        isOpen={false}
        activeTab="Inicio"
        playerName="Alex Jugador"
        playerInitials="AJ"
        memberSince={2022}
        onSelectTab={vi.fn()}
      />
    )

    expect(screen.getByRole('img', { name: 'Satispadel' })).toBeInTheDocument()
    expect(screen.getByText('Club Satispadel')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mis partidos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mi perfil' })).toBeInTheDocument()
    expect(screen.getByText('Alex Jugador')).toBeInTheDocument()
    expect(screen.getByText('AJ')).toBeInTheDocument()
    expect(screen.getByText('Socio desde 2022')).toBeInTheDocument()
    expect(screen.queryByText('Madrid · España')).not.toBeInTheDocument()
  })

  it('marks only the active navigation item', () => {
    render(
      <HomeSidebar
        isOpen={false}
        activeTab="Mis partidos"
        playerInitials=""
        onSelectTab={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'Mis partidos' })).toHaveClass('active')
    expect(screen.getByRole('button', { name: 'Inicio' })).not.toHaveClass('active')
    expect(screen.getByRole('button', { name: 'Mi perfil' })).not.toHaveClass('active')
  })

  it('notifies the dashboard when a navigation item is selected', async () => {
    const user = userEvent.setup()
    const onSelectTab = vi.fn()

    render(
      <HomeSidebar
        isOpen={false}
        activeTab="Inicio"
        playerInitials=""
        onSelectTab={onSelectTab}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Mis partidos' }))

    expect(onSelectTab).toHaveBeenCalledWith('Mis partidos')
  })

  it('applies the open class only while the mobile sidebar is open', () => {
    const props = {
      activeTab: 'Inicio',
      playerInitials: '',
      onSelectTab: vi.fn(),
    }
    const { container, rerender } = render(<HomeSidebar {...props} isOpen />)

    expect(container.querySelector('aside.sidebar')).toHaveClass('sidebar-open')

    rerender(<HomeSidebar {...props} isOpen={false} />)

    expect(container.querySelector('aside.sidebar')).not.toHaveClass('sidebar-open')
  })
})
