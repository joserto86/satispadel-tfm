import { UserRound } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type {
  Player,
  UpdateOwnPlayerRequest,
} from '../../infraestructure/player/player-definitions'
import { FlashMessage } from '../../shared/components/FlashMessage'
import AuthApiService from '../../infraestructure/auth/auth-service'
import {
  AUTH_SESSION_EXPIRED_EVENT,
  setAccessToken,
} from '../../infraestructure/auth/auth-token'
import { LogoutConfirmModal } from './LogoutConfirmModal'

const authService = new AuthApiService()

interface ProfileEditorProps {
  player: Player | null
  isPlayerLoading: boolean
  playerError: string | null
  onRetryPlayer: () => void
  onSave: (updates: UpdateOwnPlayerRequest) => Promise<Player | null>
  isSaving: boolean
  hasSaved: boolean
  saveError: string | null
  onSaveErrorClose: () => void
  onCancel?: () => void
}

function getProfileValues(player: Player | null) {
  return {
    name: player?.name ?? '',
    surname: player?.surname ?? '',
    nickname: player?.nickname ?? '',
    email: player?.email ?? '',
    phone: player?.phone ?? '',
    position: player?.position ?? '',
  }
}

export function ProfileEditor({
  player,
  isPlayerLoading,
  playerError,
  onRetryPlayer,
  onSave,
  isSaving,
  hasSaved,
  saveError,
  onSaveErrorClose,
  onCancel,
}: ProfileEditorProps) {
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false)
  const [values, setValues] = useState(() => getProfileValues(player))
  const hasChanges = player !== null && (
    values.name !== player.name ||
    values.surname !== player.surname ||
    values.nickname !== (player.nickname ?? '') ||
    values.email !== player.email ||
    values.phone !== player.phone ||
    values.position !== (player.position ?? '')
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!player) return

    const updates: UpdateOwnPlayerRequest = {}
    if (values.name !== player.name) updates.name = values.name
    if (values.surname !== player.surname) updates.surname = values.surname
    if (values.nickname !== (player.nickname ?? '')) {
      if (values.nickname.trim() !== '') updates.nickname = values.nickname.trim()
    }
    if (values.email !== player.email) updates.email = values.email
    if (values.phone !== player.phone) updates.phone = values.phone
    if (values.position !== (player.position ?? '')) {
      updates.position =
        values.position === 'left' || values.position === 'right'
          ? values.position
          : null
    }

    if (Object.keys(updates).length === 0) return

    const updatedPlayer = await onSave(updates)
    if (updatedPlayer) setValues(getProfileValues(updatedPlayer))
  }

  async function handleLogout() {
    setIsLogoutConfirmOpen(false)
    try {
      await authService.logout()
    } catch (error: unknown) {
      console.error('Logout failed:', error)
    } finally {
      setAccessToken(null)
      window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))
    }
  }

  return (
    <section className="content profile-content" aria-labelledby="profile-title">
      <div className="profile-heading">
        <div>
          <p className="eyebrow">TU CUENTA</p>
          <h1 id="profile-title">Editar perfil</h1>
          <p className="subtitle">Mantén tus datos al día para que otros jugadores te conozcan.</p>
        </div>
      </div>

      {!player ? (
        playerError ? (
          <p role="alert">
            {playerError}{' '}
            <button type="button" onClick={onRetryPlayer}>Reintentar perfil</button>
          </p>
        ) : isPlayerLoading ? (
          <p role="status">Cargando tu perfil...</p>
        ) : null
      ) : (
        <>
          <form className="profile-form" onSubmit={handleSubmit}>
          <section className="profile-card" aria-labelledby="personal-title">
            <div className="profile-card-heading">
              <div className="profile-heading-icon"><UserRound size={18} /></div>
              <div>
                <h2 id="personal-title">Información personal</h2>
                <p>Datos básicos de tu cuenta.</p>
              </div>
            </div>
            <div className="profile-fields">
              <label className="profile-field">
                <span>Nombre</span>
                <input
                  name="name"
                  value={values.name}
                  onChange={(event) => setValues({ ...values, name: event.target.value })}
                  autoComplete="name"
                  required
                  disabled={isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Apellidos</span>
                <input
                  name="surname"
                  value={values.surname}
                  onChange={(event) => setValues({ ...values, surname: event.target.value })}
                  autoComplete="family-name"
                  required
                  disabled={isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Apodo</span>
                <input
                  name="nickname"
                  value={values.nickname}
                  onChange={(event) => setValues({ ...values, nickname: event.target.value })}
                  disabled={isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Correo electrónico</span>
                <input
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={(event) => setValues({ ...values, email: event.target.value })}
                  autoComplete="email"
                  required
                  disabled={isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Teléfono</span>
                <input
                  name="phone"
                  type="tel"
                  value={values.phone}
                  onChange={(event) => setValues({ ...values, phone: event.target.value })}
                  autoComplete="tel"
                  required
                  disabled={isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Posición en pista</span>
                <select
                  name="position"
                  value={values.position ?? ''}
                  onChange={(event) => setValues({ ...values, position: event.target.value })}
                  disabled={isSaving}
                >
                  <option value="">Sin preferencia</option>
                  <option value="left">Revés</option>
                  <option value="right">Derecha</option>
                </select>
              </label>
            </div>
          </section>

          {saveError && (
            <FlashMessage message={saveError} type="error" onClose={onSaveErrorClose} />
          )}
          <div className="profile-form-footer">
            <button className="profile-logout" type="button" onClick={() => setIsLogoutConfirmOpen(true)}>
              Cerrar sesión
            </button>
            <button className="profile-cancel" type="button" onClick={() => onCancel?.()}>
              Cancelar
            </button>
            <button className="profile-save" type="submit" disabled={isSaving}>
              {isSaving
                ? 'Guardando...'
                : hasSaved && !hasChanges
                  ? 'Cambios guardados'
                  : 'Guardar cambios'}
            </button>
          </div>
        </form>

        <LogoutConfirmModal
          isOpen={isLogoutConfirmOpen}
          onClose={() => setIsLogoutConfirmOpen(false)}
          onConfirm={handleLogout}
        /></>
      )}
    </section>
  )
}
