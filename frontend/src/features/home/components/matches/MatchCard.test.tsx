import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import MatchCard from './MatchCard'

const baseProps = {
  time: '10:00',
  statusLabel: 'Disponible',
  statusTone: 'mint',
  playerNames: [],
  playerCountLabel: '0/4 jugadores',
}

describe('MatchCard', () => {
  it('renders the time and status label', () => {
    render(<MatchCard {...baseProps} />)
    expect(screen.getByText('10:00')).toBeInTheDocument()
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })

  it('always renders the match-place element', () => {
    const { container } = render(<MatchCard {...baseProps} />)
    expect(container.querySelector('.match-place')).not.toBeNull()
  })

  it('keeps match-place visible space with visibility hidden when there is no place', () => {
    const { container } = render(<MatchCard {...baseProps} />)
    const place = container.querySelector('.match-place')
    expect(place?.style.visibility).toBe('hidden')
    expect(place?.textContent).toContain('Pendiente de asignar')
  })

  it('shows match-place visible with the assigned place', () => {
    const { container } = render(<MatchCard {...baseProps} place='Pista 02' />)
    const place = container.querySelector('.match-place')
    expect(place?.style.visibility).toBe('visible')
    expect(place?.textContent).toContain('Pista 02')
  })

  it('renders match-place with visibility hidden when showPlace is false', () => {
    const { container } = render(<MatchCard {...baseProps} showPlace={false} />)
    const place = container.querySelector('.match-place')
    expect(place).not.toBeNull()
    expect(place?.style.visibility).toBe('hidden')
  })

  it('renders the action button only when actionLabel and onAction are provided', () => {
    const { container } = render(<MatchCard {...baseProps} />)
    expect(container.querySelector('.match-action')).toBeNull()

    const onAction = vi.fn()
    render(<MatchCard {...baseProps} actionLabel='Crear partido' onAction={onAction} />)
    const button = screen.getByRole('button', { name: /Crear partido/ })
    expect(button).toBeInTheDocument()
  })

  it('disables the action button when disabled is true', () => {
    const onAction = vi.fn()
    render(<MatchCard {...baseProps} actionLabel='Crear partido' onAction={onAction} disabled />)
    const button = screen.getByRole('button', { name: /Crear partido/ })
    expect(button).toBeDisabled()
  })

  it('calls onAction when the action button is clicked', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    render(<MatchCard {...baseProps} actionLabel='Ver partido' onAction={onAction} />)
    const button = screen.getByRole('button', { name: /Ver partido/ })
    await user.click(button)
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('renders player slots and count label', () => {
    render(<MatchCard {...baseProps} playerNames={[{ initial: 'A', name: 'Alex' }, { initial: 'B', name: 'Bruno' }]} playerCountLabel='2/4 jugadores' />)
    expect(screen.getByText('2/4 jugadores')).toBeInTheDocument()
    expect(screen.getByText('A')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.getByText('Alex')).toBeInTheDocument()
    expect(screen.getByText('Bruno')).toBeInTheDocument()
  })
})
