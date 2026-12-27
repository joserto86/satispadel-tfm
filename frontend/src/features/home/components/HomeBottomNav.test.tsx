import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import HomeBottomNav from './HomeBottomNav'

describe('HomeBottomNav', () => {
  it('renders the mobile navigation landmark and its options', () => {
    render(<HomeBottomNav activeTab="Inicio" onSelectTab={vi.fn()} />)

    expect(screen.getByRole('navigation', { name: 'Navegación móvil' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mis partidos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mi perfil' })).toBeInTheDocument()
  })

  it('marks the active tab and leaves the other tabs inactive', () => {
    render(<HomeBottomNav activeTab="Mis partidos" onSelectTab={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Mis partidos' })).toHaveClass('active')
    expect(screen.getByRole('button', { name: 'Inicio' })).not.toHaveClass('active')
    expect(screen.getByRole('button', { name: 'Mi perfil' })).not.toHaveClass('active')
  })

  it('notifies the dashboard when a bottom navigation item is selected', async () => {
    const user = userEvent.setup()
    const onSelectTab = vi.fn()

    render(<HomeBottomNav activeTab="Inicio" onSelectTab={onSelectTab} />)

    await user.click(screen.getByRole('button', { name: 'Mi perfil' }))

    expect(onSelectTab).toHaveBeenCalledWith('Mi perfil')
  })
})
