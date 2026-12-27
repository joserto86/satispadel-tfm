interface LogoutConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export function LogoutConfirmModal({
  isOpen,
  onClose,
  onConfirm,
}: LogoutConfirmModalProps) {
  if (!isOpen) return null

  return (
    <div className="logout-confirm-modal-backdrop" role="presentation" onClick={onClose}>
      <div className="logout-confirm-modal" role="dialog" aria-modal="true" aria-label="Confirmar cierre de sesión" onClick={(event) => event.stopPropagation()}>
        <h2 className="logout-confirm-modal-title">¿Cerrar sesión?</h2>
        <p className="logout-confirm-modal-message">
          Se eliminará tu token de sesión y la cookie de refresco. Serás redirigido a la pantalla de inicio de sesión.
        </p>
        <div className="logout-confirm-modal-actions">
          <button className="logout-confirm-modal-cancel" type="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="logout-confirm-modal-confirm" type="button" onClick={onConfirm}>
            Sí, cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}
