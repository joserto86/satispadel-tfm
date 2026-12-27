import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AuthRegisterForm } from './AuthRegisterForm'

const NAME_LABEL = /^nombre$/i
const SURNAME_LABEL = /^apellidos$/i
const EMAIL_LABEL = /^email$/i
const PHONE_LABEL = /^teléfono$/i
const PASSWORD_LABEL = /^contraseña$/i
const PASSWORD_CONFIRM_LABEL = /^repetir contraseña$/i
const REGISTER_BUTTON = /^regístrate/i
const LOGO_ALT = /satispadel/i
const PASSWORD_MISMATCH_ERROR = 'Las contraseñas no coinciden.'

describe('AuthRegisterForm', () => {
  it('renderiza el formulario de registro con los campos del diseño', () => {
    render(
      <AuthRegisterForm
        showPassword={false}
        onTogglePassword={() => {}}
        onRegister={async () => {}}
        onSuccess={() => {}}
        onSwitchToLogin={() => {}}
      />
    )

    expect(
      screen.getByRole('region', { name: 'Solicitud de acceso' })
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: LOGO_ALT })).toBeInTheDocument()

    expect(screen.getByLabelText(NAME_LABEL)).toBeRequired()
    expect(screen.getByLabelText(SURNAME_LABEL)).toBeRequired()
    expect(screen.getByLabelText(EMAIL_LABEL)).toBeRequired()
    expect(screen.getByLabelText(PHONE_LABEL)).toBeRequired()
    expect(screen.getByLabelText(PASSWORD_LABEL)).toBeRequired()
    expect(screen.getByLabelText(PASSWORD_CONFIRM_LABEL)).toBeRequired()

    expect(
      screen.getByRole('button', { name: REGISTER_BUTTON })
    ).toBeInTheDocument()
  })

  it('no llama a onRegister si las contraseñas no coinciden y muestra un error', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn(async () => {})
    const onSuccess = vi.fn()

    render(
      <AuthRegisterForm
        showPassword={false}
        onTogglePassword={() => {}}
        onRegister={onRegister}
        onSuccess={onSuccess}
        onSwitchToLogin={() => {}}
      />
    )

    await user.type(screen.getByLabelText(NAME_LABEL), 'Alex')
    await user.type(screen.getByLabelText(SURNAME_LABEL), 'Martínez')
    await user.type(screen.getByLabelText(EMAIL_LABEL), 'alex@example.com')
    await user.type(screen.getByLabelText(PHONE_LABEL), '+34600111222')
    await user.type(screen.getByLabelText(PASSWORD_LABEL), 'contraseña-segura')
    await user.type(screen.getByLabelText(PASSWORD_CONFIRM_LABEL), 'otra-contraseña')
    await user.click(screen.getByRole('button', { name: REGISTER_BUTTON }))

    expect(onRegister).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
    expect(await screen.findByRole('alert')).toHaveTextContent(PASSWORD_MISMATCH_ERROR)
  })

  it('llama a onRegister con los datos del formulario y luego a onSuccess cuando las contraseñas coinciden', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn(async () => {})
    const onSuccess = vi.fn()

    render(
      <AuthRegisterForm
        showPassword={false}
        onTogglePassword={() => {}}
        onRegister={onRegister}
        onSuccess={onSuccess}
        onSwitchToLogin={() => {}}
      />
    )

    await user.type(screen.getByLabelText(NAME_LABEL), 'Alex')
    await user.type(screen.getByLabelText(SURNAME_LABEL), 'Martínez')
    await user.type(screen.getByLabelText(EMAIL_LABEL), 'alex@example.com')
    await user.type(screen.getByLabelText(PHONE_LABEL), '+34600111222')
    await user.type(screen.getByLabelText(PASSWORD_LABEL), 'contraseña-segura')
    await user.type(screen.getByLabelText(PASSWORD_CONFIRM_LABEL), 'contraseña-segura')
    await user.click(screen.getByRole('button', { name: REGISTER_BUTTON }))

    await waitFor(() => expect(onRegister).toHaveBeenCalledTimes(1))
    expect(onRegister).toHaveBeenCalledWith({
      name: 'Alex',
      surname: 'Martínez',
      email: 'alex@example.com',
      phone: '+34600111222',
      password: 'contraseña-segura',
    })
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1))
  })

  it('deshabilita el botón y muestra estado de carga mientras la petición está pendiente', async () => {
    const user = userEvent.setup()
    let resolveRegister: (() => void) | undefined
    const registerPending = new Promise<void>((resolve) => {
      resolveRegister = resolve
    })
    const onRegister = vi.fn(async () => {
      await registerPending
    })
    const onSuccess = vi.fn()

    render(
      <AuthRegisterForm
        showPassword={false}
        onTogglePassword={() => {}}
        onRegister={onRegister}
        onSuccess={onSuccess}
        onSwitchToLogin={() => {}}
      />
    )

    await user.type(screen.getByLabelText(NAME_LABEL), 'Alex')
    await user.type(screen.getByLabelText(SURNAME_LABEL), 'Martínez')
    await user.type(screen.getByLabelText(EMAIL_LABEL), 'alex@example.com')
    await user.type(screen.getByLabelText(PHONE_LABEL), '+34600111222')
    await user.type(screen.getByLabelText(PASSWORD_LABEL), 'contraseña-segura')
    await user.type(screen.getByLabelText(PASSWORD_CONFIRM_LABEL), 'contraseña-segura')

    const submitButton = screen.getByRole('button', { name: REGISTER_BUTTON })
    expect(submitButton).toBeEnabled()

    // Iniciar el submit sin esperar a que resuelva
    const submitPromise = Promise.resolve(user.click(submitButton))

    // Esperar a que el botón se deshabilite
    await waitFor(() => expect(submitButton).toBeDisabled())

    resolveRegister?.()
    await submitPromise
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1))
    expect(submitButton).toBeEnabled()
  })

  it('muestra el mensaje de la API cuando el registro falla y no llama a onSuccess', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn(async () => {
      throw new Error('El email ya está registrado.')
    })
    const onSuccess = vi.fn()

    render(
      <AuthRegisterForm
        showPassword={false}
        onTogglePassword={() => {}}
        onRegister={onRegister}
        onSuccess={onSuccess}
        onSwitchToLogin={() => {}}
      />
    )

    await user.type(screen.getByLabelText(NAME_LABEL), 'Alex')
    await user.type(screen.getByLabelText(SURNAME_LABEL), 'Martínez')
    await user.type(screen.getByLabelText(EMAIL_LABEL), 'alex@example.com')
    await user.type(screen.getByLabelText(PHONE_LABEL), '+34600111222')
    await user.type(screen.getByLabelText(PASSWORD_LABEL), 'contraseña-segura')
    await user.type(screen.getByLabelText(PASSWORD_CONFIRM_LABEL), 'contraseña-segura')
    await user.click(screen.getByRole('button', { name: REGISTER_BUTTON }))

    await waitFor(() => expect(onRegister).toHaveBeenCalledTimes(1))
    expect(await screen.findByRole('alert')).toHaveTextContent('El email ya está registrado.')
    expect(onSuccess).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: REGISTER_BUTTON })).toBeEnabled()
  })

  it('no llama a onRegister si faltan campos obligatorios', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn(async () => {})
    const onSuccess = vi.fn()

    render(
      <AuthRegisterForm
        showPassword={false}
        onTogglePassword={() => {}}
        onRegister={onRegister}
        onSuccess={onSuccess}
        onSwitchToLogin={() => {}}
      />
    )

    await user.click(screen.getByRole('button', { name: REGISTER_BUTTON }))

    expect(onRegister).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
