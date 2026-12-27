import { useState } from 'react'
import { AuthLoginForm } from './features/auth/components/login/AuthLoginForm'
import { AuthRegisterForm } from './features/auth/components/register/AuthRegisterForm'
import HomeDashboard from './features/home/HomeDashboard'
import { useAuth } from './context/auth-context'
import AuthApiService from './infraestructure/auth/auth-service'
import type { RegisterRequest } from './infraestructure/auth/auth-definitions'

const authService = new AuthApiService()

const REGISTER_SUCCESS_MESSAGE = 'Tu solicitud de registro se ha enviado correctamente. Debes esperar a que un administrador valide tu cuenta antes de poder iniciar sesión.'

export default function App() {
  const { isInitializing, isAuthenticated, login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)
  const [registerSuccessMessage, setRegisterSuccessMessage] = useState<string | null>(null)

  const handleRegister = async (data: RegisterRequest) => {
    await authService.register(data)
  }

  if (isInitializing) {
    return (
      <main className="auth-loading" role="status" aria-live="polite">
        <img src="/satispadel-icon.svg" alt="" />
        <span>Cargando tu sesión...</span>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <main className="login-shell">
        {isRegistering ? (
          <AuthRegisterForm
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
            onRegister={handleRegister}
            onSuccess={() => {
              setIsRegistering(false)
              setRegisterSuccessMessage(REGISTER_SUCCESS_MESSAGE)
            }}
            onSwitchToLogin={() => setIsRegistering(false)}
          />
        ) : (
          <AuthLoginForm
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
            onLogin={login}
            onSwitchToRegister={() => setIsRegistering(true)}
            registerSuccessMessage={registerSuccessMessage}
            onRegisterSuccessClose={() => setRegisterSuccessMessage(null)}
          />
        )}
      </main>
    )
  }

  return <HomeDashboard />
}
