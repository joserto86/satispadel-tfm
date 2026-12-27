import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FlashMessage } from './FlashMessage'

describe('FlashMessage', () => {
  it('renderiza el mensaje y un botón de cerrar', () => {
    render(<FlashMessage message="Mensaje de prueba" type="success" onClose={vi.fn()} />)

    expect(screen.getByText('Mensaje de prueba')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument()
  })

  it('usa role="status" para mensajes de éxito', () => {
    render(<FlashMessage message="Éxito" type="success" onClose={vi.fn()} />)

    expect(screen.getByText('Éxito')).toHaveAttribute('role', 'status')
  })

  it('usa role="alert" para mensajes de error', () => {
    render(<FlashMessage message="Error" type="error" onClose={vi.fn()} />)

    expect(screen.getByText('Error')).toHaveAttribute('role', 'alert')
  })

  it('llama a onClose al hacer clic en el botón Cerrar', () => {
    const onClose = vi.fn()
    render(<FlashMessage message="Mensaje" type="success" onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
