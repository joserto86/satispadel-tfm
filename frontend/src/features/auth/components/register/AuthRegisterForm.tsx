import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { RegisterRequest } from '../../../../infraestructure/auth/auth-definitions'
import { FlashMessage } from '../../../../shared/components/FlashMessage'

type AuthRegisterProps = {
  showPassword: boolean
  onTogglePassword: () => void
  onRegister: (data: RegisterRequest) => Promise<void>
  onSuccess: () => void
  onSwitchToLogin: () => void
}

export function AuthRegisterForm({
  showPassword,
  onTogglePassword,
  onRegister,
  onSuccess,
  onSwitchToLogin,
}: AuthRegisterProps) {
  const [name, setName] = useState('')
  const [surname, setSurname] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setIsSubmitting(true)
    try {
      await onRegister({ name, surname, email, phone, password })
      onSuccess()
    } catch (err: unknown) {
      console.error('Registro fallido:', err)
      setError(err instanceof Error ? err.message : 'No se pudo registrar la cuenta.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="login-card" aria-label="Solicitud de acceso">
      <div className="login-mark"><img src="/satispadel-icon.svg" alt="Satispadel" /></div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="register-name">Nombre</label>
        <input
          id="register-name"
          name="name"
          type="text"
          placeholder="Tu nombre"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <label htmlFor="register-surname">Apellidos</label>
        <input
          id="register-surname"
          name="surname"
          type="text"
          placeholder="Tus apellidos"
          autoComplete="family-name"
          required
          value={surname}
          onChange={(event) => setSurname(event.target.value)}
        />
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          name="email"
          type="email"
          placeholder="tu@email.com"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="register-phone">Teléfono</label>
        <input
          id="register-phone"
          name="phone"
          type="tel"
          placeholder="+34 600 000 000"
          autoComplete="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <label htmlFor="register-password">Contraseña</label>
        <div className="password-wrap">
          <input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="button" className="password-toggle" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={onTogglePassword}>
            {showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <label htmlFor="register-password-confirm">Repetir contraseña</label>
        <input
          id="register-password-confirm"
          name="passwordConfirmation"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          required
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
        />
        <button className="login-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando...' : 'Regístrate'} <ArrowRight size={17} />
        </button>
      </form>

      {error && (
        <FlashMessage message={error} type="error" onClose={() => setError(null)} />
      )}

      <p className="login-help">
        <button type="button" onClick={onSwitchToLogin}>Volver al login</button>
      </p>
    </section>
  )
}
