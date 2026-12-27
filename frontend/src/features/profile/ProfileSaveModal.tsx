import type { Player } from '../../infraestructure/player/player-definitions'

interface ProfileSaveModalResult {
  status: 'success' | 'error'
  player?: Player
  message?: string
}

interface ProfileSaveModalProps {
  isOpen: boolean
  onClose: () => void
  result: ProfileSaveModalResult
}

export function ProfileSaveModal({
  isOpen,
  onClose,
  result,
}: ProfileSaveModalProps) {
  if (!isOpen) return null

  return (
    <div className="profile-save-modal-backdrop" role="presentation" onClick={onClose}>
      <div className="profile-save-modal" role="dialog" aria-modal="true" aria-label="Resultado de la actualización del perfil" onClick={(event) => event.stopPropagation()}>
        {result.status === 'success' && result.player ? (
          <>
            <h2 className="profile-save-modal-title">Perfil guardado</h2>
            <p className="profile-save-modal-message">
              Tus datos se han actualizado correctamente.
            </p>
          </>
        ) : (
          <>
            <h2 className="profile-save-modal-title">No se pudo guardar</h2>
            <p className="profile-save-modal-message">
              {result.message ?? 'No se pudieron actualizar los datos.'}
            </p>
          </>
        )}
        <button className="profile-save-modal-close" type="button" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  )
}
