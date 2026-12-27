import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AuthLoginForm } from './AuthLoginForm'
import type { LoginRequest } from '../../../../infraestructure/auth/auth-definitions'
const EMAIL_PLACEHOLDER = 'tu@email.com'
const EMAIL_LABEL = /^email$/i
const PASSWORD_PLACEHOLDER = '••••••••'
const PASSWORD_LABEL = /^contraseña$/i
const ACCESS_PANEL_LABEL = /acceso al panel/i
const LOGO_ALT = /satispadel/i
const SUBMIT_BUTTON = /entrar/i
const LOADING_BUTTON = /iniciando sesión/i
const SHOW_PASSWORD_BUTTON = /mostrar contraseña/i
const HIDE_PASSWORD_BUTTON = /ocultar contraseña/i
const REGISTER_BUTTON = /solicita tu acceso/i
const EMAIL_VALUE = 'jugador@example.com'
const PASSWORD_VALUE = 'contraseña-segura'
const AUTH_ERROR_MESSAGE = 'Authentication failed.'

type OnLogin = (credentials: LoginRequest) => Promise<void>

interface RenderOptions {
  showPassword?: boolean
  onTogglePassword?: () => void
  onSwitchToRegister?: () => void
  onLogin?: OnLogin
}

type User = ReturnType<typeof userEvent.setup>

const renderAuthForm = (options: RenderOptions = {}) => {
  const onLogin = options.onLogin ?? vi.fn<OnLogin>().mockResolvedValue(undefined)
  const onTogglePassword = options.onTogglePassword ?? vi.fn()
  const onSwitchToRegister = options.onSwitchToRegister ?? vi.fn()

  render(
    <AuthLoginForm
      showPassword={options.showPassword ?? false}
      onTogglePassword={onTogglePassword}
      onSwitchToRegister={onSwitchToRegister}
      onLogin={onLogin}
    />
  )

  return { onLogin, onTogglePassword, onSwitchToRegister }
}

const getEmailInput = () => screen.getByLabelText<HTMLInputElement>(EMAIL_LABEL)

const getPasswordInput = () =>
  screen.getByLabelText<HTMLInputElement>(PASSWORD_LABEL)

const fillAndSubmit = async (user: User) => {
  await user.type(getEmailInput(), EMAIL_VALUE)
  await user.type(getPasswordInput(), PASSWORD_VALUE)
  await user.click(screen.getByRole('button', { name: SUBMIT_BUTTON }))
}

describe('AuthForm', () => {
  it('renderiza la tarjeta de acceso con los campos del diseño', () => {
    renderAuthForm()

    expect(
      screen.getByRole('region', { name: ACCESS_PANEL_LABEL })
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: LOGO_ALT })).toBeInTheDocument()

    const email = getEmailInput()
    expect(email).toBeRequired()
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('placeholder', EMAIL_PLACEHOLDER)
    expect(email).toHaveAttribute('autocomplete', 'email')

    const password = getPasswordInput()
    expect(password).toBeRequired()
    expect(password).toHaveAttribute('type', 'password')
    expect(password).toHaveAttribute('autocomplete', 'current-password')
    expect(password).toHaveAttribute('placeholder', PASSWORD_PLACEHOLDER)

    expect(
      screen.getByRole('button', { name: SHOW_PASSWORD_BUTTON })
    ).toBeInTheDocument()
  })

  it('muestra la contraseña en texto cuando showPassword es true', () => {
    renderAuthForm({ showPassword: true })

    expect(getPasswordInput()).toHaveAttribute('type', 'text')
    expect(
      screen.getByRole('button', { name: HIDE_PASSWORD_BUTTON })
    ).toHaveTextContent('Ocultar')
  })

  it('alterna la visibilidad de la contraseña mediante onTogglePassword', async () => {
    const user = userEvent.setup()
    const { onTogglePassword } = renderAuthForm()

    await user.click(screen.getByRole('button', { name: SHOW_PASSWORD_BUTTON }))

    expect(onTogglePassword).toHaveBeenCalledTimes(1)
  })

  it('solicita el alta de cuenta mediante onSwitchToRegister', async () => {
    const user = userEvent.setup()
    const { onSwitchToRegister } = renderAuthForm()

    await user.click(screen.getByRole('button', { name: REGISTER_BUTTON }))

    expect(onSwitchToRegister).toHaveBeenCalledTimes(1)
  })

  it('entrega email y contraseña al manejador de login', async () => {
    const user = userEvent.setup()
    const { onLogin } = renderAuthForm()

    await fillAndSubmit(user)

    await waitFor(() => expect(onLogin).toHaveBeenCalledTimes(1))
    expect(onLogin).toHaveBeenCalledWith({
      email: EMAIL_VALUE,
      password: PASSWORD_VALUE,
    })
  })

  it('muestra el mensaje de error de la API cuando las credenciales no son válidas', async () => {
    const onLogin = vi.fn<OnLogin>().mockRejectedValueOnce(new Error(AUTH_ERROR_MESSAGE))
    const user = userEvent.setup()
    renderAuthForm({ onLogin })

    await fillAndSubmit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      AUTH_ERROR_MESSAGE
    )
    expect(onLogin).toHaveBeenCalledTimes(1)
  })

  it('deshabilita el botón y muestra el estado de carga mientras espera', async () => {
    const onLogin = vi.fn<OnLogin>(
      () => new Promise(() => undefined)
    )
    const user = userEvent.setup()
    renderAuthForm({ onLogin })

    await fillAndSubmit(user)

    const submitButton = await screen.findByRole('button', {
      name: LOADING_BUTTON,
    })
    expect(submitButton).toBeDisabled()
  })

  it('no llama a la API si faltan credenciales', async () => {
    const user = userEvent.setup()
    const { onLogin } = renderAuthForm()

    await user.click(screen.getByRole('button', { name: SUBMIT_BUTTON }))

    expect(onLogin).not.toHaveBeenCalled()
  })
})
