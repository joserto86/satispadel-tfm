import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import type { LoginRequest } from '../../../../infraestructure/auth/auth-definitions'
import { FlashMessage } from '../../../../shared/components/FlashMessage'

const EMAIL_INPUT_ID = 'email'
const PASSWORD_INPUT_ID = 'password'
const NETWORK_ERROR_MESSAGE = 'No se pudo conectar con el servidor.'

interface AuthFormProps {
  onLogin: (credentials: LoginRequest) => Promise<void>
  showPassword: boolean
  onTogglePassword: () => void
  onSwitchToRegister: () => void
  registerSuccessMessage: string | null
  onRegisterSuccessClose: () => void
}

export function AuthLoginForm({ onLogin, showPassword, onTogglePassword, onSwitchToRegister, registerSuccessMessage, onRegisterSuccessClose }: AuthFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!email || !password) {
      return
    }

    setIsSubmitting(true)

    try {
      await onLogin({ email, password })
    } catch (err) {
      console.error('Login request failed:', err)
      setError(err instanceof Error ? err.message : NETWORK_ERROR_MESSAGE)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="login-card" aria-label="Acceso al panel">
      <div className="login-mark">
        <img src="/satispadel-icon.svg" alt="Satispadel" />
      </div>

      {registerSuccessMessage && (
        <FlashMessage
          message={registerSuccessMessage}
          type="success"
          onClose={onRegisterSuccessClose}
        />
      )}

      {error && (
        <FlashMessage message={error} type="error" onClose={() => setError(null)} />
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor={EMAIL_INPUT_ID}>Email</label>
        <input
          id={EMAIL_INPUT_ID}
          name="email"
          type="email"
          placeholder="tu@email.com"
          value={email}
          autoComplete="email"
          required
          onChange={(event) => setEmail(event.target.value)}
        />

        <div className="password-label">
          <label htmlFor={PASSWORD_INPUT_ID}>Contraseña</label>
        </div>

        <div className="password-wrap">
          <input
            id={PASSWORD_INPUT_ID}
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            type="button"
            className="password-toggle"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onClick={onTogglePassword}
          >
            {showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>

        <button className="login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Iniciando sesión...' : 'Entrar'} <ArrowRight size={17} />
        </button>
      </form>

      <p className="login-help">
        ¿Todavía no tienes cuenta?{' '}
        <button type="button" onClick={onSwitchToRegister}>
          Solicita tu acceso
        </button>
      </p>
    </section>
  )
}
