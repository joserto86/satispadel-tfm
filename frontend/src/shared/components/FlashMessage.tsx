import type { MouseEventHandler } from 'react'

type FlashMessageType = 'success' | 'error'

interface FlashMessageProps {
  message: string
  type: FlashMessageType
  onClose: () => void
}

export function FlashMessage({ message, type, onClose }: FlashMessageProps) {
  const handleClose: MouseEventHandler<HTMLButtonElement> = (event) => {
    event.stopPropagation()
    onClose()
  }

  return (
    <p role={type === 'success' ? 'status' : 'alert'} className={`flash-message flash-message-${type}`}>
      {message}
      <button type="button" className="flash-message-close" aria-label="Cerrar" onClick={handleClose}>
        X
      </button>
    </p>
  )
}
